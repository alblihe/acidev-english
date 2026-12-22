import type { SceneLevel } from "@/lib/scenes/content";

/**
 * Pronunciación (D-064): grupos de frases fijas, cada uno centrado en un sonido
 * que cuesta a quien habla español. Textos propios.
 */

/** Azure recomienda 30 s como mucho; una frase cabe de sobra en 15. */
export const MAX_SECONDS = 15;

/** Nota a partir de la cual una palabra o una frase está bien, y a partir de la cual «casi». */
export const GOOD_SCORE = 80;
export const CLOSE_SCORE = 60;

export type PronunciationPhrase = { en: string; es: string };

export type PronunciationSet = {
  slug: string;
  level: SceneLevel;
  title: string;
  /** Qué sonido se practica y cómo, en español. */
  tip: string;
  phrases: PronunciationPhrase[];
};

export const PRONUNCIATION_SETS: PronunciationSet[] = [
  // --- Inicial ---------------------------------------------------------------
  {
    slug: "la-h",
    level: "inicial",
    title: "La h que suena",
    tip: "En inglés la h suena: es un soplo suave, como cuando empañas un cristal. No es una jota fuerte.",
    phrases: [
      { en: "Hello, Harry!", es: "¡Hola, Harry!" },
      { en: "I have a hat.", es: "Tengo un sombrero." },
      { en: "Happy birthday!", es: "¡Feliz cumpleaños!" },
      { en: "How are you?", es: "¿Cómo estás?" },
      { en: "My house is here.", es: "Mi casa está aquí." },
    ],
  },
  {
    slug: "b-y-v",
    level: "inicial",
    title: "La b y la v",
    tip: "La v se dice con los dientes de arriba tocando el labio de abajo. La b, con los dos labios.",
    phrases: [
      { en: "I have a very big van.", es: "Tengo una furgoneta muy grande." },
      { en: "Vicky loves bananas.", es: "A Vicky le encantan los plátanos." },
      { en: "The vet is very nice.", es: "La veterinaria es muy simpática." },
      { en: "Seven blue boxes.", es: "Siete cajas azules." },
      { en: "Bob has a violin.", es: "Bob tiene un violín." },
    ],
  },
  {
    slug: "i-larga-y-corta",
    level: "inicial",
    title: "Una i larga y una i corta",
    tip: "«sheep» lleva una i larga, sonriendo. «ship» lleva una i corta y floja, casi una e.",
    phrases: [
      { en: "I can see a sheep.", es: "Veo una oveja." },
      { en: "This is my big ship.", es: "Este es mi barco grande." },
      { en: "Eat your peas, please.", es: "Cómete los guisantes, por favor." },
      { en: "Sit on the green seat.", es: "Siéntate en el asiento verde." },
      { en: "The fish is in the sea.", es: "El pez está en el mar." },
    ],
  },
  {
    slug: "s-al-empezar",
    level: "inicial",
    title: "Empezar con s",
    tip: "No digas «es» delante: «school», no «eschool». Empieza directamente con la s, como una serpiente.",
    phrases: [
      { en: "I like school.", es: "Me gusta el cole." },
      { en: "Stop the bus!", es: "¡Para el autobús!" },
      { en: "The star is small.", es: "La estrella es pequeña." },
      { en: "Spain is sunny.", es: "En España hace sol." },
      { en: "Sleep, little snake.", es: "Duerme, serpientita." },
    ],
  },

  // --- A1–A2 -----------------------------------------------------------------
  {
    slug: "la-th",
    level: "a1_a2",
    title: "La th",
    tip: "Saca un poco la lengua entre los dientes. En «thank» sopla sin voz; en «this» la garganta vibra.",
    phrases: [
      { en: "Thank you very much.", es: "Muchas gracias." },
      { en: "I think it's Thursday.", es: "Creo que es jueves." },
      { en: "This is my brother.", es: "Este es mi hermano." },
      { en: "There are three of them.", es: "Hay tres." },
      { en: "My mother and father.", es: "Mi madre y mi padre." },
    ],
  },
  {
    slug: "pasado-ed",
    level: "a1_a2",
    title: "El pasado en -ed",
    tip: "La -ed casi nunca es «ed»: suena t (walked), d (played) o «id» solo detrás de t o d (wanted).",
    phrases: [
      { en: "I walked to school.", es: "Fui andando al colegio." },
      { en: "She played football.", es: "Jugó al fútbol." },
      { en: "We wanted to win.", es: "Queríamos ganar." },
      { en: "He cooked dinner.", es: "Hizo la cena." },
      { en: "They visited the museum.", es: "Visitaron el museo." },
    ],
  },
  {
    slug: "j-y-y",
    level: "a1_a2",
    title: "La j y la y",
    tip: "La j inglesa suena como «ch» con voz: «just» es «dchast». La y de «yes» es suave, como la i de «hielo».",
    phrases: [
      { en: "Yes, I'd like a yoghurt.", es: "Sí, quiero un yogur." },
      { en: "John is my best friend.", es: "John es mi mejor amigo." },
      { en: "Are you joking?", es: "¿Estás de broma?" },
      { en: "The jeans are yellow.", es: "Los vaqueros son amarillos." },
      { en: "I usually eat jam.", es: "Suelo comer mermelada." },
    ],
  },
  {
    slug: "finales",
    level: "a1_a2",
    title: "Los finales de palabra",
    tip: "No te comas la última consonante: «cats», «works», «costs». Esa s final cambia el sentido.",
    phrases: [
      { en: "She likes cats and dogs.", es: "Le gustan los gatos y los perros." },
      { en: "He works in a bank.", es: "Trabaja en un banco." },
      { en: "It costs ten pounds.", es: "Cuesta diez libras." },
      { en: "The shops close at six.", es: "Las tiendas cierran a las seis." },
      { en: "My friend's books.", es: "Los libros de mi amiga." },
    ],
  },

  // --- B1 --------------------------------------------------------------------
  {
    slug: "vocales-largas",
    level: "b1",
    title: "Vocales cortas y largas",
    tip: "«live» y «leave», «full» y «fool» solo cambian en la vocal. Alarga las largas y relaja las cortas.",
    phrases: [
      { en: "I live near the park, but I'll leave soon.", es: "Vivo cerca del parque, pero me iré pronto." },
      { en: "Look at the moon.", es: "Mira la luna." },
      { en: "Pull the door, don't push it.", es: "Tira de la puerta, no empujes." },
      { en: "Would you like some food?", es: "¿Quieres algo de comer?" },
      { en: "The pool is full.", es: "La piscina está llena." },
    ],
  },
  {
    slug: "schwa",
    level: "b1",
    title: "La vocal débil",
    tip: "Las sílabas sin acento se relajan en un sonido corto y neutro, como una «e» floja: «banana» es «b'NA-n'».",
    phrases: [
      { en: "I'd like a banana and a tomato.", es: "Quiero un plátano y un tomate." },
      { en: "What's the problem?", es: "¿Cuál es el problema?" },
      { en: "This sofa is comfortable.", es: "Este sofá es cómodo." },
      { en: "It's an interesting chocolate.", es: "Es un chocolate interesante." },
      { en: "The photographer took a photograph.", es: "El fotógrafo hizo una foto." },
    ],
  },
  {
    slug: "sh-y-ch",
    level: "b1",
    title: "La sh y la ch",
    tip: "«sh» es un sonido largo, como pedir silencio. «ch» es corto y explota, como en «chico».",
    phrases: [
      { en: "Which shop sells cheap shoes?", es: "¿Qué tienda vende zapatos baratos?" },
      { en: "The chef washes the dishes.", es: "El cocinero friega los platos." },
      { en: "Choose a shirt for the show.", es: "Elige una camisa para el espectáculo." },
      { en: "She watched a short film.", es: "Vio un corto." },
      { en: "Cherries and fresh fish.", es: "Cerezas y pescado fresco." },
    ],
  },
  {
    slug: "entonacion",
    level: "b1",
    title: "Preguntas con buena entonación",
    tip: "Las preguntas de sí o no suben al final. Las que empiezan por «where», «what»… suelen bajar.",
    phrases: [
      { en: "Can you help me?", es: "¿Me puedes ayudar?" },
      { en: "Where do you live?", es: "¿Dónde vives?" },
      { en: "You're coming, aren't you?", es: "Vienes, ¿verdad?" },
      { en: "Would you like tea or coffee?", es: "¿Quieres té o café?" },
      { en: "What time does it start?", es: "¿A qué hora empieza?" },
    ],
  },

  // --- B2 --------------------------------------------------------------------
  {
    slug: "palabras-unidas",
    level: "b2",
    title: "Palabras que se unen",
    tip: "Una consonante final se une a la vocal siguiente: «turn it off» suena «tur-ni-toff».",
    phrases: [
      { en: "Turn it off, please.", es: "Apágalo, por favor." },
      { en: "Pick it up and put it away.", es: "Cógelo y guárdalo." },
      { en: "What are you up to?", es: "¿Qué estás haciendo?" },
      { en: "Not at all.", es: "En absoluto." },
      { en: "Get out of here!", es: "¡Anda ya!" },
    ],
  },
  {
    slug: "palabras-dificiles",
    level: "b2",
    title: "Palabras difíciles",
    tip: "Algunas palabras se escriben con letras que no suenan: «clothes» tiene una sílaba y «Wednesday», dos.",
    phrases: [
      { en: "She was particularly worried.", es: "Estaba especialmente preocupada." },
      { en: "It's a temporary arrangement.", es: "Es un arreglo provisional." },
      { en: "I'll check it thoroughly on Wednesday.", es: "Lo revisaré a fondo el miércoles." },
      { en: "Put your clothes in the drawer.", es: "Guarda la ropa en el cajón." },
      { en: "The weather is rather awkward.", es: "El tiempo está bastante raro." },
    ],
  },
  {
    slug: "th-avanzada",
    level: "b2",
    title: "La th en frases rápidas",
    tip: "Mantén la lengua entre los dientes aunque vayas rápido. Distingue «thought» (sin voz) de «although» (con voz).",
    phrases: [
      { en: "Although they thought it through, it failed.", es: "Aunque lo pensaron bien, salió mal." },
      { en: "Neither of them breathed.", es: "Ninguno de los dos respiró." },
      { en: "It's the thirteenth of the month.", es: "Es el día trece del mes." },
      { en: "Nothing is further from the truth.", es: "Nada más lejos de la realidad." },
      { en: "They left without a thought.", es: "Se fueron sin pensarlo." },
    ],
  },
  {
    slug: "acento",
    level: "b2",
    title: "El acento que cambia el sentido",
    tip: "Muchos nombres llevan el acento delante (a REcord) y el verbo detrás (to reCORD).",
    phrases: [
      { en: "I want to record a new record.", es: "Quiero grabar un disco nuevo." },
      { en: "They will present the present.", es: "Van a entregar el regalo." },
      { en: "Prices will increase; it's a big increase.", es: "Los precios subirán: es una subida grande." },
      { en: "We object to that object.", es: "Nos oponemos a ese objeto." },
      { en: "Please don't desert me in the desert.", es: "Por favor, no me abandones en el desierto." },
    ],
  },
];

export function findPronunciationSet(slug: string) {
  return PRONUNCIATION_SETS.find((set) => set.slug === slug) ?? null;
}

export function pronunciationSetsFor(level: SceneLevel) {
  return PRONUNCIATION_SETS.filter((set) => set.level === level);
}

/** Identificador de una frase: «grupo:posición». Es lo único que manda el navegador. */
export function findPhrase(id: string) {
  const [slug, index] = id.split(":");
  const set = findPronunciationSet(slug ?? "");
  const phrase = set?.phrases[Number(index)];
  return set && phrase && /^\d+$/.test(index ?? "") ? { set, phrase } : null;
}
