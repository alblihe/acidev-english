"use server";

import { requireUser } from "@/lib/auth/session";
import { saveListening } from "@/lib/exercises/service";
import { correctListening, findListening, type ListeningReview } from "@/lib/listening/content";

/** Corrige las cuatro respuestas y guarda el resultado. La corrección se enseña aunque no se pueda guardar. */
export async function correctListeningAction(
  slug: string,
  answers: number[],
  exam: boolean,
): Promise<{ review: ListeningReview; saved: boolean } | null> {
  const profile = await requireUser();
  const listening = findListening(String(slug));
  const review = listening && correctListening(listening, answers);
  if (!review) return null;
  try {
    await saveListening(profile, listening, review.questions.filter(({ ok }) => ok).length, exam === true);
    return { review, saved: true };
  } catch (error) {
    console.error("Listening sin guardar", error);
    return { review, saved: false };
  }
}
