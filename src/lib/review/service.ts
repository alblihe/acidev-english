import "server-only";

import { KIND_TITLES, type ExerciseKind } from "@/lib/exercises/content";
import { FICHAS } from "@/lib/levels/fichas";
import { madridDay } from "@/lib/progress";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * El repaso diario con repetición espaciada (D-058). Entran los retos fallados,
 * las palabras de las fichas de los temas hechos y las expresiones del cajón.
 */

/** Días hasta el próximo repaso tras acertar en cada paso. Al fallar, vuelve mañana. */
export const INTERVALS = [1, 3, 7, 16, 35, 90] as const;
/** Una palabra o expresión cuenta como aprendida al superar el repaso de 7 días. */
export const LEARNED_STEP = 4;
/** Cuántos se repasan de una vez. */
export const SESSION_SIZE = 10;

export type ReviewQuestion =
  | {
      id: string;
      kind: "reto" | "palabra";
      title: string;
      context: string;
      /** En inglés. En «completar», con el hueco. */
      prompt: string;
      options: string[];
      /** Las opciones están en inglés (si no, en español). */
      optionsInEnglish: boolean;
    }
  | {
      id: string;
      kind: "expresion";
      title: string;
      prompt: string;
      meaning: string;
      usage: string;
      examples: { en: string; es: string }[];
    };

export type ReviewSummary = { due: number; learned: number; total: number };

export type ReviewAnswer =
  | { ok: true; correct: boolean; correctIndex: number | null; explanation: string; nextDays: number }
  | { ok: false; error: string };

type ReviewRow = {
  id: string;
  kind: string;
  exercise_item_id: number | null;
  ficha: string | null;
  word: string | null;
  expression_id: string | null;
  step: number;
  lapses: number;
};

// ---------------------------------------------------------------------------
// Fechas y orden de las opciones
// ---------------------------------------------------------------------------

export function addDays(day: string, days: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Un número fijo a partir de un texto: el mismo orden al preguntar y al corregir. */
function seed(text: string) {
  let hash = 2166136261;
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

function shuffled<T>(items: T[], key: string) {
  let state = seed(key);
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Cambia con cada repaso, para no aprenderse la posición de la correcta. */
const orderKey = (row: ReviewRow) => `${row.id}:${row.step}:${row.lapses}`;

// ---------------------------------------------------------------------------
// Qué entra en el repaso
// ---------------------------------------------------------------------------

/** Añade lo que falta: retos fallados, palabras de las fichas de los temas hechos y el cajón. */
export async function syncReview(userId: string) {
  const admin = createAdminClient();
  const [failed, packs, drawer] = await Promise.all([
    admin.rpc("sync_failed_reviews", { p_user_id: userId }),
    admin
      .from("exercise_sets")
      .select("scene")
      .eq("user_id", userId)
      .eq("source", "nivel")
      .not("completed_at", "is", null),
    admin.from("saved_expressions").select("id").eq("user_id", userId),
  ]);
  if (failed.error) throw new Error(`No se han podido añadir los retos al repaso: ${failed.error.message}`);
  if (packs.error) throw new Error(`No se han podido leer los temas hechos: ${packs.error.message}`);
  if (drawer.error) throw new Error(`No se ha podido leer el cajón: ${drawer.error.message}`);

  const slugs = new Set(packs.data.map(({ scene }) => scene).filter((slug): slug is string => Boolean(slug)));
  const words = [...slugs].flatMap((slug) =>
    (FICHAS[slug]?.words ?? []).map(([word]) => ({ user_id: userId, kind: "palabra", ficha: slug, word })),
  );
  const expressions = drawer.data.map(({ id }) => ({ user_id: userId, kind: "expresion", expression_id: id }));

  const [wordsResult, expressionsResult] = await Promise.all([
    words.length
      ? admin.from("review_items").upsert(words, { onConflict: "user_id,ficha,word", ignoreDuplicates: true })
      : null,
    expressions.length
      ? admin.from("review_items").upsert(expressions, { onConflict: "user_id,expression_id", ignoreDuplicates: true })
      : null,
  ]);
  if (wordsResult?.error) throw new Error(`No se han podido añadir las palabras: ${wordsResult.error.message}`);
  if (expressionsResult?.error) {
    throw new Error(`No se han podido añadir las expresiones: ${expressionsResult.error.message}`);
  }
}

export async function getReviewSummary(userId: string): Promise<ReviewSummary> {
  const admin = createAdminClient();
  const today = madridDay();
  const [due, learned, total] = await Promise.all([
    admin.from("review_items").select("id", { count: "exact", head: true }).eq("user_id", userId).lte("due_on", today),
    admin
      .from("review_items")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .in("kind", ["palabra", "expresion"])
      .gte("step", LEARNED_STEP),
    admin.from("review_items").select("id", { count: "exact", head: true }).eq("user_id", userId),
  ]);
  for (const result of [due, learned, total]) {
    if (result.error) throw new Error(`No se ha podido leer el repaso: ${result.error.message}`);
  }
  return { due: due.count ?? 0, learned: learned.count ?? 0, total: total.count ?? 0 };
}

// ---------------------------------------------------------------------------
// Las preguntas
// ---------------------------------------------------------------------------

type Built = { question: ReviewQuestion; correctIndex: number | null; explanation: string };

const SELECT = "id, kind, exercise_item_id, ficha, word, expression_id, step, lapses";

/** Construye cada pregunta desde su origen. Las que ya no existen (una palabra quitada de una ficha) se borran. */
async function build(rows: ReviewRow[]): Promise<Map<string, Built>> {
  const admin = createAdminClient();
  const itemIds = rows.flatMap((row) => (row.exercise_item_id === null ? [] : [row.exercise_item_id]));
  const expressionIds = rows.flatMap((row) => (row.expression_id === null ? [] : [row.expression_id]));
  const [items, expressions] = await Promise.all([
    itemIds.length
      ? admin
          .from("exercise_items")
          .select("id, kind, context, prompt, options, correct_index, explanation")
          .in("id", itemIds)
      : { data: [], error: null },
    expressionIds.length
      ? admin.from("saved_expressions").select("id, text, meaning, usage, examples").in("id", expressionIds)
      : { data: [], error: null },
  ]);
  if (items.error) throw new Error(`No se han podido leer los retos: ${items.error.message}`);
  if (expressions.error) throw new Error(`No se ha podido leer el cajón: ${expressions.error.message}`);

  const built = new Map<string, Built>();
  const gone: string[] = [];
  for (const row of rows) {
    if (row.kind === "reto") {
      const item = items.data.find(({ id }) => id === row.exercise_item_id);
      if (!item) {
        gone.push(row.id);
        continue;
      }
      const order = shuffled([0, 1, 2], orderKey(row));
      const kind = item.kind as ExerciseKind;
      built.set(row.id, {
        question: {
          id: row.id,
          kind: "reto",
          title: KIND_TITLES[kind] ?? "Reto",
          context: item.context,
          prompt: kind === "broma" ? item.prompt.replaceAll("*", "") : item.prompt,
          options: order.map((i) => item.options[i]),
          optionsInEnglish: kind !== "significado" && kind !== "broma",
        },
        correctIndex: order.indexOf(item.correct_index),
        explanation: item.explanation,
      });
    } else if (row.kind === "palabra") {
      const words = FICHAS[row.ficha ?? ""]?.words ?? [];
      const entry = words.find(([en]) => en === row.word);
      if (!entry) {
        gone.push(row.id);
        continue;
      }
      const others = shuffled(
        words.filter(([en]) => en !== row.word),
        orderKey(row),
      ).slice(0, 2);
      const options = shuffled([entry, ...others], `${orderKey(row)}:opciones`);
      built.set(row.id, {
        question: {
          id: row.id,
          kind: "palabra",
          title: "¿Qué significa?",
          context: "Una palabra de tus fichas.",
          prompt: entry[0],
          options: options.map(([, es]) => es),
          optionsInEnglish: false,
        },
        correctIndex: options.indexOf(entry),
        explanation: `${entry[2]} (${entry[3]})`,
      });
    } else {
      const expression = expressions.data.find(({ id }) => id === row.expression_id);
      if (!expression) {
        gone.push(row.id);
        continue;
      }
      built.set(row.id, {
        question: {
          id: row.id,
          kind: "expresion",
          title: "¿Te acuerdas?",
          prompt: expression.text,
          meaning: expression.meaning,
          usage: expression.usage,
          examples: (expression.examples as { en: string; es: string }[]) ?? [],
        },
        correctIndex: null,
        explanation: expression.meaning,
      });
    }
  }
  if (gone.length) await admin.from("review_items").delete().in("id", gone);
  return built;
}

/** Lo que toca hoy, hasta SESSION_SIZE, sin las soluciones. */
export async function getReviewSession(userId: string) {
  await syncReview(userId);
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("review_items")
    .select(SELECT)
    .eq("user_id", userId)
    .lte("due_on", madridDay())
    .order("due_on")
    .order("created_at")
    .limit(SESSION_SIZE);
  if (error) throw new Error(`No se ha podido leer el repaso: ${error.message}`);
  const built = await build(data);
  const questions = data.flatMap((row) => {
    const item = built.get(row.id);
    return item ? [item.question] : [];
  });
  return { questions, summary: await getReviewSummary(userId) };
}

/**
 * Corrige un repaso y lo programa: al acertar, más adelante; al fallar, mañana.
 * En las expresiones, `choice` es 1 si la sabía y 0 si no.
 */
export async function answerReview(userId: string, id: string, choice: number): Promise<ReviewAnswer> {
  if (![0, 1, 2].includes(choice)) return { ok: false, error: "Elige una de las opciones." };
  const admin = createAdminClient();
  const today = madridDay();
  const { data: row, error } = await admin
    .from("review_items")
    .select(SELECT)
    .eq("id", id)
    .eq("user_id", userId)
    .lte("due_on", today)
    .maybeSingle();
  if (error) throw new Error(`No se ha podido leer el repaso: ${error.message}`);
  if (!row) return { ok: false, error: "Este ya está repasado. Vuelve a cargar la página." };

  const built = (await build([row])).get(row.id);
  if (!built) return { ok: false, error: "Esto ya no está en tu repaso." };
  const correct = built.correctIndex === null ? choice === 1 : choice === built.correctIndex;
  const step = correct ? Math.min(row.step + 1, 6) : 0;
  const nextDays = correct ? INTERVALS[Math.min(row.step, INTERVALS.length - 1)] : 1;

  const { error: updateError } = await admin
    .from("review_items")
    .update({
      step,
      due_on: addDays(today, nextDays),
      lapses: correct ? row.lapses : row.lapses + 1,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", row.id);
  if (updateError) throw new Error(`No se ha podido guardar el repaso: ${updateError.message}`);
  return { ok: true, correct, correctIndex: built.correctIndex, explanation: built.explanation, nextDays };
}
