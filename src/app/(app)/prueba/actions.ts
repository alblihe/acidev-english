"use server";

import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import { levelUp, submitExam } from "@/lib/exam/service";

/** Corrige la prueba de nivel (D-051). */
export async function submitExamAction(id: string, answers: number[]) {
  const profile = await requireUser();
  return submitExam(profile, String(id), answers);
}

export async function levelUpAction(): Promise<{ error?: string }> {
  const profile = await requireUser();
  let done: boolean;
  try {
    done = await levelUp(profile);
  } catch (error) {
    console.error("Nivel sin subir", error);
    return { error: "No se ha podido subir el nivel. Inténtalo otra vez." };
  }
  if (!done) return { error: "Tu nivel ha cambiado mientras tanto. Recarga la página para verlo." };
  redirect("/mapa");
}
