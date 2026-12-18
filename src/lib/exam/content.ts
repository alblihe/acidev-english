import type { Scene, SceneLevel } from "@/lib/scenes/content";
import { EXAMS } from "./questions";

/**
 * Prueba de nivel (D-051): monta cada versión y la corrige. Lleva las
 * soluciones: solo la usa el servidor. Al navegador llega `examView`.
 */

export type ExamPart = "gramatica" | "vocabulario" | "lectura" | "audio";

type Item = {
  part: ExamPart;
  en: string;
  es: string | null;
  options: string[];
  /** Posición de la correcta en `options`. */
  answer: number;
  /** Parada del mapa donde se repasa, en gramática y vocabulario. */
  stop: string | null;
  why: string;
};

export type Exam = {
  /** Identifica la versión: si cambia entre empezar y entregar, no se corrige. */
  id: string;
  level: SceneLevel;
  version: 1 | 2;
  items: Item[];
  reading: { title: string; text: string[] };
  audio: Pick<Scene, "slug" | "cast" | "lines"> & { situation: string };
};

/** Dónde va la correcta en cada pregunta. Cada posición sale las mismas veces: marcar siempre la misma no aprueba. */
const PLACES = [1, 0, 2, 2, 1, 0, 0, 2, 1, 2, 0, 1, 1, 2, 0, 1, 0, 2, 2, 0];

/** Las opciones llegan con la correcta primero: se pone en su sitio. */
function place([right, ...wrong]: readonly string[], place: number) {
  return { options: wrong.toSpliced(place, 0, right), answer: place };
}

/** `short`: 10 preguntas en vez de 20, para los de 6 a 9 años. */
export function buildExam(level: SceneLevel, version: 1 | 2, short: boolean): Exam {
  const { grammar, vocabulary, reading, listening } = EXAMS[level][version - 1];
  const some = <T>(list: readonly T[], few: number) => (short ? list.slice(0, few) : list);
  const language = (part: ExamPart, list: readonly (typeof grammar)[number][]) =>
    list.map(([en, options, stop, why]) => ({ part, en, es: null, stop, why, options }));
  const text = (part: ExamPart, list: readonly (typeof reading.questions)[number][]) =>
    list.map(({ en, es, options, why }) => ({ part, en, es: es ?? null, stop: null, why, options }));
  const { slug, cast, situation, lines } = listening;
  return {
    id: `${level}-${version}${short ? "-corta" : ""}`,
    level,
    version,
    items: [
      ...language("gramatica", some(grammar, 4)),
      ...language("vocabulario", some(vocabulary, 2)),
      ...text("lectura", some(reading.questions, 2)),
      ...text("audio", some(listening.questions, 2)),
    ].map((item, i) => ({ ...item, ...place(item.options, (PLACES[i] + version) % 3) })),
    reading: { title: reading.title, text: reading.text },
    audio: { slug, cast, situation, lines },
  };
}

/** Lo que llega al navegador: sin soluciones ni traducción del audio. */
export function examView({ id, items, reading, audio }: Exam) {
  return {
    id,
    items: items.map(({ part, en, es, options }) => ({ part, en, es, options })),
    reading,
    audio: { ...audio, lines: audio.lines.map(([speaker, en]): Scene["lines"][number] => [speaker, en, ""]) },
  };
}
export type ExamView = ReturnType<typeof examView>;

/** Corrige la prueba. Devuelve null si las respuestas no son válidas. */
export function correctExam({ items, audio }: Exam, answers: unknown) {
  if (!Array.isArray(answers) || answers.length !== items.length) return null;
  if (!answers.every((answer) => answer === 0 || answer === 1 || answer === 2)) return null;
  return {
    lines: audio.lines,
    items: items.map(({ part, options, answer, why, stop }, i) => ({
      part,
      ok: answers[i] === answer,
      chosen: options[answers[i] as number],
      right: options[answer],
      why,
      stop,
    })),
  };
}
export type ExamReview = NonNullable<ReturnType<typeof correctExam>>;

/** El audio de una prueba, para leerlo con la voz natural. */
export function findExamAudio(slug: string) {
  return Object.values(EXAMS)
    .flat()
    .find(({ listening }) => listening.slug === slug)?.listening;
}
