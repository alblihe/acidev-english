"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getTutorProvider } from "@/lib/ai";
import { checkLimits } from "@/lib/ai/limits";
import { TutorDeclinedError } from "@/lib/ai/types";
import { requireUser, type Profile } from "@/lib/auth/session";
import { MAX_TOPIC_LENGTH } from "@/lib/conversations/constants";
import {
  createConversation,
  deleteConversation,
  getOwnedConversation,
  runTutorTurn,
  countStudentMessages,
  updateReviewSchedule,
} from "@/lib/conversations/service";
import { getMission } from "@/lib/missions/content";
import { finishMission, missionOf } from "@/lib/missions/service";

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

  return openConversation(profile, topic.data, null, raw);
}

/** Misión (D-062): la misma conversación, con un papel y tres objetivos. */
export async function startMissionAction(_prev: StartState, formData: FormData): Promise<StartState> {
  const profile = await requireUser();
  const mission = getMission(String(formData.get("mision") ?? ""));
  if (!mission) return { error: "Esa misión no existe." };
  return openConversation(profile, mission.title, mission.slug);
}

async function openConversation(
  profile: Profile,
  topic: string,
  mission: string | null,
  raw?: string,
): Promise<StartState> {
  const provider = await getTutorProvider(profile);
  const limits = await checkLimits(profile, provider);
  if (!limits.ok) return { error: limits.reason, topic: raw };

  const conversation = await createConversation(profile, topic, mission);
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

export type FinishState = { error?: string; message?: { id: number; content: string; provider: string | null }; goals?: boolean[] };

/** «Terminar la misión»: Lemon marca los objetivos y da un resumen. Solo una vez por misión. */
export async function finishMissionAction(conversationId: string): Promise<FinishState> {
  const profile = await requireUser();
  const conversation = await getOwnedConversation(conversationId, profile.id);
  if (!conversation) return { error: "Esta conversación no existe." };
  const mission = missionOf(conversation);
  if (!mission) return { error: "Esta conversación no es una misión." };
  if (conversation.mission_done) return { error: "Esta misión ya está terminada." };
  if ((await countStudentMessages(conversation.id)) === 0) {
    return { error: "Escribe al menos un mensaje antes de terminar la misión." };
  }

  const provider = await getTutorProvider(profile);
  const limits = await checkLimits(profile, provider);
  if (!limits.ok) return { error: limits.reason };

  try {
    const { message, goals } = await finishMission({ provider, profile, conversation, mission });
    return { message: { id: message.id, content: message.content, provider: message.provider }, goals };
  } catch (error) {
    console.error("No se ha podido terminar la misión", error);
    return {
      error:
        error instanceof TutorDeclinedError
          ? "Lemon no puede revisar esta conversación. Puedes empezar la misión otra vez."
          : "Lemon no ha podido revisar la misión. Inténtalo otra vez.",
    };
  }
}
