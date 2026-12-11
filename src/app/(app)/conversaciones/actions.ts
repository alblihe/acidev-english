"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getTutorProvider } from "@/lib/ai";
import { checkLimits } from "@/lib/ai/limits";
import { requireUser } from "@/lib/auth/session";
import { MAX_TOPIC_LENGTH } from "@/lib/conversations/constants";
import {
  createConversation,
  deleteConversation,
  getOwnedConversation,
  runTutorTurn,
  updateReviewSchedule,
} from "@/lib/conversations/service";

export type StartState = { error?: string; topic?: string };

const topicSchema = z
  .string()
  .trim()
  .min(1, "Escribe de qué quieres hablar o elige una idea.")
  .max(MAX_TOPIC_LENGTH, `El tema puede tener como máximo ${MAX_TOPIC_LENGTH} caracteres.`);

/** Crea la conversación y espera al saludo de Lemon antes de abrirla. */
export async function startConversationAction(_prev: StartState, formData: FormData): Promise<StartState> {
  const profile = await requireUser();
  const raw = String(formData.get("tema") ?? "");
  const topic = topicSchema.safeParse(raw);
  if (!topic.success) return { error: topic.error.issues[0]?.message, topic: raw };

  const provider = await getTutorProvider(profile);
  const limits = await checkLimits(profile, provider);
  if (!limits.ok) return { error: limits.reason, topic: raw };

  const conversation = await createConversation(profile, topic.data);
  try {
    // Solo hace falta que termine: la página mostrará el saludo guardado.
    for await (const event of runTutorTurn({ provider, profile, conversation, kind: "inicio" })) {
      void event;
    }
  } catch (error) {
    console.error("No se ha podido empezar la conversación", error);
    await deleteConversation(conversation.id, profile.id);
    return { error: "Lemon no ha podido empezar la conversación. Inténtalo otra vez.", topic: raw };
  }

  redirect(`/conversaciones/${conversation.id}`);
}

/** «Más tarde» o «Seguir sin repasar». La pantalla actualiza su estado sola. */
export async function reviewChoiceAction(
  conversationId: string,
  choice: "later" | "never",
): Promise<{ error?: string }> {
  const profile = await requireUser();
  const conversation = await getOwnedConversation(conversationId, profile.id);
  if (!conversation) return { error: "Esta conversación no existe." };
  await updateReviewSchedule(conversation.id, profile.id, choice);
  return {};
}

export type DeleteState = { error?: string };

export async function deleteConversationAction(
  conversationId: string,
  _prev: DeleteState,
  _formData: FormData,
): Promise<DeleteState> {
  const profile = await requireUser();
  const conversation = await getOwnedConversation(conversationId, profile.id);
  if (!conversation) return { error: "Esta conversación no existe." };
  await deleteConversation(conversation.id, profile.id);
  redirect("/historial?aviso=borrada");
}
