import type { AgeBand } from "@/lib/accounts";

/**
 * Perfil de aprendizaje (D-032). Compartido entre el servidor y la pantalla.
 * Los valores coinciden con las restricciones de la tabla profiles.
 */

export type EnglishLevel = "inicial" | "a1_a2" | "b1" | "b2" | "c1" | "c2";
export type LearningGoal = "conversacion" | "viajes" | "estudios" | "series" | "pronunciacion" | "vocabulario";
export type SpanishHelp = "casi_nada" | "cuando_lo_necesite" | "bastante";

export const LEVELS: { value: EnglishLevel; label: string; detail: string }[] = [
  { value: "inicial", label: "Principiante absoluto", detail: "Empiezo desde cero" },
  { value: "a1_a2", label: "Principiante", detail: "A1–A2" },
  { value: "b1", label: "Intermedio", detail: "B1" },
  { value: "b2", label: "Intermedio alto", detail: "B2" },
  { value: "c1", label: "Avanzado", detail: "C1" },
  { value: "c2", label: "Dominio", detail: "C2" },
];

/** Los de 6 a 9 años solo eligen entre los dos primeros. */
export function levelsFor(ageBand: AgeBand | null) {
  return ageBand === "6_9" ? LEVELS.slice(0, 2) : LEVELS;
}

export const GOALS: { value: LearningGoal; label: string }[] = [
  { value: "conversacion", label: "Conversación" },
  { value: "viajes", label: "Viajes" },
  { value: "estudios", label: "Colegio, estudios o trabajo" },
  { value: "series", label: "Entender cine y series" },
  { value: "pronunciacion", label: "Pronunciación" },
  { value: "vocabulario", label: "Vocabulario cotidiano" },
];

export const SPANISH_HELP: { value: SpanishHelp; label: string; detail: string }[] = [
  { value: "casi_nada", label: "Casi nada", detail: "Inmersión casi total" },
  { value: "cuando_lo_necesite", label: "Cuando lo necesite", detail: "Ayuda opcional en cada actividad" },
  { value: "bastante", label: "Bastante al principio", detail: "Pistas en español en las respuestas" },
];

export function isEnglishLevel(value: unknown): value is EnglishLevel {
  return LEVELS.some((level) => level.value === value);
}

export function isLearningGoal(value: unknown): value is LearningGoal {
  return GOALS.some((goal) => goal.value === value);
}

export function isSpanishHelp(value: unknown): value is SpanishHelp {
  return SPANISH_HELP.some((option) => option.value === value);
}

export function levelLabel(value: string | null) {
  const level = LEVELS.find((item) => item.value === value);
  return level ? `${level.label} (${level.detail})` : "Sin indicar";
}

export function goalLabels(values: string[]) {
  return GOALS.filter((goal) => values.includes(goal.value)).map((goal) => goal.label);
}

export function spanishHelpLabel(value: string) {
  return SPANISH_HELP.find((option) => option.value === value)?.label ?? value;
}
