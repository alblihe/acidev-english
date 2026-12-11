import "server-only";

import type { Profile } from "@/lib/auth/session";
import { isEnglishLevel, isLearningGoal, isSpanishHelp, type EnglishLevel } from "@/lib/learning";
import { scoreTest, testKindFor } from "@/lib/level-test";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Guarda el perfil de aprendizaje (D-032). Con la clave secreta, porque los
 * alumnos no pueden escribir en profiles (D-007): quien llama TIENE que haber
 * comprobado la sesión, y solo se toca la fila de esa persona.
 */

export type LearningProfileInput = {
  level: string;
  goals: string[];
  spanishHelp: string;
  /** Respuestas del test, si lo ha hecho. */
  testAnswers: number[] | null;
};

export type SaveResult = { ok: true } | { ok: false; error: string };

export async function saveLearningProfile(profile: Profile, input: LearningProfileInput): Promise<SaveResult> {
  if (!isEnglishLevel(input.level)) return { ok: false, error: "Elige tu nivel de inglés." };
  const level: EnglishLevel = input.level;
  if (profile.age_band === "6_9" && !["inicial", "a1_a2"].includes(level)) {
    return { ok: false, error: "Elige tu nivel de inglés." };
  }
  const goals = [...new Set(input.goals)];
  if (goals.length === 0 || !goals.every(isLearningGoal)) return { ok: false, error: "Elige al menos un objetivo." };
  if (!isSpanishHelp(input.spanishHelp)) return { ok: false, error: "Elige cuánto español quieres." };

  const admin = createAdminClient();
  let source: "alumno" | "test" = "alumno";
  if (input.testAnswers) {
    const kind = testKindFor(profile.age_band);
    const result = scoreTest(kind, input.testAnswers);
    if (!result) return { ok: false, error: "El test no se ha guardado bien. Vuelve a hacerlo." };
    const { error } = await admin.from("level_tests").insert({
      user_id: profile.id,
      kind,
      correct: result.correct,
      answered: result.answered,
      total: result.total,
      suggested_level: result.suggested,
    });
    if (error) throw new Error(`No se ha podido guardar el test: ${error.message}`);
    if (result.suggested === level) source = "test";
  }

  const { error } = await admin
    .from("profiles")
    .update({
      english_level: level,
      english_level_source: source,
      learning_goals: goals,
      spanish_help: input.spanishHelp,
      onboarded_at: profile.onboarded_at ?? new Date().toISOString(),
    })
    .eq("id", profile.id);
  if (error) throw new Error(`No se ha podido guardar tu perfil: ${error.message}`);
  return { ok: true };
}
