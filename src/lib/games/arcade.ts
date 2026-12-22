import { SCENE_LEVELS, SCENES, type SceneLevel } from "@/lib/scenes/content";

/**
 * «Ordena la frase» y «Parejas» (D-043). Usan textos de las escenas, se juegan
 * en el navegador y solo se guarda el resultado. El slug se guarda: no se cambia.
 */

export type GameKind = "ordena" | "parejas";
export type Game = { slug: string; kind: GameKind; level: SceneLevel };

export const GAME_TITLES: Record<GameKind, string> = { ordena: "Ordena la frase", parejas: "Parejas" };
/** Frases o parejas de cada partida. */
export const GAME_SIZE: Record<GameKind, number> = { ordena: 5, parejas: 6 };

const LEVEL_ORDER = Object.keys(SCENE_LEVELS) as SceneLevel[];

export const GAMES: Game[] = (["ordena", "parejas"] as const).flatMap((kind) =>
  LEVEL_ORDER.map((level) => ({ slug: `${kind}-${level.replace("_", "-")}`, kind, level })),
);

export function findGame(slug: string) {
  return GAMES.find((game) => game.slug === slug) ?? null;
}

export function gameTopic({ kind, level }: Game) {
  return `${GAME_TITLES[kind]} (${SCENE_LEVELS[level]})`;
}

// ---------- Ordena la frase ----------

export type Sentence = {
  en: string;
  es: string;
  /** Otros órdenes que también son correctos. */
  also?: string[];
};

/** Frases de las escenas y de sus ejemplos, elegidas porque solo tienen un orden natural o pocos. */
export const SENTENCES: Record<SceneLevel, Sentence[]> = {
  inicial: [
    { en: "Where is Toby?", es: "¿Dónde está Toby?" },
    { en: "Where is my book?", es: "¿Dónde está mi libro?" },
    { en: "Where is my bag?", es: "¿Dónde está mi mochila?" },
    { en: "I don't know his name.", es: "No sé su nombre." },
    { en: "I like pizza.", es: "Me gusta la pizza." },
    { en: "Do you want a banana?", es: "¿Quieres un plátano?" },
    { en: "Let's play football!", es: "¡Vamos a jugar al fútbol!" },
    { en: "Let's play in the garden.", es: "Vamos a jugar en el jardín." },
    { en: "Let's go to the park.", es: "Vamos al parque." },
    { en: "That's a good idea.", es: "Es una buena idea." },
    { en: "Are you ready?", es: "¿Estás listo?" },
    { en: "Is dinner ready?", es: "¿Está lista la cena?" },
  ],
  a1_a2: [
    { en: "How do I get to the museum?", es: "¿Cómo se va al museo?" },
    { en: "She looks like her sister.", es: "Se parece a su hermana." },
    { en: "What time is dinner?", es: "¿A qué hora es la cena?" },
    { en: "What can I get you?", es: "¿Qué te pongo?" },
    { en: "How can I help you?", es: "¿En qué puedo ayudarle?" },
    { en: "Is the wifi included?", es: "¿Está incluido el wifi?" },
    { en: "I only have hand luggage.", es: "Solo llevo equipaje de mano.", also: ["I have only hand luggage."] },
    { en: "I have a reservation for two nights.", es: "Tengo una reserva para dos noches.", also: ["For two nights I have a reservation."] },
    { en: "Can I have a hot chocolate, please?", es: "¿Me pone un chocolate caliente, por favor?" },
    { en: "Can I speak to the manager?", es: "¿Puedo hablar con la persona encargada?" },
    { en: "I'll call you back in ten minutes.", es: "Te llamo en diez minutos.", also: ["In ten minutes I'll call you back."] },
    { en: "Are you sure this is the right bus?", es: "¿Estás segura de que este es el autobús correcto?" },
    { en: "We can check in online.", es: "Podemos hacer la facturación por internet." },
  ],
  b1: [
    { en: "He always looks on the bright side.", es: "Siempre ve el lado bueno." },
    { en: "How can I make it up to you?", es: "¿Cómo puedo compensártelo?" },
    { en: "This old car has a mind of its own.", es: "Este coche viejo va a su aire." },
    { en: "It's never too late to learn.", es: "Nunca es tarde para aprender." },
    { en: "I think the cat is up to something.", es: "Creo que el gato está tramando algo." },
    { en: "Can you give me a hand with these boxes?", es: "¿Me echas una mano con estas cajas?" },
    { en: "I have two years of work experience.", es: "Tengo dos años de experiencia laboral." },
    { en: "She's in charge of the kitchen.", es: "Está a cargo de la cocina." },
    { en: "One of my strengths is patience.", es: "Uno de mis puntos fuertes es la paciencia.", also: ["Patience is one of my strengths."] },
    { en: "I'm good at solving problems.", es: "Se me da bien resolver problemas." },
    { en: "I can start straight away.", es: "Puedo empezar de inmediato.", also: ["Straight away I can start."] },
    { en: "I'm looking for a part-time job.", es: "Busco un trabajo a media jornada." },
  ],
  b2: [
    { en: "She knows London like the back of her hand.", es: "Conoce Londres como la palma de su mano." },
    { en: "We're fixing the house one step at a time.", es: "Estamos arreglando la casa paso a paso.", also: ["One step at a time we're fixing the house."] },
    { en: "Teachers have to think on their feet.", es: "Los profesores tienen que saber improvisar." },
    { en: "I got carried away and bought six books.", es: "Me dejé llevar y compré seis libros." },
    { en: "We called it a day at six.", es: "Lo dejamos a las seis.", also: ["At six we called it a day."] },
    { en: "I'd like to talk about our results today.", es: "Hoy me gustaría hablar de nuestros resultados.", also: ["Today I'd like to talk about our results.", "I'd like to talk today about our results."] },
    { en: "I'll take questions at the end.", es: "Responderé a las preguntas al final.", also: ["At the end I'll take questions."] },
    { en: "The speaker didn't take any questions.", es: "La ponente no admitió preguntas." },
    { en: "I am writing to enquire about the job.", es: "Le escribo para pedir información sobre el puesto." },
    { en: "Please find attached my CV.", es: "Le adjunto mi currículum.", also: ["Please find my CV attached."] },
    { en: "I look forward to hearing from you soon.", es: "Espero tener noticias suyas pronto.", also: ["I look forward to soon hearing from you."] },
    { en: "How do you cope with the noise?", es: "¿Cómo llevas lo del ruido?" },
    { en: "He coped well with the bad news.", es: "Llevó bien la mala noticia.", also: ["He coped with the bad news well."] },
    { en: "Let's pretend this never happened.", es: "Hagamos como si esto no hubiera pasado." },
  ],
  c1: [
    { en: "To cut a long story short, we missed the train.", es: "Resumiendo, perdimos el tren.", also: ["We missed the train, to cut a long story short."] },
    { en: "Let's make sure we're on the same page.", es: "Asegurémonos de que estamos de acuerdo." },
    { en: "Nobody mentioned the elephant in the room.", es: "Nadie mencionó el tema que todos evitaban." },
    { en: "Olives are an acquired taste.", es: "Las aceitunas no gustan a la primera." },
    { en: "I take online reviews with a pinch of salt.", es: "Las reseñas de internet me las creo a medias." },
    { en: "We need to clear the air.", es: "Tenemos que aclarar las cosas." },
    { en: "Let's bury the hatchet and move on.", es: "Hagamos las paces y pasemos página." },
    { en: "Stop sitting on the fence.", es: "Deja de no mojarte." },
    { en: "Little did I know what was coming.", es: "Poco me imaginaba lo que se venía." },
    { en: "Never have I seen such a mess.", es: "Nunca he visto semejante desorden." },
    { en: "What I need is a long holiday.", es: "Lo que necesito son unas largas vacaciones." },
    { en: "It's high time we went home.", es: "Ya va siendo hora de que nos vayamos a casa." },
    { en: "I am writing to enquire about the course.", es: "Le escribo para informarme sobre el curso." },
    { en: "The concert was called off at the last minute.", es: "El concierto se canceló en el último momento.", also: ["At the last minute the concert was called off."] },
  ],
};

const KEEP_CAPITAL = /^(I|I'm|I'll|I'd|I've|Toby|London|CV)$/;

/** Las fichas: sin el punto final ni la mayúscula del principio, que darían pistas. */
export function tilesOf(sentence: string) {
  return sentence
    .replace(/[.?!]$/, "")
    .split(" ")
    .map((word, index) => (index === 0 && !KEEP_CAPITAL.test(word) ? word.toLowerCase() : word));
}

const normal = (sentence: string) => tilesOf(sentence).join(" ").toLowerCase();

export function isRightOrder(sentence: Sentence, words: string[]) {
  const said = words.join(" ").toLowerCase();
  return [sentence.en, ...(sentence.also ?? [])].some((option) => normal(option) === said);
}

/** Cuántas palabras del principio están ya en su sitio, en el orden que más se acerque. */
export function rightFromStart(sentence: Sentence, words: string[]) {
  return Math.max(
    ...[sentence.en, ...(sentence.also ?? [])].map((option) => {
      const target = normal(option).split(" ");
      const wrong = words.findIndex((word, index) => word.toLowerCase() !== target[index]);
      return wrong === -1 ? words.length : wrong;
    }),
  );
}

// ---------- Parejas ----------

export type Pair = { en: string; es: string };

export function pairsOf(level: SceneLevel): Pair[] {
  return SCENES.filter((scene) => scene.level === level).flatMap((scene) =>
    scene.expressions.map(({ text, meaning }) => ({ en: text, es: meaning })),
  );
}

// ---------- Azar ----------

export function shuffled<T>(list: T[]): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Una partida de «Ordena»: las frases y sus fichas mezcladas, nunca ya ordenadas. */
export type OrderRound = { sentence: Sentence; tiles: string[] }[];
export function newOrderRound(level: SceneLevel): OrderRound {
  return shuffled(SENTENCES[level])
    .slice(0, GAME_SIZE.ordena)
    .map((sentence) => {
      let tiles = shuffled(tilesOf(sentence.en));
      while (isRightOrder(sentence, tiles)) tiles = shuffled(tiles);
      return { sentence, tiles };
    });
}

/** Una partida de «Parejas»: `right` dice en qué orden salen los significados. */
export type PairRound = { pairs: Pair[]; right: number[] };
export function newPairRound(level: SceneLevel): PairRound {
  const pairs = shuffled(pairsOf(level)).slice(0, GAME_SIZE.parejas);
  return { pairs, right: shuffled(pairs.map((_, index) => index)) };
}
