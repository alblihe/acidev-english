"use server";

import { z } from "zod";

import { requireUser } from "@/lib/auth/session";
import { answerReview, type ReviewAnswer } from "@/lib/review/service";

export async function answerReviewAction(id: string, choice: number): Promise<ReviewAnswer> {
  const profile = await requireUser();
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "No encontramos este repaso." };
  return answerReview(profile.id, id, choice);
}
