import type { ExerciseItem } from "./content";

type Three = [string, string, string];

/** Un reto escrito para la app: la correcta es siempre la primera opción. */
export const item = (
  kind: ExerciseItem["kind"],
  context: string,
  prompt: string,
  options: Three,
  explanation: string,
  optionFeedback: Three,
  hint: string,
): ExerciseItem => ({ kind, context, prompt, options, correctIndex: 0, explanation, optionFeedback, hint });
