"use server";

import { requireUser } from "@/lib/auth/session";
import { saveLearningProfile } from "@/lib/learning-profile";

export type OnboardingState = { error?: string; saved?: boolean };

export async function saveOnboarding(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const profile = await requireUser({ allowPendingOnboarding: true });

  let testAnswers: number[] | null = null;
  const rawTest = formData.get("test");
  if (typeof rawTest === "string" && rawTest) {
    try {
      const parsed: unknown = JSON.parse(rawTest);
      if (!Array.isArray(parsed)) throw new Error();
      testAnswers = parsed.map(Number);
    } catch {
      return { error: "El test no se ha guardado bien. Vuelve a hacerlo." };
    }
  }

  const result = await saveLearningProfile(profile, {
    level: String(formData.get("nivel") ?? ""),
    goals: formData.getAll("objetivos").map(String),
    spanishHelp: String(formData.get("espanol") ?? ""),
    testAnswers,
  });
  return result.ok ? { saved: true } : { error: result.error };
}
