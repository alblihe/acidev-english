/**
 * «Interpretar» (D-042): compara lo que ha dicho o escrito el alumno con la
 * frase del guion. No es una nota de pronunciación: solo mira las palabras.
 */

/** Nombres propios (y palabras en escocés) de las escenas y canciones: quien transcribe los escribe de muchas formas, así que no cuentan como fallo. */
const NAMES = new Set(["toby", "louie", "finn", "kenji", "luke", "ruby", "malik", "bonnie", "johnny", "auld", "lang", "syne"]);

/** Formas cortas que no siguen una regla. */
const SHORT: Record<string, string> = {
  "can't": "can not",
  cannot: "can not",
  "won't": "will not",
  "shan't": "shall not",
  "let's": "let us",
  "o'clock": "oclock",
  okay: "ok",
  checkout: "check out",
  pajamas: "pyjamas",
  organized: "organised",
  inquire: "enquire",
};

const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

/** «'s» es «is» detrás de estas palabras; detrás de otras es de quién es algo. */
const IS = /^(it|that|what|who|here|there|where|how|he|she|something)'s$/;

function expand(word: string): string {
  if (SHORT[word]) return SHORT[word];
  if (word === "2000") return "two thousand";
  if (/^\d+$/.test(word)) return NUMBERS[Number(word)] ?? word;
  if (IS.test(word)) return word.replace("'s", " is");
  return word
    .replace(/n't$/, " not")
    .replace(/'m$/, " am")
    .replace(/'re$/, " are")
    .replace(/'ve$/, " have")
    .replace(/'ll$/, " will")
    .replace(/'d$/, " would");
}

/** Las palabras sin mayúsculas, puntuación ni formas cortas. */
function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/(\d)[,.](?=\d{3}\b)/g, "$1")
    .replace(/(\d+):00\b/g, "$1 o'clock")
    .replace(/[^\p{L}\p{N}']+/gu, " ")
    .split(" ")
    .map((word) => word.replace(/^'+|'+$/g, ""))
    .filter(Boolean)
    .flatMap((word) => expand(word).split(" "));
}

export type Comparison = {
  /** Las palabras del guion, tal y como se ven, y si se han dicho. */
  words: { text: string; ok: boolean }[];
  /** Palabras que no están en el guion. */
  extra: string[];
  perfect: boolean;
};

export function compareLine(line: string, said: string): Comparison {
  const visible = line.split(/\s+/).map((text) => ({ text, parts: tokens(text) }));
  const target = visible.flatMap(({ parts }) => parts);
  const heard = tokens(said);

  // La mayor cantidad de palabras que coinciden en el mismo orden.
  const best = Array.from({ length: target.length + 1 }, () => new Array<number>(heard.length + 1).fill(0));
  for (let i = target.length - 1; i >= 0; i--) {
    for (let j = heard.length - 1; j >= 0; j--) {
      best[i][j] = target[i] === heard[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
    }
  }
  const matched = new Set<number>();
  const extra: string[] = [];
  let i = 0;
  let j = 0;
  while (i < target.length && j < heard.length) {
    if (target[i] === heard[j]) {
      matched.add(i);
      i++;
      j++;
    } else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else extra.push(heard[j++]);
  }
  extra.push(...heard.slice(j));

  // Un nombre escrito de otra forma no es un fallo ni una palabra de más.
  const missingNames = target.filter((word, index) => NAMES.has(word) && !matched.has(index)).length;
  let position = 0;
  const words = visible.map(({ text, parts }) => ({
    text,
    ok: parts.map(() => position++).every((index) => matched.has(index) || NAMES.has(target[index])),
  }));
  const reported = extra.length <= missingNames ? [] : extra;
  // Sin ninguna palabra acertada, un nombre suelto tampoco vale.
  if (matched.size === 0) return { words: words.map(({ text }) => ({ text, ok: false })), extra: reported, perfect: false };
  return { words, extra: reported, perfect: words.every(({ ok }) => ok) && reported.length === 0 };
}

/** Pista: la primera letra de cada palabra. */
export function firstLetters(line: string) {
  return line.replace(/([\p{L}\p{N}])[\p{L}\p{N}'’]*/gu, "$1…");
}
