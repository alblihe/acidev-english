import type { SceneLevel } from "@/lib/scenes/content";

/** Descifra un texto (D-052): fuentes, límites y el ejemplo de demostración. */

export const DECODE_SOURCES = {
  cancion: "Una canción",
  pelicula: "Una película o serie",
  libro: "Un libro",
  noticia: "Una noticia",
  otro: "Otra cosa",
} as const;
export type DecodeSource = keyof typeof DECODE_SOURCES;

export const isDecodeSource = (value: unknown): value is DecodeSource =>
  typeof value === "string" && Object.hasOwn(DECODE_SOURCES, value);

/** Un fragmento, no una obra entera: unas pocas líneas. */
export const MAX_FRAGMENT_LENGTH = 800;
export const MIN_FRAGMENT_WORDS = 2;

export const EXPRESSION_KINDS = {
  modismo: "Modismo",
  phrasal: "Phrasal verb",
  coloquial: "Coloquial o jerga",
  expresion: "Expresión hecha",
  palabra: "Palabra con otro sentido",
  referencia: "Referencia cultural",
} as const;
export type ExpressionKind = keyof typeof EXPRESSION_KINDS;

/** Cuántas expresiones como máximo: en los primeros niveles, pocas y bien explicadas. */
export const MAX_EXPRESSIONS: Record<SceneLevel, number> = { inicial: 3, a1_a2: 4, b1: 5, b2: 6, c1: 7 };

export type Example = { en: string; es: string };

export type DecodedExpression = {
  kind: ExpressionKind;
  text: string;
  meaning: string;
  usage: string;
  examples: Example[];
};

export type FalseFriend = { word: string; looks_like: string; means: string };

export type Decoded = {
  worry: boolean;
  meaning: string;
  tone: string;
  translation: string;
  expressions: DecodedExpression[];
  false_friends: FalseFriend[];
  note: string;
};

/** Ejemplo fijo, con un fragmento propio: se enseña cuando Lemon no puede analizar textos. */
export const DEMO_FRAGMENT =
  "I took the long way home,\nbut I found my feet along the road.\nNo hard feelings, it's actually fine.";

export const DEMO_DECODED: Decoded = {
  worry: false,
  meaning:
    "Alguien cuenta que le costó llegar a donde está, pero que por el camino ganó confianza. No guarda rencor y está en paz con lo que pasó.",
  tone: "Tranquilo y un poco poético, como una canción. Las expresiones son informales y se usan al hablar.",
  translation:
    "Tardé más en volver a casa, pero por el camino fui cogiendo confianza. No te guardo rencor, la verdad es que estoy bien.",
  expressions: [
    {
      kind: "expresion",
      text: "the long way home",
      meaning: "el camino largo hasta casa",
      usage:
        "Se usa tal cual, pero en canciones suele querer decir que algo se ha hecho de la forma más difícil o más lenta.",
      examples: [
        { en: "We took the long way home to see the sea.", es: "Volvimos a casa por el camino largo para ver el mar." },
        { en: "She learned it the long way.", es: "Lo aprendió por el camino difícil." },
      ],
    },
    {
      kind: "modismo",
      text: "found my feet",
      meaning: "me adapté, cogí confianza",
      usage:
        "«Find your feet» es sentirse cómodo en un sitio o situación nuevos. Se dice de un colegio, un trabajo o una ciudad.",
      examples: [
        {
          en: "It took me a month to find my feet at the new school.",
          es: "Tardé un mes en adaptarme al colegio nuevo.",
        },
        { en: "Don't worry, you'll find your feet.", es: "No te preocupes, ya te irás haciendo." },
      ],
    },
    {
      kind: "expresion",
      text: "No hard feelings",
      meaning: "sin rencor, no pasa nada",
      usage:
        "Se dice después de una discusión o de perder, para dejar claro que no estás enfadado. Es informal y amable.",
      examples: [
        { en: "You won fair and square. No hard feelings!", es: "Has ganado limpiamente. ¡Sin rencor!" },
        { en: "No hard feelings about yesterday, OK?", es: "Lo de ayer, olvidado, ¿vale?" },
      ],
    },
  ],
  false_friends: [
    {
      word: "actually",
      looks_like: "actualmente",
      means: "Significa «en realidad» o «la verdad es que». «Actualmente» se dice «currently» o «nowadays».",
    },
  ],
  note: "",
};
