import "server-only";

import type { Profile } from "@/lib/auth/session";
import { createStructuredResponse } from "@/lib/ai/openai";
import { TutorDeclinedError } from "@/lib/ai/types";
import { AI_WRITING_VERSIONS } from "@/lib/consent";
import { aiMode, checkRoundLimits } from "@/lib/exercises/service";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import { sceneLevelFor } from "@/lib/scenes/content";
import { findWritingTask, FREE_WRITING, type WritingTask } from "./content";
import {
  correctionInstructions,
  correctionJsonSchema,
  parseCorrection,
  readCorrection,
  type WritingCorrection,
} from "./correction";
import { countWords, MAX_WRITING_LENGTH, MAX_WRITING_TOPIC, wordsError } from "./words";

/**
 * Writing (D-046). Escribe con la clave secreta, así que cada función recibe el
 * perfil ya comprobado y filtra siempre por su id (D-007).
 */

/** Salida máxima: la reescritura de un texto largo y cinco mejoras explicadas. */
const MAX_OUTPUT_TOKENS = 2200;

/** «ia»: Lemon corrige y se guarda. «demo»: lista de repaso y ejemplo, sin enviar ni guardar el texto. */
export function writingMode(profile: Profile) {
  return aiMode(profile, AI_WRITING_VERSIONS);
}

/** La tarea, con el texto libre adaptado al nivel de esta persona. */
export function taskFor(profile: Profile, slug: string) {
  return findWritingTask(slug, sceneLevelFor(profile.age_band, profile.english_level));
}

type Saved = { body: string; correction: WritingCorrection; topic?: string };

async function record(profile: Profile, task: WritingTask, words: number, saved?: Saved) {
  const { data, error } = await createAdminClient().rpc("record_writing", {
    p_user_id: profile.id,
    p_task: task.slug,
    p_words: words,
    p_body: saved?.body,
    p_correction: saved?.correction as Json | undefined,
    p_topic: saved?.topic,
  });
  if (error) throw new Error(`No se ha podido guardar la tarea: ${error.message}`);
  return data;
}

/** Apunta una tarea hecha sin corrección: solo cuál y cuántas palabras. */
export function finishWriting(profile: Profile, task: WritingTask, words: number) {
  return record(profile, task, words);
}

export type WritingResult = { ok: true; id: string } | { ok: false; error: string };

/** Lemon corrige el texto y se guarda con la corrección. Gasta una respuesta. */
export async function correctWriting(
  profile: Profile,
  task: WritingTask,
  raw: string,
  /** spoken: ha dictado algo. topic: el tema de un texto libre. */
  { spoken, topic: rawTopic }: { spoken: boolean; topic: string },
): Promise<WritingResult> {
  const topic =
    (task.slug === FREE_WRITING && rawTopic.trim().replace(/\s+/g, " ").slice(0, MAX_WRITING_TOPIC)) || undefined;
  const text = raw.replace(/\r\n/g, "\n").trim();
  if (text.length > MAX_WRITING_LENGTH) return { ok: false, error: "El texto es demasiado largo." };
  const words = countWords(text);
  const lengthError = wordsError(task.words, words);
  if (lengthError) return { ok: false, error: lengthError };
  if ((await writingMode(profile)) !== "ia") {
    return { ok: false, error: "Lemon no puede corregir textos en esta cuenta ahora mismo. Recarga la página." };
  }
  const limitError = await checkRoundLimits(profile, 1, true);
  if (limitError) return { ok: false, error: limitError };

  let correction: WritingCorrection;
  try {
    const { data, usage } = await createStructuredResponse(profile.id, {
      instructions: correctionInstructions(task, profile.age_band, spoken),
      input: `${topic ? `Topic chosen by the learner: ${topic}\n` : ""}The learner's text:\n\n${text}`,
      schemaName: "writing_correction",
      schema: correctionJsonSchema(task),
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    });
    let parsed: WritingCorrection | null = null;
    try {
      parsed = parseCorrection(data, task, text);
    } catch (error) {
      console.error("Corrección con formato no válido", error);
    }
    // El gasto se apunta siempre; la respuesta solo cuenta si ha servido.
    const { error } = await createAdminClient()
      .from("ai_usage")
      .insert({
        user_id: profile.id,
        provider: "openai",
        model: usage.model,
        input_tokens: usage.inputTokens,
        output_tokens: usage.outputTokens,
        cost_usd: usage.costUsd,
        replies: parsed ? 1 : 0,
      });
    if (error) throw new Error(`No se ha podido registrar el uso: ${error.message}`);
    if (!parsed) return { ok: false, error: "Lemon no ha podido corregirlo bien. Inténtalo otra vez." };
    correction = parsed;
  } catch (error) {
    console.error("Corrección fallida", error);
    return {
      ok: false,
      error:
        error instanceof TutorDeclinedError
          ? "Lemon no puede corregir este texto. Prueba a escribir sobre la tarea."
          : "Lemon no ha podido corregir el texto. Inténtalo de nuevo en un momento.",
    };
  }
  return { ok: true, id: await record(profile, task, words, { body: text, correction, topic }) };
}

export type Writing = {
  id: string;
  task: WritingTask;
  words: number;
  body: string;
  correction: WritingCorrection;
  /** Lo que se enseña como título: el de la tarea o el tema del texto libre. */
  title: string;
  topic: string;
  created_at: string;
  /** Cuenta algo que preocupa y el tutor aún no lo ha marcado como leído. */
  alert: boolean;
};

/** Los textos guardados de una persona, del más nuevo al más antiguo. Con la sesión: RLS deja ver los propios o, al administrador, todos. */
export async function listWritings(userId: string, id?: string): Promise<Writing[]> {
  const supabase = await createClient();
  let query = supabase
    .from("writings")
    .select("id, task, words, body, correction, topic, created_at, worry, worry_seen_at")
    .eq("user_id", userId)
    .not("body", "is", null)
    .order("created_at", { ascending: false })
    .limit(100);
  if (id) query = query.eq("id", id);
  const { data, error } = await query;
  if (error) throw new Error(`No se han podido leer los textos: ${error.message}`);
  return data.flatMap(({ id, task: slug, words, body, correction: saved, topic, created_at, worry, worry_seen_at }) => {
    const task = findWritingTask(slug);
    const correction = readCorrection(saved);
    return task && body && correction
      ? [
          {
            id,
            task,
            words,
            body,
            correction,
            title: topic ?? task.title,
            topic: topic ?? "",
            created_at,
            alert: worry && !worry_seen_at,
          },
        ]
      : [];
  });
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function getOwnWriting(userId: string, id: string) {
  return UUID.test(id) ? ((await listWritings(userId, id))[0] ?? null) : null;
}

/** Las tareas hechas alguna vez, aunque el texto ya no esté. */
export async function getDoneTasks(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("writings").select("task").eq("user_id", userId);
  if (error) throw new Error(`No se han podido leer las tareas: ${error.message}`);
  return new Set(data.map(({ task }) => task));
}

/** Alumnos con algún texto que preocupa sin leer (D-047). Con la sesión del administrador. */
export async function getWorryAlerts() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("writings")
    .select("user_id, profiles!inner(username, role)")
    .eq("worry", true)
    .is("worry_seen_at", null)
    .eq("profiles.role", "alumno");
  if (error) throw new Error(`No se han podido leer los avisos: ${error.message}`);
  return new Map(data.map(({ user_id, profiles }) => [user_id, profiles.username]));
}

/** Quien llama TIENE que haber pasado antes por requireAdmin(). */
export async function markWorrySeen(id: string) {
  if (!UUID.test(id)) return;
  const { error } = await createAdminClient()
    .from("writings")
    .update({ worry_seen_at: new Date().toISOString() })
    .eq("id", id)
    .eq("worry", true);
  if (error) throw new Error(`No se ha podido marcar el aviso: ${error.message}`);
}

/** Borra el texto y la corrección. Queda que hizo la tarea, para no volver a sumar puntos. */
export async function deleteWriting(userId: string, id: string) {
  if (!UUID.test(id)) return false;
  const { data, error } = await createAdminClient()
    .from("writings")
    .update({ body: null, correction: null, topic: null })
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");
  if (error) throw new Error(`No se ha podido borrar el texto: ${error.message}`);
  return data.length > 0;
}
