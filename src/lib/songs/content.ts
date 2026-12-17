import type { SceneLevel } from "@/lib/scenes/content";

/**
 * Canciones (D-044): tradicionales, sin derechos de autor. La melodía se crea
 * en el navegador, sin grabaciones. El slug se guarda: no se cambia.
 */

/** [nota MIDI, tiempos que dura]. */
export type Note = [pitch: number, beats: number];

export type SongLine = {
  en: string;
  es: string;
  /** Cuántas notas lleva cada palabra de `en`. */
  sing: number[];
  notes: Note[];
};

/** Un hueco de «Escucha y completa». La palabra aparece una sola vez en el verso. */
export type Gap = { line: number; word: string; wrong: [string, string]; es: string };

export type Song = {
  slug: string;
  title: string;
  titleEs: string;
  level: SceneLevel;
  /** De dónde sale, para la página y para comprobar que se puede usar. */
  origin: string;
  /** Tiempos por minuto. */
  bpm: number;
  lines: SongLine[];
  words: { en: string; es: string; note: string }[];
  gaps: Gap[];
  /** Los versos que se ordenan, por su posición. Puede haber dos iguales. */
  order: number[];
};

const C = 60, D = 62, E = 64, F = 65, FS = 66, G = 67, A = 69, BB = 70, B = 71, LOW_B = 59;
const C5 = 72, CS5 = 73, D5 = 74, EB5 = 75, E5 = 76, F5 = 77, FS5 = 78;

const TWINKLE: Note[] = [[C, 1], [C, 1], [G, 1], [G, 1], [A, 1], [A, 1], [G, 2]];
const WONDER: Note[] = [[F, 1], [F, 1], [E, 1], [E, 1], [D, 1], [D, 1], [C, 2]];
const ABOVE: Note[] = [[G, 1], [G, 1], [F, 1], [F, 1], [E, 1], [E, 1], [D, 2]];

const OCEAN: Note[] = [[D, 1], [B, 1], [A, 1], [G, 1], [A, 1], [G, 1], [E, 1], [D, 1], [LOW_B, 4]];
const BRING: Note[] = [[D, 3], [G, 3], [E, 3], [A, 3]];

const JINGLE: Note[] = [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2]];
const ALL_THE_WAY: Note[] = [[E, 1], [G, 1], [C, 1.5], [D, 0.5], [E, 4]];
const WHAT_FUN: Note[] = [[F, 1], [F, 1], [F, 1.5], [F, 0.5], [F, 1], [E, 1], [E, 1]];

const SELDOM: Note[] = [[C, 1], [C, 1], [F, 1], [G, 1], [A, 2], [F, 0.5], [E, 0.5], [D, 1], [BB, 1], [BB, 1], [BB, 2]];
const CLOUDY: Note[] = [[BB, 0.5], [BB, 0.5], [A, 1.5], [G, 0.5], [F, 1], [E, 1], [F, 1], [G, 1], [F, 6]];

const ACQUAINTANCE: Note[] = [[F, 1.5], [F, 0.5], [F, 1], [A, 1], [G, 1.5], [F, 0.5], [G, 1]];
const OLD_DAYS: Note[] = [[A, 1], [F, 1.5], [D, 0.5], [D, 1], [C, 1], [F, 3]];

export const SONGS: Song[] = [
  {
    slug: "cancion-twinkle",
    title: "Twinkle, Twinkle, Little Star",
    titleEs: "Brilla, brilla, estrellita",
    level: "inicial",
    origin: "Letra de Jane Taylor (1806) y melodía francesa del siglo XVIII.",
    bpm: 100,
    lines: [
      { en: "Twinkle, twinkle, little star,", es: "Brilla, brilla, estrellita,", sing: [2, 2, 2, 1], notes: TWINKLE },
      { en: "How I wonder what you are!", es: "¡cuánto me pregunto qué eres!", sing: [1, 1, 2, 1, 1, 1], notes: WONDER },
      { en: "Up above the world so high,", es: "Allá arriba, tan alto sobre el mundo,", sing: [1, 2, 1, 1, 1, 1], notes: ABOVE },
      { en: "Like a diamond in the sky.", es: "como un diamante en el cielo.", sing: [1, 1, 2, 1, 1, 1], notes: ABOVE },
      { en: "Twinkle, twinkle, little star,", es: "Brilla, brilla, estrellita,", sing: [2, 2, 2, 1], notes: TWINKLE },
      { en: "How I wonder what you are!", es: "¡cuánto me pregunto qué eres!", sing: [1, 1, 2, 1, 1, 1], notes: WONDER },
    ],
    words: [
      { en: "twinkle", es: "brillar con destellos", note: "Se dice de las estrellas y de las luces pequeñas que parpadean." },
      { en: "I wonder", es: "me pregunto", note: "Para algo que te gustaría saber: I wonder what time it is (me pregunto qué hora es)." },
      { en: "up above", es: "allá arriba", note: "Por encima de nosotros. Lo contrario es down below (allá abajo)." },
      { en: "like a diamond", es: "como un diamante", note: "Aquí «like» no es «gustar»: sirve para comparar." },
    ],
    gaps: [
      { line: 0, word: "star", wrong: ["start", "stair"], es: "estrella" },
      { line: 1, word: "wonder", wrong: ["water", "window"], es: "me pregunto" },
      { line: 2, word: "world", wrong: ["word", "wall"], es: "mundo" },
      { line: 3, word: "diamond", wrong: ["dinner", "garden"], es: "diamante" },
      { line: 3, word: "sky", wrong: ["ski", "sea"], es: "cielo" },
    ],
    order: [0, 1, 2, 3],
  },
  {
    slug: "cancion-row",
    title: "Row, Row, Row Your Boat",
    titleEs: "Rema, rema, rema en tu barca",
    level: "inicial",
    origin: "Canción infantil estadounidense del siglo XIX.",
    bpm: 220,
    lines: [
      { en: "Row, row, row your boat,", es: "Rema, rema, rema en tu barca,", sing: [1, 1, 1, 1, 1], notes: [[C, 3], [C, 3], [C, 2], [D, 1], [E, 3]] },
      { en: "Gently down the stream.", es: "suavemente, río abajo.", sing: [2, 1, 1, 1], notes: [[E, 2], [D, 1], [E, 2], [F, 1], [G, 6]] },
      {
        en: "Merrily, merrily, merrily, merrily,",
        es: "Alegremente, alegremente, alegremente, alegremente,",
        sing: [3, 3, 3, 3],
        notes: [C5, C5, C5, G, G, G, E, E, E, C, C, C].map((pitch) => [pitch, 1]),
      },
      { en: "Life is but a dream.", es: "la vida es solo un sueño.", sing: [1, 1, 1, 1, 1], notes: [[G, 2], [F, 1], [E, 2], [D, 1], [C, 6]] },
    ],
    words: [
      { en: "row", es: "remar", note: "Mover la barca con los remos. Row también es «fila»." },
      { en: "gently", es: "suavemente", note: "Sin prisa y sin fuerza. Muchas palabras que dicen cómo se hace algo acaban en «-ly»." },
      { en: "stream", es: "arroyo, río pequeño", note: "«Down the stream» es en la dirección del agua: río abajo." },
      { en: "but", es: "solo, nada más", note: "Casi siempre «but» es «pero». Aquí es una forma antigua de decir «only»." },
    ],
    gaps: [
      { line: 0, word: "boat", wrong: ["bought", "book"], es: "barca" },
      { line: 1, word: "down", wrong: ["town", "dawn"], es: "abajo" },
      { line: 1, word: "stream", wrong: ["street", "steam"], es: "arroyo" },
      { line: 3, word: "but", wrong: ["bad", "bus"], es: "solo, nada más" },
      { line: 3, word: "dream", wrong: ["drum", "drink"], es: "sueño" },
    ],
    order: [0, 1, 2, 3],
  },
  {
    slug: "cancion-my-bonnie",
    title: "My Bonnie Lies over the Ocean",
    titleEs: "Mi Bonnie está al otro lado del océano",
    level: "a1_a2",
    origin: "Canción tradicional que suele considerarse escocesa, publicada ya en 1881.",
    bpm: 150,
    lines: [
      { en: "My Bonnie lies over the ocean,", es: "Mi Bonnie está al otro lado del océano,", sing: [1, 2, 1, 2, 1, 2], notes: OCEAN },
      {
        en: "My Bonnie lies over the sea,",
        es: "mi Bonnie está al otro lado del mar,",
        sing: [1, 2, 1, 2, 1, 1],
        notes: [[D, 1], [B, 1], [A, 1], [G, 1], [G, 1], [FS, 1], [G, 1], [A, 5]],
      },
      { en: "My Bonnie lies over the ocean,", es: "Mi Bonnie está al otro lado del océano,", sing: [1, 2, 1, 2, 1, 2], notes: OCEAN },
      {
        en: "Oh, bring back my Bonnie to me.",
        es: "oh, traedme de vuelta a mi Bonnie.",
        sing: [1, 1, 1, 1, 2, 1, 1],
        notes: [[D, 1], [E, 1], [A, 1], [G, 1], [FS, 1], [E, 1], [FS, 1], [G, 6]],
      },
      { en: "Bring back, bring back,", es: "Traed, traed de vuelta,", sing: [1, 1, 1, 1], notes: BRING },
      {
        en: "Bring back my Bonnie to me, to me.",
        es: "traedme de vuelta a mi Bonnie, a mí.",
        sing: [1, 1, 1, 2, 1, 1, 1, 1],
        notes: [[FS, 1], [FS, 1], [FS, 1], [FS, 1], [E, 1], [FS, 1], [G, 2], [A, 1], [B, 3]],
      },
      { en: "Bring back, bring back,", es: "Traed, traed de vuelta,", sing: [1, 1, 1, 1], notes: BRING },
      {
        en: "Bring back my Bonnie to me.",
        es: "traedme de vuelta a mi Bonnie.",
        sing: [1, 1, 1, 2, 1, 1],
        notes: [[FS, 1], [FS, 1], [FS, 1], [FS, 1], [E, 1], [FS, 1], [G, 6]],
      },
    ],
    words: [
      { en: "bonnie", es: "bonito o bonita", note: "Es una palabra de Escocia. En la canción se usa como nombre de la persona querida." },
      { en: "lies over the ocean", es: "está al otro lado del océano", note: "«Lie» también es «estar situado»: The village lies near the sea (el pueblo está cerca del mar)." },
      { en: "bring back", es: "traer de vuelta", note: "Can you bring back my book? (¿me devuelves el libro?)." },
      { en: "sea / ocean", es: "mar / océano", note: "«Sea» se pronuncia igual que «see» (ver)." },
    ],
    gaps: [
      { line: 0, word: "ocean", wrong: ["onion", "open"], es: "océano" },
      { line: 1, word: "sea", wrong: ["she", "say"], es: "mar" },
      { line: 3, word: "bring", wrong: ["bread", "spring"], es: "traer" },
      { line: 3, word: "back", wrong: ["black", "bag"], es: "de vuelta" },
      { line: 7, word: "me", wrong: ["my", "tree"], es: "mí" },
    ],
    order: [0, 1, 2, 3],
  },
  {
    slug: "cancion-jingle-bells",
    title: "Jingle Bells",
    titleEs: "Sonad, cascabeles",
    level: "a1_a2",
    origin: "Estribillo de la canción de James Pierpont (1857).",
    bpm: 170,
    lines: [
      { en: "Jingle bells, jingle bells,", es: "Sonad, cascabeles, sonad, cascabeles,", sing: [2, 1, 2, 1], notes: JINGLE },
      { en: "Jingle all the way!", es: "¡sonad todo el camino!", sing: [2, 1, 1, 1], notes: ALL_THE_WAY },
      { en: "Oh, what fun it is to ride", es: "Oh, qué divertido es ir", sing: [1, 1, 1, 1, 1, 1, 1], notes: WHAT_FUN },
      {
        en: "In a one-horse open sleigh!",
        es: "¡en un trineo abierto de un caballo!",
        sing: [1, 1, 2, 2, 1],
        notes: [[E, 0.5], [E, 0.5], [E, 1], [D, 1], [D, 1], [E, 1], [D, 4]],
      },
      { en: "Jingle bells, jingle bells,", es: "Sonad, cascabeles, sonad, cascabeles,", sing: [2, 1, 2, 1], notes: JINGLE },
      { en: "Jingle all the way!", es: "¡sonad todo el camino!", sing: [2, 1, 1, 1], notes: ALL_THE_WAY },
      { en: "Oh, what fun it is to ride", es: "Oh, qué divertido es ir", sing: [1, 1, 1, 1, 1, 1, 1], notes: WHAT_FUN },
      {
        en: "In a one-horse open sleigh!",
        es: "¡en un trineo abierto de un caballo!",
        sing: [1, 1, 2, 2, 1],
        notes: [[E, 0.5], [E, 0.5], [G, 1], [G, 1], [F, 1], [D, 1], [C, 4]],
      },
    ],
    words: [
      { en: "jingle", es: "sonar como un cascabel", note: "También se dice de las llaves o las monedas cuando chocan." },
      { en: "all the way", es: "todo el camino", note: "We walked all the way home (fuimos andando hasta casa)." },
      { en: "what fun!", es: "¡qué divertido!", note: "«Fun» no lleva «a»: What fun! En cambio, What a day! (¡qué día!)." },
      { en: "sleigh", es: "trineo tirado por animales", note: "Se pronuncia «sléi». Uno pequeño, para jugar en la nieve, suele ser «sledge» o «sled»." },
    ],
    gaps: [
      { line: 1, word: "way", wrong: ["wall", "week"], es: "camino" },
      { line: 2, word: "fun", wrong: ["phone", "sun"], es: "diversión" },
      { line: 2, word: "ride", wrong: ["right", "read"], es: "ir montado" },
      { line: 3, word: "open", wrong: ["often", "orange"], es: "abierto" },
      { line: 3, word: "sleigh", wrong: ["sleep", "slow"], es: "trineo" },
    ],
    order: [0, 1, 2, 3],
  },
  {
    slug: "cancion-johnny",
    title: "When Johnny Comes Marching Home",
    titleEs: "Cuando Johnny vuelva a casa",
    level: "b1",
    origin: "Canción de Patrick Gilmore (1863), de cuando las familias esperaban el final de la guerra de Secesión.",
    bpm: 260,
    lines: [
      {
        en: "When Johnny comes marching home again,",
        es: "Cuando Johnny vuelva marchando a casa,",
        sing: [1, 2, 1, 2, 1, 2],
        notes: [[FS, 1], [FS, 1], [B, 1], [B, 1], [B, 2], [CS5, 1], [D5, 2], [CS5, 1], [D5, 2]],
      },
      { en: "Hurrah, hurrah!", es: "¡hurra, hurra!", sing: [2, 2], notes: [[B, 1], [A, 5], [FS, 1], [A, 5]] },
      {
        en: "We'll give him a hearty welcome then,",
        es: "entonces le daremos una calurosa bienvenida,",
        sing: [1, 1, 1, 1, 2, 2, 1],
        notes: [[B, 1], [FS, 1], [B, 1], [B, 1], [B, 2], [CS5, 1], [D5, 2], [CS5, 1], [D5, 2]],
      },
      { en: "Hurrah, hurrah!", es: "¡hurra, hurra!", sing: [2, 2], notes: [[E5, 1], [FS5, 5], [D5, 1], [FS5, 5]] },
      {
        en: "The men will cheer, the boys will shout,",
        es: "Los hombres aclamarán, los chicos gritarán,",
        sing: [1, 1, 1, 2, 1, 1, 1, 1],
        notes: [[D5, 1], [FS5, 2], [FS5, 1], [FS5, 1], [E5, 1], [D5, 1], [E5, 2], [E5, 1], [E5, 2]],
      },
      {
        en: "The ladies, they will all turn out,",
        es: "todas las mujeres saldrán a recibirlo,",
        sing: [1, 2, 2, 1, 1, 1, 1],
        notes: [[CS5, 1], [D5, 2], [D5, 1], [D5, 1], [CS5, 1], [B, 1], [CS5, 2], [CS5, 1], [CS5, 1]],
      },
      {
        en: "And we'll all feel gay",
        es: "y todos estaremos alegres",
        sing: [1, 1, 1, 1, 2],
        notes: [[D5, 1], [E5, 1], [FS5, 3], [E5, 3], [D5, 3], [CS5, 2]],
      },
      {
        en: "When Johnny comes marching home.",
        es: "cuando Johnny vuelva marchando a casa.",
        sing: [1, 2, 1, 2, 1],
        notes: [[FS, 1], [FS, 1], [B, 1], [B, 1], [B, 2], [A, 1], [B, 6]],
      },
    ],
    words: [
      { en: "when he comes, we'll…", es: "cuando venga, haremos…", note: "Aunque se habla del futuro, detrás de «when» va el presente: when he comes, no «when he will come»." },
      { en: "a hearty welcome", es: "una calurosa bienvenida", note: "«Hearty» viene de «heart» (corazón): con mucho cariño y energía." },
      { en: "turn out", es: "salir, acudir", note: "Mucha gente va a un acto: Hundreds of people turned out to see them (cientos de personas acudieron a verlos)." },
      { en: "gay", es: "aquí, alegre", note: "Es el sentido antiguo, de 1863. Hoy «gay» significa «homosexual»; para decir «alegre», usa «happy» o «cheerful»." },
    ],
    gaps: [
      { line: 0, word: "home", wrong: ["hope", "him"], es: "a casa" },
      { line: 2, word: "welcome", wrong: ["weekend", "well"], es: "bienvenida" },
      { line: 4, word: "cheer", wrong: ["chair", "share"], es: "aclamar, dar vítores" },
      { line: 4, word: "shout", wrong: ["short", "shut"], es: "gritar" },
      { line: 5, word: "ladies", wrong: ["leaders", "letters"], es: "señoras" },
    ],
    order: [0, 2, 4, 5, 7],
  },
  {
    slug: "cancion-grandfathers-clock",
    title: "My Grandfather's Clock",
    titleEs: "El reloj de mi abuelo",
    level: "b1",
    origin: "Canción de Henry Clay Work (1876). Por ella, los relojes altos de pie se llaman en inglés «grandfather clocks».",
    bpm: 104,
    lines: [
      {
        en: "My grandfather's clock was too large for the shelf,",
        es: "El reloj de mi abuelo era demasiado grande para el estante,",
        sing: [1, 3, 1, 1, 1, 1, 1, 1, 1],
        notes: [[F, 1], [BB, 1], [A, 0.5], [BB, 0.5], [C5, 1], [BB, 0.5], [C5, 0.5], [D5, 1], [EB5, 0.75], [D5, 0.25], [G, 1]],
      },
      {
        en: "So it stood ninety years on the floor;",
        es: "así que estuvo noventa años en el suelo;",
        sing: [1, 1, 1, 2, 1, 1, 1, 1],
        notes: [[C5, 0.5], [C5, 0.5], [BB, 1], [BB, 0.5], [BB, 0.5], [A, 1], [A, 0.5], [A, 0.5], [BB, 3]],
      },
      {
        en: "It was taller by half than the old man himself,",
        es: "era la mitad más alto que el propio anciano,",
        sing: [1, 1, 2, 1, 1, 1, 1, 1, 1, 2],
        notes: [[F, 0.5], [F, 0.5], [BB, 1], [A, 0.5], [BB, 0.5], [C5, 1], [BB, 0.5], [C5, 0.5], [D5, 1], [EB5, 0.75], [D5, 0.25], [G, 1]],
      },
      {
        en: "Though it weighed not a pennyweight more.",
        es: "aunque no pesaba ni un gramo más.",
        sing: [1, 1, 1, 1, 1, 3, 1],
        notes: [[C5, 0.5], [C5, 0.5], [BB, 1], [BB, 0.5], [BB, 0.5], [A, 1], [A, 0.5], [A, 0.5], [BB, 3]],
      },
      {
        en: "It was bought on the morn of the day that he was born,",
        es: "Lo compraron la mañana del día en que él nació,",
        sing: Array<number>(13).fill(1),
        notes: [[BB, 0.5], [D5, 0.5], [F5, 1], [D5, 0.75], [C5, 0.25], [BB, 1], [A, 0.5], [BB, 0.5], [C5, 0.5], [BB, 0.5], [A, 0.5], [G, 0.5], [F, 1]],
      },
      {
        en: "And was always his treasure and pride;",
        es: "y siempre fue su tesoro y su orgullo;",
        sing: [1, 1, 2, 1, 2, 1, 1],
        notes: [[BB, 0.5], [D5, 0.5], [F5, 1], [D5, 0.75], [C5, 0.25], [BB, 1], [A, 0.5], [BB, 0.5], [C5, 3]],
      },
      {
        en: "But it stopped short, never to go again,",
        es: "pero se paró en seco, para no volver a andar,",
        sing: [1, 1, 1, 1, 2, 1, 1, 2],
        notes: [[F, 0.5], [F, 0.5], [BB, 2], [C5, 2], [D5, 0.25], [D5, 0.25], [D5, 0.5], [EB5, 0.75], [D5, 0.25], [G, 1]],
      },
      {
        en: "When the old man died.",
        es: "cuando el anciano murió.",
        sing: [1, 1, 1, 1, 1],
        notes: [[C5, 0.5], [C5, 0.5], [BB, 2], [A, 2], [BB, 3]],
      },
    ],
    words: [
      { en: "too large for", es: "demasiado grande para", note: "«Too» + adjetivo + «for»: This coat is too small for me (este abrigo me queda pequeño)." },
      { en: "taller by half", es: "la mitad más alto", note: "«By» dice cuánta diferencia hay: She won by two points (ganó por dos puntos)." },
      { en: "though", es: "aunque", note: "Es más corto que «although» y significa lo mismo. No se pronuncia la «gh»." },
      { en: "stop short", es: "pararse en seco", note: "De repente, sin avisar: He stopped short when he saw us (se paró en seco al vernos)." },
    ],
    gaps: [
      { line: 0, word: "shelf", wrong: ["shell", "self"], es: "estante" },
      { line: 1, word: "floor", wrong: ["flower", "four"], es: "suelo" },
      { line: 2, word: "half", wrong: ["have", "hat"], es: "mitad" },
      { line: 3, word: "weighed", wrong: ["waited", "wanted"], es: "pesaba" },
      { line: 4, word: "born", wrong: ["bone", "burn"], es: "nacido" },
    ],
    order: [0, 1, 2, 3],
  },
  {
    slug: "cancion-home-on-the-range",
    title: "Home on the Range",
    titleEs: "Mi hogar en la pradera",
    level: "b2",
    origin: "Poema de Brewster Higley con música de Daniel Kelley, de la década de 1870. Es la canción oficial de Kansas.",
    bpm: 120,
    lines: [
      {
        en: "Oh, give me a home where the buffalo roam,",
        es: "Oh, dadme un hogar donde los bisontes anden libres,",
        sing: [1, 1, 1, 1, 1, 1, 1, 3, 1],
        notes: SELDOM,
      },
      {
        en: "Where the deer and the antelope play,",
        es: "donde jueguen los ciervos y los antílopes,",
        sing: [1, 1, 1, 1, 1, 3, 1],
        notes: [[A, 0.5], [BB, 0.5], [C5, 1.5], [F, 0.5], [F, 1], [F, 1], [E, 1], [F, 1], [G, 5]],
      },
      { en: "Where seldom is heard a discouraging word,", es: "donde rara vez se oiga una palabra de desánimo,", sing: [1, 2, 1, 1, 1, 4, 1], notes: SELDOM },
      { en: "And the skies are not cloudy all day.", es: "y los cielos no estén nublados en todo el día.", sing: [1, 1, 1, 1, 1, 2, 1, 1], notes: CLOUDY },
      { en: "Home, home on the range,", es: "Hogar, mi hogar en la pradera,", sing: [1, 1, 1, 1, 1], notes: [[C5, 3], [BB, 1], [A, 1.5], [G, 0.5], [A, 5]] },
      {
        en: "Where the deer and the antelope play,",
        es: "donde juegan los ciervos y los antílopes,",
        sing: [1, 1, 1, 1, 1, 3, 1],
        notes: [[C, 0.5], [C, 0.5], [F, 1.5], [F, 0.5], [F, 1], [F, 1], [E, 1], [F, 1], [G, 5]],
      },
      { en: "Where seldom is heard a discouraging word,", es: "donde rara vez se oye una palabra de desánimo,", sing: [1, 2, 1, 1, 1, 4, 1], notes: SELDOM },
      { en: "And the skies are not cloudy all day.", es: "y los cielos no están nublados en todo el día.", sing: [1, 1, 1, 1, 1, 2, 1, 1], notes: CLOUDY },
    ],
    words: [
      { en: "roam", es: "andar libremente, vagar", note: "Sin rumbo fijo. El «roaming» del móvil viene de aquí." },
      { en: "seldom is heard", es: "rara vez se oye", note: "Es un orden literario. Lo normal sería: A discouraging word is seldom heard." },
      { en: "discouraging", es: "que quita el ánimo", note: "De «courage» (valor). Lo contrario es «encouraging» (que anima)." },
      { en: "range", es: "aquí, pradera de pasto", note: "Terreno abierto para el ganado. Hoy es más común como «gama» o «intervalo»: a wide range of prices." },
    ],
    gaps: [
      { line: 0, word: "roam", wrong: ["room", "road"], es: "andan libres" },
      { line: 1, word: "deer", wrong: ["door", "dirt"], es: "ciervos" },
      { line: 2, word: "seldom", wrong: ["sudden", "something"], es: "rara vez" },
      { line: 2, word: "discouraging", wrong: ["disappearing", "disgusting"], es: "de desánimo" },
      { line: 3, word: "cloudy", wrong: ["crowded", "loudly"], es: "nublados" },
    ],
    order: [0, 1, 2, 3],
  },
  {
    slug: "cancion-auld-lang-syne",
    title: "Auld Lang Syne",
    titleEs: "Por los viejos tiempos",
    level: "b2",
    origin: "Poema de Robert Burns (1788) con una melodía escocesa antigua. Se canta en Nochevieja a medianoche.",
    bpm: 96,
    lines: [
      { en: "Should old acquaintance be forgot,", es: "¿Deben olvidarse los viejos amigos", sing: [1, 1, 3, 1, 2], notes: [[C, 1], ...ACQUAINTANCE] },
      { en: "And never brought to mind?", es: "y no recordarse nunca?", sing: [1, 2, 1, 1, 1], notes: [[A, 1], [F, 1.5], [F, 0.5], [A, 1], [C5, 1], [D5, 3]] },
      {
        en: "Should old acquaintance be forgot,",
        es: "¿Deben olvidarse los viejos amigos",
        sing: [1, 1, 3, 1, 2],
        notes: [[D5, 1], [C5, 1.5], [A, 0.5], [A, 1], [F, 1], [G, 1.5], [F, 0.5], [G, 1]],
      },
      { en: "And days of auld lang syne?", es: "y los días de los viejos tiempos?", sing: [1, 1, 1, 1, 1, 1], notes: OLD_DAYS },
      {
        en: "For auld lang syne, my dear,",
        es: "Por los viejos tiempos, amigo mío,",
        sing: [1, 2, 2, 1, 1, 1],
        notes: [[D5, 1], [C5, 1.5], [A, 0.5], [A, 1], [F, 1], [G, 1.5], [F, 0.5], [G, 1]],
      },
      { en: "For auld lang syne,", es: "por los viejos tiempos,", sing: [1, 2, 2, 1], notes: [[D5, 1], [C5, 1.5], [A, 0.5], [A, 1], [C5, 1], [D5, 3]] },
      {
        en: "We'll take a cup of kindness yet,",
        es: "brindaremos todavía por la amistad,",
        sing: [1, 1, 1, 1, 1, 2, 1],
        notes: [[D5, 1], [C5, 1.5], [A, 0.5], [A, 1], [F, 1], [G, 1.5], [F, 0.5], [G, 1]],
      },
      { en: "For auld lang syne.", es: "por los viejos tiempos.", sing: [1, 2, 2, 1], notes: OLD_DAYS },
    ],
    words: [
      { en: "auld lang syne", es: "los viejos tiempos", note: "Es escocés, no inglés: palabra por palabra, «old long since» (hace mucho tiempo)." },
      { en: "acquaintance", es: "conocido, amistad", note: "Hoy es alguien a quien conoces, pero sin ser íntimo: He's just an acquaintance (es solo un conocido)." },
      { en: "bring to mind", es: "recordar", note: "This song brings to mind my childhood (esta canción me recuerda a mi infancia)." },
      { en: "forgot", es: "aquí, olvidado", note: "Es una forma antigua del participio. Hoy se dice «be forgotten»." },
    ],
    gaps: [
      { line: 0, word: "acquaintance", wrong: ["acceptance", "appearance"], es: "conocidos, amistades" },
      { line: 1, word: "mind", wrong: ["mine", "mild"], es: "mente, memoria" },
      { line: 4, word: "dear", wrong: ["door", "dare"], es: "querido, querida" },
      { line: 6, word: "cup", wrong: ["cap", "cut"], es: "copa, taza" },
      { line: 6, word: "kindness", wrong: ["kitchen", "darkness"], es: "bondad, cariño" },
    ],
    order: [0, 1, 2, 3],
  },
];

export function findSong(slug: string) {
  return SONGS.find((song) => song.slug === slug) ?? null;
}

/** Los rombos de una partida: uno por hueco y otro por ordenar los versos. */
export const songTotal = (song: Pick<Song, "gaps">) => song.gaps.length + 1;

/** El verso partido por el hueco. */
export function splitGap(line: string, word: string): [string, string] {
  const [before, after] = line.split(new RegExp(`\\b${word}\\b`, "i"));
  return [before, after];
}

/** Dos versos iguales se pueden intercambiar: se compara el texto, no la posición. */
export function isSongOrder(song: Pick<Song, "lines" | "order">, placed: number[]) {
  return placed.length === song.order.length && placed.every((line, i) => song.lines[line].en === song.lines[song.order[i]].en);
}

/** Cada nota, con el verso y la palabra que se cantan y el tiempo en que empieza. */
export type TimedNote = { pitch: number; start: number; beats: number; line: number; word: number };
export function timeline(lines: Pick<SongLine, "notes" | "sing">[]): TimedNote[] {
  let start = 0;
  return lines.flatMap(({ notes, sing }, line) => {
    const words = sing.flatMap((count, word) => Array<number>(count).fill(word));
    return notes.map(([pitch, beats], i) => {
      const note = { pitch, start, beats, line, word: words[i] };
      start += beats;
      return note;
    });
  });
}
