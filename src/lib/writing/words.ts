/** Longitud de un texto de Writing (D-046). Compartido entre el servidor y la pantalla. */

export const MAX_WRITING_LENGTH = 3000;
/** Tema de un texto libre (D-048). */
export const MAX_WRITING_TOPIC = 80;

export function countWords(text: string) {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

/** Cuánto puede alejarse de lo recomendado. Devuelve el aviso o null si vale. */
export function wordsError([min, max]: [min: number, max: number], words: number) {
  const lowest = Math.ceil(min / 2);
  const highest = Math.floor(max * 1.5);
  if (words < lowest) return `Escribe un poco más: hacen falta al menos ${lowest} palabras.`;
  if (words > highest) return `Es demasiado largo: como mucho, ${highest} palabras.`;
  return null;
}
