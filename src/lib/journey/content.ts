import { findGame, GAME_TITLES } from "@/lib/games/arcade";
import { findJokeRound } from "@/lib/games/rounds";
import { findPack } from "@/lib/levels/packs";
import { findListening } from "@/lib/listening/content";
import { findScene, type SceneLevel } from "@/lib/scenes/content";
import { findSong } from "@/lib/songs/content";
import { findWritingTask } from "@/lib/writing/content";
import type { IconName } from "@/components/Icon";

/**
 * El mapa (D-049): todas las actividades escritas para un nivel, repartidas en
 * cinco zonas. Lleva contenidos con soluciones, así que solo lo usa el servidor.
 */

export type Zone = { id: "pueblo" | "bosque" | "playa" | "montana" | "castillo"; name: string };

export const ZONES: Zone[] = [
  { id: "pueblo", name: "Pueblo Hola" },
  { id: "bosque", name: "Bosque Susurro" },
  { id: "playa", name: "Playa Eco" },
  { id: "montana", name: "Montaña Ajá" },
  { id: "castillo", name: "El castillo" },
];

/** Las paradas de cada zona, en orden y mezclando tipos. Una actividad nueva se añade a su nivel. */
export const PATHS: Record<SceneLevel, string[][]> = {
  inicial: [
    ["pri-presentarse", "parejas-inicial", "where-is-toby", "pri-familia", "listening-new-cat"],
    ["pri-casa", "cancion-twinkle", "pri-descripciones", "broma-animales", "writing-favourite-animal"],
    ["snack-time", "pri-rutinas", "listening-lunch-time", "ordena-inicial"],
    ["pri-la-hora", "broma-letras", "listening-at-the-farm", "cancion-row"],
    ["pri-lugares", "lets-play", "pri-tiempo-libre", "writing-my-monster"],
  ],
  a1_a2: [
    ["sec-presente", "hot-chocolate", "parejas-a1-a2", "sec-cantidades", "broma-comida", "listening-saturday-plans"],
    ["sec-futuro", "writing-invitation", "the-wrong-bag", "sec-naturaleza", "cancion-my-bonnie", "ordena-a1-a2"],
    ["sec-pasado", "checking-in", "listening-birthday-present", "sec-comparativos", "broma-cada-dia"],
    ["sec-obligacion", "on-the-way-to-the-museum", "listening-science-museum", "sec-salud", "cancion-jingle-bells"],
    ["sec-consejos", "at-the-hotel", "sec-tecnologia", "on-the-phone", "writing-great-day"],
  ],
  b1: [
    ["b1-present-perfect", "the-first-day", "parejas-b1", "listening-school-garden", "b1-elegir-palabra"],
    ["b1-futuro-condicionales", "the-last-train", "broma-trabajo", "b1-avisos-mensajes", "cancion-johnny"],
    ["b1-modales", "listening-camping-trip", "writing-email-to-sam", "a-busy-monday", "ordena-b1"],
    ["b1-verbos", "the-perfect-cv", "broma-misterios", "b1-completar-huecos", "cancion-grandfathers-clock"],
    [
      "b1-pasiva-relativos",
      "tell-me-about-yourself",
      "listening-wrong-suitcase",
      "the-surprise-party",
      "writing-message-in-a-bottle",
    ],
  ],
  b2: [
    ["b2-tiempos-deducciones", "the-wrong-room", "parejas-b2", "b2-elegir-palabra", "listening-without-a-map"],
    ["b2-phrasal-verbs", "broma-literal", "writing-review", "the-famous-cake", "b2-completar-huecos"],
    [
      "b2-condicionales-deseos",
      "cancion-home-on-the-range",
      "listening-town-without-lights",
      "ordena-b2",
      "b2-formar-palabras",
    ],
    [
      "b2-estilo-indirecto-pasivas",
      "the-big-presentation",
      "broma-dobles",
      "before-you-press-send",
      "cancion-auld-lang-syne",
    ],
    ["b2-transformar-frases", "the-job-interview", "listening-audiobooks", "writing-sunday-shops"],
  ],
};

export type Activity = {
  slug: string;
  kind: string;
  title: string;
  /** El título está en inglés. */
  english: boolean;
  icon: IconName;
  /** Las rondas de retos y de bromas no tienen página propia: se abren con un botón. */
  open: { href: string } | { round: "nivel" | "broma" };
};

/** Qué es cada slug. Falla si no existe: lo comprueba una prueba. */
export function activityOf(slug: string): Activity {
  const pack = findPack(slug);
  if (pack) return { slug, kind: "Retos", title: pack.title, english: false, icon: "doc", open: { round: "nivel" } };
  const joke = findJokeRound(slug);
  if (joke) return { slug, kind: "Bromas", title: joke.title, english: false, icon: "game", open: { round: "broma" } };
  const game = findGame(slug);
  if (game)
    return {
      slug,
      kind: "Juego",
      title: GAME_TITLES[game.kind],
      english: false,
      icon: "game",
      open: { href: `/juegos/${slug}` },
    };
  const pages = [
    { item: findScene(slug), kind: "Escena", icon: "spark", path: "expresiones" },
    { item: findListening(slug), kind: "Listening", icon: "headphones", path: "listening" },
    { item: findSong(slug), kind: "Canción", icon: "play", path: "canciones" },
    { item: findWritingTask(slug), kind: "Writing", icon: "edit", path: "writing" },
  ] as const;
  for (const { item, kind, icon, path } of pages)
    if (item) return { slug, kind, title: item.title, english: true, icon, open: { href: `/${path}/${slug}` } };
  throw new Error(`No hay ninguna actividad «${slug}».`);
}

/**
 * Superada: alrededor del 70 %. Se redondea, porque en las rondas cortas el 70 %
 * exacto obligaría a no fallar ninguna: 2 de 3, 3 de 4, 6 de 8.
 */
export const isPassed = (correct: number, total: number) => correct >= Math.round(total * 0.7);

/** Paradas que hay que superar para conquistar el castillo: el 80 %. */
export const castleGoal = (stops: number) => Math.ceil(stops * 0.8);
