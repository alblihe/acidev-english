import "server-only";

import type { Profile } from "@/lib/auth/session";
import { canShareLearnerProfile, type TutorProvider, type TutorRequestKind, type TutorTurn } from "@/lib/ai";
import { getMission, tutorMission } from "@/lib/missions/content";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";
import { REVIEW_EVERY, REVIEW_POSTPONE } from "./constants";

/**
 * Escrituras de las conversaciones. Usan la clave secreta, así que cada
 * función recibe el perfil ya comprobado y filtra siempre por su id (D-007).
 */

export type Conversation = Database["public"]["Tables"]["conversations"]["Row"];
export type Message = Database["public"]["Tables"]["messages"]["Row"];

/** Turnos que se envían al tutor como contexto. */
const HISTORY_LIMIT = 40;

export async function getOwnedConversation(conversationId: string, userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("conversations")
    .select("*")
    .eq("id", conversationId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`No se ha podido leer la conversación: ${error.message}`);
  return data;
}

/** Con misión (D-062), el tema es su título. */
export async function createConversation(profile: Profile, topic: string, mission: string | null = null) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("conversations")
    // La pantalla avisa al alumno de que su tutor puede leerla (D-019).
    .insert({ user_id: profile.id, topic, mission, tutor_can_read: profile.role === "alumno" })
    .select("*")
    .single();
  if (error) throw new Error(`No se ha podido crear la conversación: ${error.message}`);
  return data;
}

export async function deleteConversation(conversationId: string, userId: string) {
  const admin = createAdminClient();
  const { error } = await admin
    .from("conversations")
    .delete()
    .eq("id", conversationId)
    .eq("user_id", userId);
  if (error) throw new Error(`No se ha podido borrar la conversación: ${error.message}`);
}

export async function addStudentMessage(conversationId: string, content: string) {
  const admin = createAdminClient();
  const { error } = await admin
    .from("messages")
    .insert({ conversation_id: conversationId, role: "alumno", kind: "mensaje", content });
  if (error) throw new Error(`No se ha podido guardar tu mensaje: ${error.message}`);
}

/** Un mensaje de Lemon en inglés, para leerlo en voz alta. */
export async function getTutorMessage(conversationId: string, messageId: number) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("messages")
    .select("content")
    .eq("id", messageId)
    .eq("conversation_id", conversationId)
    .eq("role", "tutor")
    .eq("kind", "mensaje")
    .maybeSingle();
  if (error) throw new Error(`No se ha podido leer el mensaje: ${error.message}`);
  return data;
}

export async function loadHistory(conversationId: string): Promise<TutorTurn[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("id", { ascending: false })
    .limit(HISTORY_LIMIT);
  if (error) throw new Error(`No se ha podido leer la conversación: ${error.message}`);
  return data.reverse().map((row) => ({ role: row.role as TutorTurn["role"], content: row.content }));
}

export async function lastMessageRole(conversationId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("messages")
    .select("role")
    .eq("conversation_id", conversationId)
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`No se ha podido leer la conversación: ${error.message}`);
  return data?.role ?? null;
}

export async function countStudentMessages(conversationId: string) {
  const admin = createAdminClient();
  const { count, error } = await admin
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("conversation_id", conversationId)
    .eq("role", "alumno");
  if (error) throw new Error(`No se ha podido contar los mensajes: ${error.message}`);
  return count ?? 0;
}

/** «Más tarde» pospone el repaso; «Seguir sin repasar» lo desactiva. */
export async function updateReviewSchedule(
  conversationId: string,
  userId: string,
  choice: "later" | "never" | "done",
) {
  const studentMessages = await countStudentMessages(conversationId);
  const nextReviewAt =
    choice === "never"
      ? null
      : studentMessages + (choice === "later" ? REVIEW_POSTPONE : REVIEW_EVERY);

  const admin = createAdminClient();
  const { error } = await admin
    .from("conversations")
    .update({ next_review_at: nextReviewAt })
    .eq("id", conversationId)
    .eq("user_id", userId);
  if (error) throw new Error(`No se ha podido guardar tu elección: ${error.message}`);
}

export type TurnEvent = { type: "text"; text: string } | { type: "saved"; message: Message };

/**
 * Pide al tutor la respuesta de este turno, la devuelve a trozos y, al
 * terminar, la guarda junto con su uso. Si se corta a medias no se guarda
 * nada, para no dejar respuestas incompletas.
 */
export async function* runTutorTurn(options: {
  provider: TutorProvider;
  profile: Profile;
  conversation: Conversation;
  kind: TutorRequestKind;
  signal?: AbortSignal;
}): AsyncGenerator<TurnEvent> {
  const { provider, profile, conversation, kind, signal } = options;
  const history = await loadHistory(conversation.id);
  const mission = conversation.mission ? getMission(conversation.mission) : null;

  let text = "";
  let usage = null;
  for await (const chunk of provider.reply(
    {
      kind,
      topic: conversation.topic,
      ageBand: profile.age_band,
      history,
      learner: (await canShareLearnerProfile(profile))
        ? { level: profile.english_level, goals: profile.learning_goals, spanishHelp: profile.spanish_help }
        : undefined,
      mission: mission ? tutorMission(mission) : undefined,
    },
    signal,
  )) {
    if (chunk.type === "text") {
      text += chunk.text;
      yield chunk;
    } else {
      usage = chunk.usage;
    }
  }

  const content = text.trim();
  if (!usage || !content) throw new Error("El tutor no ha terminado su respuesta.");

  const admin = createAdminClient();
  const { data: message, error } = await admin
    .from("messages")
    .insert({
      conversation_id: conversation.id,
      role: "tutor",
      kind: kind === "inicio" ? "mensaje" : kind,
      content,
      provider: provider.id,
    })
    .select("*")
    .single();
  if (error) throw new Error(`No se ha podido guardar la respuesta: ${error.message}`);

  const { error: usageError } = await admin.from("ai_usage").insert({
    user_id: profile.id,
    conversation_id: conversation.id,
    provider: provider.id,
    model: usage.model,
    input_tokens: usage.inputTokens,
    output_tokens: usage.outputTokens,
    cost_usd: usage.costUsd,
  });
  if (usageError) throw new Error(`No se ha podido registrar el uso: ${usageError.message}`);

  await admin
    .from("conversations")
    .update({ last_message_at: message.created_at })
    .eq("id", conversation.id);

  if (kind === "repaso") await updateReviewSchedule(conversation.id, profile.id, "done");

  yield { type: "saved", message };
}
