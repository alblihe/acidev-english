import "server-only";

import type { Profile } from "@/lib/auth/session";
import { createStructuredResponse } from "@/lib/ai/openai";
import { TutorDeclinedError } from "@/lib/ai/types";
import { AI_WRITING_VERSIONS } from "@/lib/consent";
import { aiMode, checkRoundLimits } from "@/lib/exercises/service";
import { sceneLevelFor } from "@/lib/scenes/content";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { countWords } from "@/lib/writing/words";
import { decodeInstructions, decodeJsonSchema, expressionSchema, parseDecoded } from "./analysis";
import {
  MAX_FRAGMENT_LENGTH,
  MIN_FRAGMENT_WORDS,
  type Decoded,
  type DecodedExpression,
  type DecodeSource,
  type ExpressionKind,
} from "./content";

/**
 * Descifra un texto (D-052). Escribe con la clave secreta, así que cada función
 * recibe el perfil ya comprobado y filtra siempre por su id (D-007).
 */

/** Salida máxima: traducción de 800 caracteres y seis expresiones con dos ejemplos. */
const MAX_OUTPUT_TOKENS = 2500;

/** Cuántas expresiones caben en el cajón. */
export const DRAWER_LIMIT = 300;

/** Con el permiso 3 v7, que menciona los fragmentos (D-046). */
export function decodeMode(profile: Profile) {
  return aiMode(profile, AI_WRITING_VERSIONS);
}

export type DecodeResult = { ok: true; decoded: Decoded } | { ok: false; error: string };

/** Lemon explica el fragmento. Gasta una respuesta. No se guarda ni el texto ni la explicación. */
export async function decodeText(
  profile: Profile,
  raw: string,
  source: DecodeSource,
  spoken: boolean,
): Promise<DecodeResult> {
  const fragment = raw.replace(/\r\n/g, "\n").trim();
  if (fragment.length > MAX_FRAGMENT_LENGTH) {
    return { ok: false, error: `Es demasiado largo: trae como mucho ${MAX_FRAGMENT_LENGTH} caracteres.` };
  }
  if (countWords(fragment) < MIN_FRAGMENT_WORDS)
    return { ok: false, error: "Escribe al menos unas palabras en inglés." };
  if ((await decodeMode(profile)) !== "ia") {
    return { ok: false, error: "Lemon no puede explicar textos en esta cuenta ahora mismo. Recarga la página." };
  }
  const limitError = await checkRoundLimits(profile, 1, true);
  if (limitError) return { ok: false, error: limitError };

  const level = sceneLevelFor(profile.age_band, profile.english_level);
  let decoded: Decoded;
  try {
    const { data, usage } = await createStructuredResponse(profile.id, {
      instructions: decodeInstructions(level, profile.age_band, source, spoken),
      input: `The text:\n\n${fragment}`,
      schemaName: "decoded_text",
      schema: decodeJsonSchema(level),
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    });
    let parsed: Decoded | null = null;
    try {
      parsed = parseDecoded(data, level, fragment);
    } catch (error) {
      console.error("Explicación con formato no válido", error);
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
    if (!parsed) return { ok: false, error: "Lemon no ha podido explicarlo bien. Inténtalo otra vez." };
    decoded = parsed;
  } catch (error) {
    console.error("Explicación fallida", error);
    return {
      ok: false,
      error:
        error instanceof TutorDeclinedError
          ? "Lemon no puede explicar este texto. Prueba con otro."
          : "Lemon no ha podido explicar el texto. Inténtalo de nuevo en un momento.",
    };
  }
  // Puntos: solo si ha explicado algo.
  if (decoded.meaning) {
    const { error } = await createAdminClient().rpc("record_decoded", { p_user_id: profile.id });
    if (error) console.error("No se han podido apuntar los puntos", error);
  }
  return { ok: true, decoded };
}

export type SavedExpression = DecodedExpression & { id: string; source: DecodeSource; created_at: string };

/** El cajón, de lo más nuevo a lo más antiguo. Con la sesión: RLS deja ver lo propio o, al administrador, todo. */
export async function listDrawer(userId: string): Promise<SavedExpression[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("saved_expressions")
    .select("id, kind, text, meaning, usage, examples, source, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(DRAWER_LIMIT);
  if (error) throw new Error(`No se ha podido leer el cajón: ${error.message}`);
  return data.flatMap((row) => {
    const item = expressionSchema.safeParse(row).data;
    return item ? [{ ...item, id: row.id, source: row.source as DecodeSource, created_at: row.created_at }] : [];
  });
}

/** Las expresiones que ya están en el cajón, en minúsculas. */
export async function drawerTexts(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("saved_expressions").select("text").eq("user_id", userId);
  if (error) throw new Error(`No se ha podido leer el cajón: ${error.message}`);
  return data.map(({ text }) => text.toLowerCase());
}

export type SaveResult = { ok: true } | { ok: false; error: string };

export async function saveExpression(profile: Profile, raw: unknown, source: DecodeSource): Promise<SaveResult> {
  const parsed = expressionSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "No se ha podido guardar esta expresión." };
  const admin = createAdminClient();
  const { count, error: countError } = await admin
    .from("saved_expressions")
    .select("id", { count: "exact", head: true })
    .eq("user_id", profile.id);
  if (countError) throw new Error(`No se ha podido leer el cajón: ${countError.message}`);
  if ((count ?? 0) >= DRAWER_LIMIT) {
    return { ok: false, error: `Tu cajón está lleno (${DRAWER_LIMIT}). Borra alguna expresión que ya sepas.` };
  }
  const { kind, text, meaning, usage, examples } = parsed.data;
  const { error } = await admin
    .from("saved_expressions")
    .insert({ user_id: profile.id, kind: kind satisfies ExpressionKind, text, meaning, usage, examples, source });
  // Ya estaba: para el alumno es lo mismo.
  if (error && error.code !== "23505") throw new Error(`No se ha podido guardar la expresión: ${error.message}`);
  return { ok: true };
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function deleteExpression(userId: string, id: string) {
  if (!UUID.test(id)) return false;
  const { data, error } = await createAdminClient()
    .from("saved_expressions")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .select("id");
  if (error) throw new Error(`No se ha podido borrar la expresión: ${error.message}`);
  return data.length > 0;
}
