"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireUser } from "@/lib/auth/session";
import { ROUND_SIZES, type RoundSize } from "@/lib/exercises/content";
import { findPack } from "@/lib/levels/packs";
import { answerItem, createConversationRound, createTopicRound, startPackRound, type AnswerResult } from "@/lib/exercises/service";

export type PracticeState = { error?: string; topic?: string; size?: RoundSize };

/** «Practicar lo de hoy» desde una conversación. */
export async function startConversationPracticeAction(
  conversationId: string,
  _prev: PracticeState,
  _formData: FormData,
): Promise<PracticeState> {
  const profile = await requireUser();
  if (!z.uuid().safeParse(conversationId).success) return { error: "No encontramos esta conversación." };
  const result = await createConversationRound(profile, conversationId);
  if (!result.ok) return { error: result.error };
  redirect(`/practicar/${result.id}`);
}

/** «Practicar un tema»: lo que se ve en clase o para un examen. */
export async function startTopicPracticeAction(_prev: PracticeState, formData: FormData): Promise<PracticeState> {
  const profile = await requireUser();
  const topic = String(formData.get("tema") ?? "");
  const rawSize = Number(formData.get("retos"));
  const size: RoundSize = ROUND_SIZES.includes(rawSize as RoundSize) ? (rawSize as RoundSize) : 4;
  const result = await createTopicRound(profile, topic, size);
  if (!result.ok) return { error: result.error, topic, size };
  redirect(`/practicar/${result.id}`);
}

/** Los ocho retos de un grupo de «Retos por nivel». */
export async function startPackAction(slug: string, _prev: PracticeState, _formData: FormData): Promise<PracticeState> {
  const profile = await requireUser();
  const pack = findPack(slug);
  if (!pack) return { error: "No encontramos estos retos." };
  let id: string;
  try {
    id = await startPackRound(profile, pack);
  } catch (error) {
    console.error("Retos por nivel fallidos", error);
    return { error: "No se han podido abrir los retos. Inténtalo de nuevo en un momento." };
  }
  redirect(`/practicar/${id}`);
}

export async function answerAction(roundId: string, position: number, choice: number): Promise<AnswerResult> {
  const profile = await requireUser();
  if (!z.uuid().safeParse(roundId).success) return { ok: false, error: "No encontramos estos retos." };
  const result = await answerItem(profile.id, roundId, position, choice);
  // Renueva la página guardada para volver atrás: si no, al volver desde otra
  // ronda se vería esta como estaba al abrirla, a medias.
  if (result.ok) refresh();
  return result;
}
