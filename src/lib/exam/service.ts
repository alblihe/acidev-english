import "server-only";

import type { Profile } from "@/lib/auth/session";
import { activityOf, isPassed, PATHS, type Activity } from "@/lib/journey/content";
import { getJourney, journeyLevel } from "@/lib/journey/service";
import { isEnglishLevel, LEVELS, levelsFor, type EnglishLevel } from "@/lib/learning";
import { madridDay } from "@/lib/progress";
import type { SceneLevel } from "@/lib/scenes/content";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { buildExam, correctExam, type ExamReview } from "./content";

/** Prueba de nivel (D-051). Qué versión toca y si se puede hacer lo decide siempre el servidor. */

const MIN_REVIEW = 3;
const MAX_REVIEW = 5;

/** Qué pasa al aprobar: sube quien se prueba, decide el tutor o ya no hay más niveles. */
export type NextStep = { kind: "subir" | "tutor"; label: string } | { kind: "ultimo" };

function nextLevel(profile: Profile): EnglishLevel | null {
  const levels = levelsFor(profile.age_band as Parameters<typeof levelsFor>[0]).map(({ value }) => value);
  const current = isEnglishLevel(profile.english_level) ? profile.english_level : journeyLevel(profile);
  // La prueba del mapa de B2 no basta para pasar de C1 a C2 (D-067).
  if (current === "c1" || current === "c2") return null;
  return levels[levels.indexOf(current) + 1] ?? null;
}

function nextStep(profile: Profile): NextStep {
  const value = nextLevel(profile);
  const next = LEVELS.find((level) => level.value === value);
  if (!next) return { kind: "ultimo" };
  return {
    kind: profile.english_level_source === "admin" ? "tutor" : "subir",
    label: `${next.label} (${next.detail})`,
  };
}

/** Las pruebas entregadas de un nivel, de la más reciente a la más antigua. Con la sesión: la persona ve las suyas y el tutor, las de todos. */
export async function getExams(userId: string, level: SceneLevel) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("level_exams")
    .select("correct, total, passed, review, day")
    .eq("user_id", userId)
    .eq("level", level)
    .order("day", { ascending: false });
  if (error) throw new Error(`No se han podido leer las pruebas de nivel: ${error.message}`);
  return data;
}

/** Para ofrecerla en Inicio y en el mapa, con el castillo ya conquistado. */
export async function getExamState(userId: string, level: SceneLevel): Promise<"lista" | "manana" | "superada"> {
  const exams = await getExams(userId, level);
  if (exams.some(({ passed }) => passed)) return "superada";
  return exams[0]?.day === madridDay() ? "manana" : "lista";
}

/** Todo lo que necesita la página. `exam` es null si hoy no se puede hacer. */
export async function getExamPage(profile: Profile) {
  const level = journeyLevel(profile);
  const [journey, exams] = await Promise.all([getJourney(profile.id, level), getExams(profile.id, level)]);
  const passed = exams.find((exam) => exam.passed) ?? null;
  const last = exams[0] ?? null;
  const today = last?.day === madridDay();
  // Cada intento, con la otra versión.
  const version = exams.length % 2 === 0 ? 1 : 2;
  return {
    level,
    journey,
    passed,
    last: last && { ...last, today, review: activitiesOf(last.review) },
    next: nextStep(profile),
    exam: journey.conquered && !passed && !today ? buildExam(level, version, profile.age_band === "6_9") : null,
  };
}

/** Si una actividad ya no existe, se la salta. */
function activitiesOf(slugs: string[]): Activity[] {
  const known = Object.values(PATHS).flat(2);
  return slugs.filter((slug) => known.includes(slug)).map(activityOf);
}

/** De 3 a 5 actividades: primero las de lo fallado y, si faltan, las que queden del mapa. */
function reviewFor(level: SceneLevel, { items }: ExamReview, pending: string[]) {
  const path = PATHS[level].flat();
  const misses = new Map<string, number>();
  for (const { part, stop, ok } of items) {
    if (ok) continue;
    // La lectura se repasa con una escena y el audio, con un listening.
    const kind = part === "lectura" ? "Escena" : "Listening";
    const options = stop ? [stop] : path.filter((slug) => activityOf(slug).kind === kind);
    const slug = options.find((item) => pending.includes(item)) ?? options[0];
    misses.set(slug, (misses.get(slug) ?? 0) + 1);
  }
  const slugs = [...misses].sort(([, a], [, b]) => b - a).map(([slug]) => slug);
  for (const slug of [...pending, ...path]) {
    if (slugs.length >= MIN_REVIEW) break;
    if (!slugs.includes(slug)) slugs.push(slug);
  }
  return slugs.slice(0, MAX_REVIEW);
}

export type ExamResult = {
  review: ExamReview;
  correct: number;
  total: number;
  passed: boolean;
  /** Qué repasar, si no ha aprobado. */
  stops: Activity[];
  next: NextStep;
};

/** Corrige y guarda. La corrección solo se enseña si se ha guardado: si no, se verían las soluciones sin gastar el intento. */
export async function submitExam(
  profile: Profile,
  id: string,
  answers: unknown,
): Promise<{ ok: true; result: ExamResult } | { ok: false; reason: "cambiada" | "hecha" }> {
  const { exam, journey, last, passed: before } = await getExamPage(profile);
  if (before || last?.today) return { ok: false, reason: "hecha" };
  const review = exam && exam.id === id ? correctExam(exam, answers) : null;
  if (!exam || !review) return { ok: false, reason: "cambiada" };

  const correct = review.items.filter(({ ok }) => ok).length;
  const total = review.items.length;
  const passed = isPassed(correct, total);
  const pending = journey.zones.flatMap(({ stops }) => stops.filter((stop) => !stop.passed).map(({ slug }) => slug));
  const slugs = passed ? [] : reviewFor(exam.level, review, pending);
  const { error } = await createAdminClient()
    .from("level_exams")
    .insert({ user_id: profile.id, level: exam.level, version: exam.version, correct, total, passed, review: slugs });
  if (error?.code === "23505") return { ok: false, reason: "hecha" };
  if (error) throw new Error(`No se ha podido guardar la prueba de nivel: ${error.message}`);
  return {
    ok: true,
    result: { review, correct, total, passed, stops: activitiesOf(slugs), next: nextStep(profile) },
  };
}

/** Sube un nivel a quien ha aprobado, salvo que lo fijara el tutor. Dice si se ha podido. */
export async function levelUp(profile: Profile): Promise<boolean> {
  const next = nextLevel(profile);
  if (!next || profile.english_level_source === "admin") return false;
  const exams = await getExams(profile.id, journeyLevel(profile));
  if (!exams.some(({ passed }) => passed)) return false;
  // Solo si el nivel sigue siendo el de antes: dos clics no suben dos niveles, ni se pisa lo que fije el tutor.
  const query = createAdminClient()
    .from("profiles")
    .update({ english_level: next, english_level_source: "test" }, { count: "exact" })
    .eq("id", profile.id)
    .or("english_level_source.is.null,english_level_source.neq.admin");
  const { error, count } = await (profile.english_level
    ? query.eq("english_level", profile.english_level)
    : query.is("english_level", null));
  if (error) throw new Error(`No se ha podido subir el nivel: ${error.message}`);
  return count === 1;
}
