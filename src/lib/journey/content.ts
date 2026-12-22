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
 * zonas que acaban en el castillo. Las zonas se abren en orden (D-059). Lleva
 * contenidos con soluciones, así que solo lo usa el servidor.
 */

const ZONE_NAMES = {
  pueblo: "Pueblo Hola",
  bosque: "Bosque Susurro",
  playa: "Playa Eco",
  montana: "Montaña Ajá",
  puerto: "Puerto Ancla",
  granja: "Granja Muu",
  ciudad: "Ciudad Farol",
  lago: "Lago Espejo",
  torre: "Torre del Búho",
  castillo: "El castillo",
};

export type ZoneId = keyof typeof ZONE_NAMES;
export type Zone = { id: ZoneId; name: string };

const zones = (...ids: ZoneId[]): Zone[] => ids.map((id) => ({ id, name: ZONE_NAMES[id] }));

/** Las zonas de cada nivel, en orden. La última es siempre el castillo. */
export const ZONES: Record<SceneLevel, Zone[]> = {
  inicial: zones("pueblo", "bosque", "playa", "montana", "puerto", "granja", "ciudad", "lago", "torre", "castillo"),
  a1_a2: zones("pueblo", "bosque", "playa", "montana", "puerto", "granja", "ciudad", "lago", "torre", "castillo"),
  b1: zones("pueblo", "bosque", "playa", "montana", "puerto", "granja", "ciudad", "lago", "torre", "castillo"),
  b2: zones("pueblo", "bosque", "playa", "montana", "puerto", "granja", "ciudad", "lago", "torre", "castillo"),
  c1: zones("pueblo", "bosque", "playa", "montana", "puerto", "ciudad", "torre", "castillo"),
};

/** Las paradas de cada zona, en orden y mezclando tipos. Una actividad nueva se añade a su nivel. */
export const PATHS: Record<SceneLevel, string[][]> = {
  inicial: [
    ["pri-presentarse", "parejas-inicial", "where-is-toby", "pri-familia", "listening-new-cat", "pri-numeros"],
    ["pri-casa", "cancion-twinkle", "pri-descripciones", "broma-animales", "pri-juguetes", "writing-favourite-animal"],
    ["snack-time", "pri-rutinas", "listening-lunch-time", "pri-acciones", "ordena-inicial", "the-lost-kite"],
    ["pri-la-hora", "broma-letras", "listening-at-the-farm", "pri-naturaleza", "cancion-row", "broma-risas"],
    // Desde D-059
    ["pri-colegio", "ice-cream-please", "pri-comida", "listening-school-bag", "pri-musica", "broma-colegio"],
    ["pri-animales", "muddy-boots", "pri-cuerpo", "listening-rainy-day", "pri-tiempo", "the-music-class"],
    ["pri-compras", "wheres-the-library", "listening-toy-shop", "pri-ropa", "broma-tiempo", "listening-school-concert"],
    ["pri-transporte", "the-little-boat", "pri-playa", "listening-school-trip", "at-the-beach", "writing-best-friend"],
    [
      "pri-emociones",
      "so-many-stairs",
      "listening-beach-day",
      "pri-fiestas",
      "writing-birthday-card",
      "writing-my-toy",
    ],
    ["pri-lugares", "lets-play", "pri-profesiones", "pri-tiempo-libre", "listening-family-jobs", "writing-my-monster"],
  ],
  a1_a2: [
    ["sec-presente", "hot-chocolate", "parejas-a1-a2", "sec-cantidades", "broma-comida", "listening-saturday-plans"],
    ["sec-futuro", "writing-invitation", "the-wrong-bag", "sec-naturaleza", "cancion-my-bonnie", "ordena-a1-a2"],
    ["sec-pasado", "checking-in", "listening-birthday-present", "sec-comparativos", "broma-cada-dia", "sec-opiniones"],
    [
      "sec-obligacion",
      "on-the-way-to-the-museum",
      "listening-science-museum",
      "sec-instituto",
      "sec-salud",
      "cancion-jingle-bells",
    ],
    // Desde D-059
    [
      "sec-viajes",
      "the-missing-passport",
      "sec-experiencias",
      "listening-stuck-at-the-airport",
      "broma-insti",
      "writing-postcard",
    ],
    [
      "sec-tareas",
      "my-turn-to-cook",
      "listening-who-does-what",
      "broma-casa",
      "sec-sentimientos",
      "listening-pancake-recipe",
    ],
    ["sec-ciudad", "listening-old-town", "sec-compras", "too-small", "sec-restaurante", "the-new-neighbour"],
    [
      "sec-deportes",
      "the-big-match",
      "sec-planes",
      "listening-sports-centre",
      "broma-deporte",
      "listening-cinema-plans",
    ],
    ["sec-profesiones", "a-table-for-two", "sec-personas", "sec-preguntas", "the-group-project", "writing-dream-job"],
    ["sec-consejos", "at-the-hotel", "sec-tecnologia", "on-the-phone", "sec-cocina", "writing-great-day"],
  ],
  b1: [
    ["b1-present-perfect", "the-first-day", "parejas-b1", "listening-school-garden", "b1-elegir-palabra", "b1-compras"],
    ["b1-futuro-condicionales", "the-last-train", "broma-trabajo", "b1-avisos-mensajes", "b1-ocio", "cancion-johnny"],
    ["b1-modales", "listening-camping-trip", "writing-email-to-sam", "a-busy-monday", "ordena-b1", "sold-out"],
    [
      "b1-verbos",
      "the-perfect-cv",
      "broma-misterios",
      "b1-completar-huecos",
      "b1-phrasal-verbs",
      "cancion-grandfathers-clock",
    ],
    // Desde D-059
    [
      "b1-viajes",
      "listening-lost-property",
      "b1-trabajo-estudios",
      "the-summer-job",
      "listening-table-booking",
      "writing-story-wrong-train",
    ],
    ["b1-salud", "the-sprained-ankle", "broma-salud", "b1-medio-ambiente", "the-beach-clean-up", "b1-comer"],
    [
      "b1-tecnologia",
      "the-broken-screen",
      "broma-tecnologia",
      "b1-relaciones",
      "listening-animal-shelter",
      "b1-emociones",
    ],
    [
      "b1-estilo-indirecto",
      "the-misunderstanding",
      "b1-vivienda",
      "b1-comparar-cuantificar",
      "the-flat-meeting",
      "listening-weekend-plans",
    ],
    [
      "b1-conectores",
      "listening-exam-tips",
      "broma-hogar",
      "b1-preguntas-cortas",
      "listening-new-flat",
      "writing-article-free-time",
    ],
    [
      "b1-pasiva-relativos",
      "tell-me-about-yourself",
      "listening-wrong-suitcase",
      "the-surprise-party",
      "writing-message-in-a-bottle",
      "writing-review-restaurant",
    ],
  ],
  b2: [
    [
      "b2-tiempos-deducciones",
      "the-wrong-room",
      "parejas-b2",
      "b2-elegir-palabra",
      "listening-without-a-map",
      "b2-idioms",
    ],
    ["b2-phrasal-verbs", "broma-literal", "writing-review", "the-famous-cake", "b2-completar-huecos", "b2-arte"],
    [
      "b2-condicionales-deseos",
      "cancion-home-on-the-range",
      "listening-town-without-lights",
      "ordena-b2",
      "b2-formar-palabras",
      "b2-falsos-amigos",
    ],
    [
      "b2-estilo-indirecto-pasivas",
      "the-big-presentation",
      "broma-dobles",
      "before-you-press-send",
      "cancion-auld-lang-syne",
      "b2-enfasis",
    ],
    // Desde D-059
    [
      "b2-trabajo-dinero",
      "the-pay-rise",
      "broma-oficina",
      "b2-viajes-cultura",
      "listening-tourism-debate",
      "b2-sociedad",
    ],
    [
      "b2-medios-noticias",
      "the-viral-video",
      "listening-check-before-you-share",
      "b2-ciencia-tecnologia",
      "broma-ciencia",
      "the-book-club",
    ],
    [
      "b2-bienestar",
      "too-much-work",
      "listening-sleep-science",
      "b2-medio-ambiente",
      "writing-report-young-people",
      "b2-deporte",
    ],
    [
      "b2-modales-pasado",
      "the-missing-cake",
      "b2-colocaciones",
      "the-final-whistle",
      "listening-boiler-message",
      "broma-agallas",
    ],
    [
      "b2-causativa-relativos",
      "the-leaking-roof",
      "b2-educacion",
      "b2-conectores-formales",
      "listening-city-volunteers",
      "writing-complaint-email",
    ],
    [
      "b2-transformar-frases",
      "the-job-interview",
      "listening-audiobooks",
      "listening-museum-tour",
      "writing-sunday-shops",
      "writing-phones-at-school",
    ],
  ],
  // D-068: el primer mapa de C1, con cinco zonas.
  c1: [
    ["c1-colocaciones", "the-board-meeting", "parejas-c1", "c1-huecos", "listening-c1-voicemail-landlord"],
    ["c1-registro", "broma-ironia", "writing-c1-proposal-library", "the-tasting-menu", "c1-phrasal-verbs"],
    ["c1-formar-palabras", "listening-c1-podcast-cities", "ordena-c1", "clearing-the-air"],
    ["c1-inversion", "broma-palabras", "listening-c1-lost-languages", "c1-transformar"],
    ["c2-ironia", "the-dinner-party", "broma-sutil", "c2-colocaciones"],
    ["c2-dobles-sentidos", "listening-c2-literary-podcast", "c2-modismos", "the-book-launch"],
    ["c2-transformar", "broma-ingenio", "listening-c2-satirical-news", "c2-matices"],
    ["the-debate-club", "c1-matices", "listening-c1-sleep-science", "writing-c1-essay-tourism"],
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

/**
 * Paradas de una zona que hay que superar para abrir la siguiente (D-059): casi
 * todas, con la misma regla: 3 de 4, 4 de 5, 4 de 6. Así una sola parada, como
 * un Writing que un menor sin permiso no puede hacer, no cierra el camino. El
 * castillo se conquista igual.
 */
export const zoneGoal = (stops: number) => Math.round(stops * 0.7);
