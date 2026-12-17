"use server";

import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import type { WritingModel } from "@/lib/writing/content";
import { correctWriting, deleteWriting, finishWriting, taskFor, type WritingResult } from "@/lib/writing/service";
import { wordsError } from "@/lib/writing/words";

const MISSING: WritingResult = { ok: false, error: "Esta tarea no existe." };

/** Envía el texto a Lemon y lo guarda con su corrección. */
export async function correctWritingAction(
  slug: string,
  text: string,
  options: { spoken: boolean; topic: string },
): Promise<WritingResult> {
  const profile = await requireUser();
  const task = taskFor(profile, String(slug));
  if (!task || typeof text !== "string") return MISSING;
  return correctWriting(profile, task, text, { spoken: options?.spoken === true, topic: String(options?.topic ?? "") });
}

/** Termina sin corrección: el texto no sale del navegador, solo el número de palabras. */
export async function finishWritingAction(slug: string, words: number): Promise<WritingModel | null> {
  const profile = await requireUser();
  const task = taskFor(profile, String(slug));
  if (!task || !Number.isInteger(words) || wordsError(task.words, words)) return null;
  await finishWriting(profile, task, words);
  return { model: task.model, modelNotes: task.modelNotes };
}

export type DeleteWritingState = { error?: string };

export async function deleteWritingAction(id: string): Promise<DeleteWritingState> {
  const profile = await requireUser();
  if (!(await deleteWriting(profile.id, String(id)))) return { error: "Este texto ya no existe." };
  redirect("/writing?aviso=borrado");
}
