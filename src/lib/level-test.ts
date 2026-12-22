import type { AgeBand } from "@/lib/accounts";
import type { EnglishLevel } from "@/lib/learning";

/**
 * Test de nivel (D-032). Preguntas originales y fijas: todos hacen el mismo
 * test, es gratis y funciona sin IA. Es una orientación, no un examen: al final
 * el alumno puede elegir otro nivel.
 *
 * Las respuestas correctas están en el código que llega al navegador. No
 * importa: el test solo sirve para que el propio alumno se coloque.
 */

export type LevelTestKind = "corto" | "completo";

export type TestOption = {
  /** Texto de la opción. En el test corto, un dibujo (emoji). */
  text: string;
};

export type TestQuestion = {
  /** Instrucción en español. */
  prompt: string;
  /** Lo que se lee en inglés, con botón para escucharlo. */
  english?: string;
  options: TestOption[];
  /** Índice de la opción correcta. */
  answer: number;
  /** Nivel al que pertenece (solo el test completo). */
  band?: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
};

/** 6 a 9 años: escuchar y elegir el dibujo. Casi sin leer. */
const SHORT: TestQuestion[] = [
  { prompt: "Escucha y elige el dibujo.", english: "dog", options: [{ text: "🐱" }, { text: "🐶" }, { text: "🐟" }], answer: 1 },
  { prompt: "Escucha y elige el color.", english: "red", options: [{ text: "🟢" }, { text: "🔵" }, { text: "🔴" }], answer: 2 },
  { prompt: "Escucha y elige el número.", english: "three", options: [{ text: "3" }, { text: "5" }, { text: "2" }], answer: 0 },
  { prompt: "Escucha y elige la cara.", english: "I am happy", options: [{ text: "😢" }, { text: "😀" }, { text: "😠" }], answer: 1 },
  { prompt: "Escucha y elige el dibujo.", english: "Good night!", options: [{ text: "🌞" }, { text: "🍎" }, { text: "🌙" }], answer: 2 },
];

/** Resto de edades: de A1 a C2, dos preguntas por nivel, de menos a más difícil. */
const FULL: TestQuestion[] = [
  { band: "A1", prompt: "Elige la palabra que falta.", english: "She ___ a teacher.", options: [{ text: "is" }, { text: "are" }, { text: "am" }], answer: 0 },
  { band: "A1", prompt: "¿Qué significa «kitchen»?", options: [{ text: "Dormitorio" }, { text: "Cocina" }, { text: "Jardín" }], answer: 1 },
  { band: "A2", prompt: "Elige la palabra que falta.", english: "Yesterday I ___ to the cinema with my friends.", options: [{ text: "go" }, { text: "gone" }, { text: "went" }], answer: 2 },
  { band: "A2", prompt: "Elige la palabra que falta.", english: "There isn't ___ milk in the fridge.", options: [{ text: "any" }, { text: "some" }, { text: "many" }], answer: 0 },
  { band: "B1", prompt: "Elige lo que falta.", english: "If it rains tomorrow, we ___ at home.", options: [{ text: "would stay" }, { text: "will stay" }, { text: "stayed" }], answer: 1 },
  { band: "B1", prompt: "Elige la palabra que falta.", english: "I have lived in this town ___ 2019.", options: [{ text: "for" }, { text: "from" }, { text: "since" }], answer: 2 },
  { band: "B2", prompt: "Elige lo que falta.", english: "By the time we arrived, the film ___.", options: [{ text: "had already started" }, { text: "has already started" }, { text: "already starts" }], answer: 0 },
  { band: "B2", prompt: "Elige lo que falta.", english: "She suggested ___ a taxi to save time.", options: [{ text: "to take" }, { text: "taking" }, { text: "take" }], answer: 1 },
  { band: "C1", prompt: "Elige lo que falta.", english: "Hardly ___ the house when it started to rain.", options: [{ text: "I had left" }, { text: "I left" }, { text: "had I left" }], answer: 2 },
  { band: "C1", prompt: "¿Qué significa «to beat around the bush»?", options: [{ text: "Andarse con rodeos" }, { text: "Ganar por muy poco" }, { text: "Perderse en el campo" }], answer: 0 },
  { band: "C2", prompt: "Elige lo que falta.", english: "The plan went ahead, ___ the objections of several members.", options: [{ text: "albeit" }, { text: "notwithstanding" }, { text: "whereas" }], answer: 1 },
  { band: "C2", prompt: "¿Qué quiere decir «I could have done without that meeting»?", options: [{ text: "No pude ir a esa reunión" }, { text: "Esa reunión me sobraba" }, { text: "Esa reunión me vino muy bien" }], answer: 1 },
];

export function testKindFor(ageBand: AgeBand | null): LevelTestKind {
  return ageBand === "6_9" ? "corto" : "completo";
}

export function testQuestions(kind: LevelTestKind) {
  return kind === "corto" ? SHORT : FULL;
}

/**
 * En el test completo, si alguien falla las dos preguntas de un nivel, se
 * para: las siguientes serían más difíciles y solo frustrarían.
 */
export function shouldStop(kind: LevelTestKind, answers: number[]) {
  const questions = testQuestions(kind);
  if (answers.length >= questions.length) return true;
  if (kind === "corto" || answers.length % 2 !== 0 || answers.length === 0) return false;
  const last = answers.length - 2;
  return [last, last + 1].every((i) => answers[i] !== questions[i].answer);
}

export type TestResult = { correct: number; answered: number; total: number; suggested: EnglishLevel };

/**
 * Aciertos y nivel sugerido. Devuelve null si las respuestas no encajan con el
 * test (opciones que no existen, o más de las que permite la regla de parar).
 */
export function scoreTest(kind: LevelTestKind, answers: number[]): TestResult | null {
  const questions = testQuestions(kind);
  if (answers.length === 0 || answers.length > questions.length) return null;
  if (answers.some((answer, i) => !Number.isInteger(answer) || answer < 0 || answer >= questions[i].options.length)) {
    return null;
  }
  // Solo es válido si se paró justo donde dice la regla.
  for (let n = 1; n < answers.length; n++) if (shouldStop(kind, answers.slice(0, n))) return null;
  if (!shouldStop(kind, answers)) return null;

  const correct = answers.filter((answer, i) => answer === questions[i].answer).length;
  let suggested: EnglishLevel;
  if (kind === "corto") {
    suggested = correct >= 4 ? "a1_a2" : "inicial";
  } else if (correct <= 1) {
    suggested = "inicial";
  } else if (correct <= 4) {
    suggested = "a1_a2";
  } else if (correct <= 6) {
    suggested = "b1";
  } else if (correct <= 8) {
    suggested = "b2";
  } else if (correct <= 10) {
    suggested = "c1";
  } else {
    suggested = "c2";
  }
  return { correct, answered: answers.length, total: questions.length, suggested };
}
