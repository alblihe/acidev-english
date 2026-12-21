/**
 * Escenas de «Expresiones»: diálogos originales escritos para la app, sin
 * copiar ni imitar películas, series ni libros. Los personajes son avatares
 * (src/lib/avatars.ts) y se identifican por su número.
 */

import type { AgeBand } from "@/lib/accounts";
import type { NaturalVoiceId } from "@/lib/voice/voices";
import { PRACTICAL_SCENES } from "./practical";

/** Como en el perfil, pero con B2 y C1-C2 juntos. */
export type SceneLevel = "inicial" | "a1_a2" | "b1" | "b2";

export type Expression = {
  /** Tal y como aparece en el diálogo, para poder resaltarla. */
  text: string;
  meaning: string;
  /** En español: cuándo se usa. */
  use: string;
  examples: [[en: string, es: string], [en: string, es: string]];
};

export type Scene = {
  slug: string;
  level: SceneLevel;
  genre: string;
  title: string;
  titleEs: string;
  place: string;
  /** Números de los dos avatares. */
  cast: [number, number];
  /** Quién habla (0 o 1, según cast), la frase y su traducción. */
  lines: [speaker: 0 | 1, en: string, es: string][];
  expressions: Expression[];
};

/** Voz natural de cada avatar. Si no está aquí, la de Sonia. */
const VOICES: Record<number, NaturalVoiceId> = {
  2: "en-GB-MaisieNeural",
  3: "en-GB-RyanNeural",
  5: "en-GB-RyanNeural",
  9: "en-US-JennyNeural",
  10: "en-GB-RyanNeural",
  12: "en-GB-RyanNeural",
  14: "en-GB-MaisieNeural",
  16: "en-GB-RyanNeural",
  17: "en-GB-RyanNeural",
  19: "en-US-JennyNeural",
  22: "en-GB-RyanNeural",
  26: "en-GB-RyanNeural",
  28: "en-US-AnaNeural",
  29: "en-GB-RyanNeural",
  32: "en-US-AnaNeural",
  35: "en-GB-MaisieNeural",
  36: "en-GB-RyanNeural",
  37: "en-GB-RyanNeural",
  38: "en-GB-RyanNeural",
  40: "en-GB-RyanNeural",
  41: "en-GB-MaisieNeural",
  42: "en-GB-RyanNeural",
};

export function voiceOf(avatar: number): NaturalVoiceId {
  return VOICES[avatar] ?? "en-GB-SoniaNeural";
}

export const SCENE_LEVELS: Record<SceneLevel, string> = {
  inicial: "Muy sencilla",
  a1_a2: "A1–A2",
  b1: "B1",
  b2: "B2 o más",
};

export function findScene(slug: string) {
  return SCENES.find((scene) => scene.slug === slug) ?? null;
}

/** Las escenas que se enseñan primero, según el perfil. */
export function sceneLevelFor(ageBand: AgeBand | null, level: string | null): SceneLevel {
  if (level === "c1_c2") return "b2";
  if (level && level in SCENE_LEVELS) return level as SceneLevel;
  return ageBand === "6_9" ? "inicial" : "a1_a2";
}

/** Lo que se lee de una expresión: ella y sus dos ejemplos. */
export function expressionSpeech({ text, examples }: Expression) {
  const end = /[.?!]$/.test(text) ? "" : ".";
  return `${text}${end} ${examples.map(([en]) => en).join(" ")}`;
}

/** Tema para hablar de la escena con Lemon. No puede pasar de max caracteres. */
export function sceneTopic(scene: Scene, max: number) {
  let topic = `«${scene.title}» (${scene.titleEs})`;
  scene.expressions.forEach(({ text }, i) => {
    const longer = `${topic}${i === 0 ? " con" : ","} «${text}»`;
    if (longer.length <= max) topic = longer;
  });
  return topic;
}

export const SCENES: Scene[] = [
  // ---------- Muy sencillas ----------
  {
    slug: "where-is-toby",
    level: "inicial",
    genre: "Aventura",
    title: "Where is Toby?",
    titleEs: "¿Dónde está Toby?",
    place: "En el parque",
    cast: [2, 32],
    lines: [
      [0, "Where is Toby?", "¿Dónde está Toby?"],
      [1, "I don't know.", "No lo sé."],
      [0, "Look! Under the tree!", "¡Mira! ¡Debajo del árbol!"],
      [1, "Come here, Toby!", "¡Ven aquí, Toby!"],
      [0, "Good dog!", "¡Buen perro!"],
    ],
    expressions: [
      {
        text: "I don't know",
        meaning: "No lo sé",
        use: "Cuando te preguntan algo y no sabes la respuesta.",
        examples: [
          ["I don't know his name.", "No sé su nombre."],
          ["Where is my book? I don't know.", "¿Dónde está mi libro? No lo sé."],
        ],
      },
      {
        text: "Come here",
        meaning: "Ven aquí",
        use: "Para pedir a alguien que se acerque. Con «please» es más amable.",
        examples: [
          ["Come here, please.", "Ven aquí, por favor."],
          ["Come here and look!", "¡Ven aquí y mira!"],
        ],
      },
    ],
  },
  {
    slug: "snack-time",
    level: "inicial",
    genre: "Comedia",
    title: "Snack time",
    titleEs: "La hora de la merienda",
    place: "En la selva",
    cast: [36, 35],
    lines: [
      [0, "I'm hungry!", "¡Tengo hambre!"],
      [1, "Me too!", "¡Yo también!"],
      [0, "Do you want a banana?", "¿Quieres un plátano?"],
      [1, "Yes, please.", "Sí, por favor."],
      [0, "Here you are!", "¡Aquí tienes!"],
      [1, "Thank you, Louie!", "¡Gracias, Louie!"],
    ],
    expressions: [
      {
        text: "I'm hungry",
        meaning: "Tengo hambre",
        use: "En inglés no se «tiene» hambre: se «está» hambriento. Por eso se dice «I'm» y no «I have».",
        examples: [
          ["I'm hungry. Is dinner ready?", "Tengo hambre. ¿Está lista la cena?"],
          ["I'm thirsty too.", "También tengo sed."],
        ],
      },
      {
        text: "Me too",
        meaning: "Yo también",
        use: "Cuando a ti te pasa lo mismo que a la otra persona.",
        examples: [
          ["I like pizza. Me too!", "Me gusta la pizza. ¡A mí también!"],
          ["I'm tired. Me too.", "Estoy cansado. Yo también."],
        ],
      },
      {
        text: "Here you are",
        meaning: "Aquí tienes",
        use: "Al dar algo a alguien.",
        examples: [
          ["Here you are, your pencil.", "Aquí tienes, tu lápiz."],
          ["Some water, please. Here you are.", "Un poco de agua, por favor. Aquí tienes."],
        ],
      },
    ],
  },
  {
    slug: "lets-play",
    level: "inicial",
    genre: "Deportes",
    title: "Let's play!",
    titleEs: "¡Vamos a jugar!",
    place: "En el patio del colegio",
    cast: [14, 28],
    lines: [
      [0, "Let's play football!", "¡Vamos a jugar al fútbol!"],
      [1, "Good idea!", "¡Buena idea!"],
      [0, "Are you ready?", "¿Estás listo?"],
      [1, "Wait a minute! My shoe!", "¡Espera un momento! ¡Mi zapato!"],
      [0, "And now?", "¿Y ahora?"],
      [1, "Yes! Let's go!", "¡Sí! ¡Vamos!"],
    ],
    expressions: [
      {
        text: "Let's play",
        meaning: "Vamos a jugar",
        use: "«Let's» y una acción sirven para proponer hacer algo juntos.",
        examples: [
          ["Let's play in the garden.", "Vamos a jugar en el jardín."],
          ["Let's eat!", "¡Vamos a comer!"],
        ],
      },
      {
        text: "Good idea",
        meaning: "Buena idea",
        use: "Cuando te gusta lo que propone alguien.",
        examples: [
          ["Let's go to the park. Good idea!", "Vamos al parque. ¡Buena idea!"],
          ["That's a good idea.", "Es una buena idea."],
        ],
      },
      {
        text: "Wait a minute",
        meaning: "Espera un momento",
        use: "Para pedir un poco de tiempo. No hace falta que sea un minuto exacto.",
        examples: [
          ["Wait a minute, please.", "Espera un momento, por favor."],
          ["Wait a minute! Where is my bag?", "¡Espera un momento! ¿Dónde está mi mochila?"],
        ],
      },
    ],
  },

  // Ruta 2 del mapa (D-059)
  {
    slug: "ice-cream-please",
    level: "inicial",
    genre: "Comedia",
    title: "Ice cream, please!",
    titleEs: "¡Un helado, por favor!",
    place: "En el puerto",
    cast: [20, 10],
    lines: [
      [0, "Hello! Can I have an ice cream, please?", "¡Hola! ¿Me pone un helado, por favor?"],
      [1, "Of course. Which flavour?", "Claro. ¿De qué sabor?"],
      [0, "Chocolate, please. No, wait… strawberry!", "De chocolate, por favor. No, espere… ¡de fresa!"],
      [1, "Strawberry. Anything else?", "De fresa. ¿Algo más?"],
      [0, "No, thanks. That's all.", "No, gracias. Nada más."],
      [1, "Two euros, please. Enjoy it!", "Dos euros, por favor. ¡Que lo disfrutes!"],
    ],
    expressions: [
      {
        text: "Which flavour?",
        meaning: "¿De qué sabor?",
        use: "Para preguntar el sabor de un helado, un zumo o una tarta.",
        examples: [
          ["Which flavour do you like? Lemon!", "¿Qué sabor te gusta? ¡Limón!"],
          ["This yogurt is my favourite flavour.", "Este yogur es de mi sabor favorito."],
        ],
      },
      {
        text: "Anything else?",
        meaning: "¿Algo más?",
        use: "Lo dicen en las tiendas y en los bares cuando ya has pedido algo.",
        examples: [
          ["A bottle of water. Anything else?", "Una botella de agua. ¿Algo más?"],
          ["Anything else for you, sir?", "¿Algo más para usted, señor?"],
        ],
      },
      {
        text: "That's all",
        meaning: "Nada más / Eso es todo",
        use: "Para decir que ya no quieres nada más.",
        examples: [
          ["Two oranges. That's all, thank you.", "Dos naranjas. Nada más, gracias."],
          ["Is that all? Yes, that's all.", "¿Es todo? Sí, es todo."],
        ],
      },
    ],
  },
  {
    slug: "muddy-boots",
    level: "inicial",
    genre: "Comedia",
    title: "Muddy boots",
    titleEs: "Botas con barro",
    place: "En la granja",
    cast: [28, 3],
    lines: [
      [0, "Can I feed the goats?", "¿Puedo dar de comer a las cabras?"],
      [1, "Yes, you can. Be careful!", "Sí, puedes. ¡Ten cuidado!"],
      [0, "Oh no! My boots are full of mud!", "¡Oh, no! ¡Tengo las botas llenas de barro!"],
      [1, "It happens. This is a farm!", "Son cosas que pasan. ¡Esto es una granja!"],
      [0, "Look! The goat is eating my hat!", "¡Mira! ¡La cabra se está comiendo mi gorro!"],
      [1, "Ha, ha! She's hungry too.", "¡Ja, ja! Ella también tiene hambre."],
    ],
    expressions: [
      {
        text: "Be careful!",
        meaning: "¡Ten cuidado!",
        use: "Para avisar a alguien de que algo puede salir mal.",
        examples: [
          ["Be careful! The floor is wet.", "¡Cuidado! El suelo está mojado."],
          ["Be careful with the scissors.", "Ten cuidado con las tijeras."],
        ],
      },
      {
        text: "It happens",
        meaning: "Son cosas que pasan",
        use: "Para quitar importancia a un pequeño problema.",
        examples: [
          ["I broke a glass. Don't worry, it happens.", "He roto un vaso. Tranquilo, son cosas que pasan."],
          ["It happens to everyone.", "Le pasa a todo el mundo."],
        ],
      },
    ],
  },
  {
    slug: "wheres-the-library",
    level: "inicial",
    genre: "Aventura",
    title: "Where's the library?",
    titleEs: "¿Dónde está la biblioteca?",
    place: "En la ciudad",
    cast: [31, 22],
    lines: [
      [0, "Excuse me! Where's the library, please?", "¡Perdone! ¿Dónde está la biblioteca, por favor?"],
      [1, "Go straight on and turn left.", "Siga recto y gire a la izquierda."],
      [0, "Is it far?", "¿Está lejos?"],
      [1, "No, it isn't. It's next to the park.", "No. Está al lado del parque."],
      [0, "Thank you very much!", "¡Muchas gracias!"],
      [1, "You're welcome. Have a nice day!", "De nada. ¡Que tengas un buen día!"],
    ],
    expressions: [
      {
        text: "Excuse me",
        meaning: "Perdone / Disculpe",
        use: "Para llamar la atención de alguien antes de preguntarle algo.",
        examples: [
          ["Excuse me, what time is it?", "Perdone, ¿qué hora es?"],
          ["Excuse me, is this your phone?", "Disculpe, ¿es suyo este móvil?"],
        ],
      },
      {
        text: "turn left",
        meaning: "gira a la izquierda",
        use: "Para dar direcciones. A la derecha es «turn right».",
        examples: [
          ["Turn right at the bakery.", "Gira a la derecha en la panadería."],
          ["Turn left and you can see the school.", "Gira a la izquierda y verás el colegio."],
        ],
      },
      {
        text: "Have a nice day!",
        meaning: "¡Que tengas un buen día!",
        use: "Una despedida amable, muy normal en las tiendas.",
        examples: [
          ["Bye, Mrs Smith. Have a nice day!", "Adiós, señora Smith. ¡Que tenga un buen día!"],
          ["Thanks! You too!", "¡Gracias! ¡Igualmente!"],
        ],
      },
    ],
  },
  {
    slug: "the-little-boat",
    level: "inicial",
    genre: "Comedia",
    title: "The little boat",
    titleEs: "La barca",
    place: "En el lago",
    cast: [26, 6],
    lines: [
      [0, "Can you row?", "¿Sabes remar?"],
      [1, "Yes, I can. Get in!", "Sí. ¡Sube!"],
      [0, "Hey, we aren't moving.", "Oye, no nos movemos."],
      [1, "Oops! The rope is still on the tree!", "¡Uy! ¡La cuerda sigue atada al árbol!"],
      [0, "Ha, ha! OK, now we can go.", "¡Ja, ja! Vale, ahora sí podemos irnos."],
      [1, "Hold on tight!", "¡Agárrate fuerte!"],
    ],
    expressions: [
      {
        text: "Get in!",
        meaning: "¡Sube! / ¡Entra!",
        use: "Para invitar a alguien a subir a un coche, un barco o un autobús.",
        examples: [
          ["Get in the car, we're late!", "Sube al coche, ¡que llegamos tarde!"],
          ["Get in, the water is warm!", "¡Métete, el agua está buena!"],
        ],
      },
      {
        text: "Oops!",
        meaning: "¡Uy! / ¡Ups!",
        use: "Cuando te das cuenta de un pequeño error.",
        examples: [
          ["Oops! I dropped my pen.", "¡Uy! Se me ha caído el boli."],
          ["Oops, wrong door!", "¡Ups, puerta equivocada!"],
        ],
      },
      {
        text: "Hold on tight!",
        meaning: "¡Agárrate fuerte!",
        use: "Para avisar de que algo se va a mover rápido.",
        examples: [
          ["Hold on tight, the bus is turning.", "Agárrate fuerte, el autobús va a girar."],
          ["Hold on tight to my hand.", "Agárrate fuerte de mi mano."],
        ],
      },
    ],
  },
  {
    slug: "so-many-stairs",
    level: "inicial",
    genre: "Aventura",
    title: "So many stairs!",
    titleEs: "¡Cuántas escaleras!",
    place: "En la torre",
    cast: [8, 29],
    lines: [
      [0, "How many stairs are there?", "¿Cuántos escalones hay?"],
      [1, "One hundred. Are you tired?", "Cien. ¿Estás cansado?"],
      [0, "A little. Can we stop?", "Un poco. ¿Podemos parar?"],
      [1, "OK. Let's have a rest.", "Vale. Vamos a descansar."],
      [0, "Wow! I can see my house from here!", "¡Hala! ¡Veo mi casa desde aquí!"],
      [1, "And I can see your mum. She's waving!", "Y yo veo a tu madre. ¡Te está saludando!"],
    ],
    expressions: [
      {
        text: "How many",
        meaning: "Cuántos, cuántas",
        use: "Para preguntar por un número de cosas que se pueden contar.",
        examples: [
          ["How many pencils have you got?", "¿Cuántos lápices tienes?"],
          ["How many children are in the park?", "¿Cuántos niños hay en el parque?"],
        ],
      },
      {
        text: "a little",
        meaning: "un poco",
        use: "Para decir que algo pasa, pero no mucho.",
        examples: [
          ["I speak a little English.", "Hablo un poco de inglés."],
          ["Are you cold? A little.", "¿Tienes frío? Un poco."],
        ],
      },
      {
        text: "Let's have a rest",
        meaning: "Vamos a descansar",
        use: "Para proponer una pausa cuando estáis cansados.",
        examples: [
          ["We're tired. Let's have a rest.", "Estamos cansados. Vamos a descansar."],
          ["Let's have a rest under that tree.", "Descansemos debajo de ese árbol."],
        ],
      },
    ],
  },
  // ---------- A1-A2 ----------
  {
    slug: "hot-chocolate",
    level: "a1_a2",
    genre: "Vida diaria",
    title: "One hot chocolate, please",
    titleEs: "Un chocolate caliente, por favor",
    place: "En una cafetería pequeña",
    cast: [16, 11],
    lines: [
      [0, "Hi! What can I get you?", "¡Hola! ¿Qué te pongo?"],
      [1, "Can I have a hot chocolate, please?", "¿Me pones un chocolate caliente, por favor?"],
      [0, "Of course. Anything else?", "Claro. ¿Algo más?"],
      [1, "Yes, a piece of carrot cake.", "Sí, un trozo de tarta de zanahoria."],
      [0, "Sorry, I've just eaten the last piece.", "Lo siento, me acabo de comer el último trozo."],
      [1, "Never mind. Was it good?", "No importa. ¿Estaba buena?"],
    ],
    expressions: [
      {
        text: "What can I get you?",
        meaning: "¿Qué te pongo?",
        use: "Lo dice quien te atiende en una cafetería o un bar. También sirve con invitados en casa.",
        examples: [
          ["Good morning! What can I get you?", "¡Buenos días! ¿Qué le pongo?"],
          ["Sit down! What can I get you?", "¡Siéntate! ¿Qué te traigo?"],
        ],
      },
      {
        text: "Anything else?",
        meaning: "¿Algo más?",
        use: "Para saber si la otra persona quiere pedir o decir algo más. Puedes contestar «No, that's all, thanks».",
        examples: [
          ["Two tickets. Anything else?", "Dos entradas. ¿Algo más?"],
          ["Anything else? No, that's all, thanks.", "¿Algo más? No, eso es todo, gracias."],
        ],
      },
      {
        text: "Never mind",
        meaning: "No importa",
        use: "Para quitar importancia a un problema o para decir «déjalo, da igual».",
        examples: [
          ["There's no milk. Never mind, I'll have water.", "No hay leche. No importa, tomaré agua."],
          ["What did you say? Never mind.", "¿Qué has dicho? Nada, déjalo."],
        ],
      },
    ],
  },
  {
    slug: "the-wrong-bag",
    level: "a1_a2",
    genre: "Comedia",
    title: "The wrong bag",
    titleEs: "La maleta equivocada",
    place: "En el aeropuerto",
    cast: [6, 5],
    lines: [
      [0, "Excuse me, I think that's my bag.", "Perdona, creo que esa es mi maleta."],
      [1, "Are you sure? It looks like mine.", "¿Estás segura? Se parece a la mía."],
      [0, "Well, does your bag say 'beep'?", "Bueno, ¿tu maleta dice «bip»?"],
      [1, "No. Why is there a robot in here?", "No. ¿Por qué hay un robot aquí dentro?"],
      [0, "Because it's my bag!", "¡Porque es mi maleta!"],
      [1, "Oh, you're right. My mistake!", "Ah, tienes razón. ¡Ha sido culpa mía!"],
    ],
    expressions: [
      {
        text: "Are you sure?",
        meaning: "¿Estás seguro? / ¿Estás segura?",
        use: "Cuando dudas de lo que dice alguien o quieres comprobarlo.",
        examples: [
          ["The shop is closed. Are you sure?", "La tienda está cerrada. ¿Estás seguro?"],
          ["Are you sure this is the right bus?", "¿Estás segura de que este es el autobús correcto?"],
        ],
      },
      {
        text: "looks like",
        meaning: "se parece a / parece",
        use: "«Look like» compara el aspecto de dos cosas o personas. Con «it», «he» o «she» lleva -s.",
        examples: [
          ["She looks like her sister.", "Se parece a su hermana."],
          ["That cloud looks like a dog.", "Esa nube parece un perro."],
        ],
      },
      {
        text: "My mistake",
        meaning: "Ha sido culpa mía / Me he equivocado",
        use: "Para reconocer un error pequeño de forma natural.",
        examples: [
          ["It's Tuesday, not Monday. My mistake!", "Es martes, no lunes. ¡Me he equivocado!"],
          ["Sorry, my mistake. This is your seat.", "Perdona, culpa mía. Este es tu asiento."],
        ],
      },
    ],
  },
  {
    slug: "on-the-way-to-the-museum",
    level: "a1_a2",
    genre: "Viajes",
    title: "On the way to the museum",
    titleEs: "De camino al museo",
    place: "En una calle del centro",
    cast: [12, 25],
    lines: [
      [0, "Excuse me, how do I get to the museum?", "Perdone, ¿cómo se va al museo?"],
      [1, "Go straight on and turn left at the bank.", "Siga todo recto y gire a la izquierda en el banco."],
      [0, "Is it far from here?", "¿Está lejos de aquí?"],
      [1, "Not really. But it's closed on Mondays.", "No mucho. Pero los lunes está cerrado."],
      [0, "Oh no! Today is Monday!", "¡Oh, no! ¡Hoy es lunes!"],
      [1, "Then go straight on to the ice cream shop.", "Entonces siga todo recto hasta la heladería."],
    ],
    expressions: [
      {
        text: "how do I get to",
        meaning: "¿cómo se va a…? / ¿cómo llego a…?",
        use: "Para preguntar el camino. Detrás va el lugar.",
        examples: [
          ["How do I get to the station?", "¿Cómo se va a la estación?"],
          ["How do I get to your house?", "¿Cómo llego a tu casa?"],
        ],
      },
      {
        text: "Go straight on",
        meaning: "Sigue todo recto",
        use: "Para indicar el camino. En Estados Unidos se oye más «go straight».",
        examples: [
          ["Go straight on for two minutes.", "Sigue todo recto dos minutos."],
          ["Go straight on and then turn right.", "Sigue todo recto y después gira a la derecha."],
        ],
      },
      {
        text: "Not really",
        meaning: "No mucho / La verdad es que no",
        use: "Un «no» más suave y educado que «no» a secas.",
        examples: [
          ["Are you tired? Not really.", "¿Estás cansado? La verdad es que no."],
          ["Do you like football? Not really.", "¿Te gusta el fútbol? No mucho."],
        ],
      },
    ],
  },

  // ---------- B1 ----------
  {
    slug: "the-last-train",
    level: "b1",
    genre: "Aventura",
    title: "The last train",
    titleEs: "El último tren",
    place: "En una estación casi vacía",
    cast: [21, 26],
    lines: [
      [0, "Please tell me that's not our train leaving.", "Por favor, dime que ese que se va no es nuestro tren."],
      [1, "Look on the bright side: we have time for a coffee.", "Mira el lado bueno: tenemos tiempo para un café."],
      [0, "Finn, the next one is in eight hours!", "Finn, ¡el siguiente sale dentro de ocho horas!"],
      [1, "I'll make it up to you. Breakfast is on me.", "Te lo compensaré. El desayuno lo pago yo."],
      [0, "Fine, but next time I'm buying the tickets.", "Vale, pero la próxima vez compro yo los billetes."],
    ],
    expressions: [
      {
        text: "Look on the bright side",
        meaning: "Mira el lado bueno",
        use: "Para animar a alguien señalando algo positivo en una situación mala.",
        examples: [
          ["Look on the bright side: at least it isn't raining.", "Mira el lado bueno: al menos no llueve."],
          ["He always looks on the bright side.", "Siempre ve el lado bueno."],
        ],
      },
      {
        text: "I'll make it up to you",
        meaning: "Te lo compensaré",
        use: "Cuando has fallado a alguien y prometes hacer algo bueno a cambio.",
        examples: [
          ["Sorry I missed your party. I'll make it up to you.", "Siento haberme perdido tu fiesta. Te lo compensaré."],
          ["How can I make it up to you?", "¿Cómo puedo compensártelo?"],
        ],
      },
      {
        text: "is on me",
        meaning: "lo pago yo / invito yo",
        use: "Para invitar a algo. Delante va lo que pagas.",
        examples: [
          ["Put your money away, lunch is on me.", "Guarda el dinero, la comida la pago yo."],
          ["The drinks are on me tonight.", "Esta noche invito yo a las bebidas."],
        ],
      },
    ],
  },
  {
    slug: "the-first-day",
    level: "b1",
    genre: "Comedia de oficina",
    title: "The first day",
    titleEs: "El primer día",
    place: "En una oficina muy caótica",
    cast: [30, 3],
    lines: [
      [0, "It's my first day. Any advice?", "Es mi primer día. ¿Algún consejo?"],
      [1, "Stay away from the printer. It has a mind of its own.", "No te acerques a la impresora. Hace lo que le da la gana."],
      [0, "Too late. I've just pressed the red button.", "Demasiado tarde. Acabo de pulsar el botón rojo."],
      [1, "How many copies did you ask for?", "¿Cuántas copias has pedido?"],
      [0, "Two. It says two thousand.", "Dos. Pone dos mil."],
      [1, "Don't worry, you'll get the hang of it.", "No te preocupes, ya le cogerás el truco."],
    ],
    expressions: [
      {
        text: "has a mind of its own",
        meaning: "hace lo que le da la gana",
        use: "En tono de broma, sobre una máquina o un objeto que no funciona como esperas.",
        examples: [
          ["My phone has a mind of its own.", "Mi móvil hace lo que le da la gana."],
          ["This old car has a mind of its own.", "Este coche viejo va a su aire."],
        ],
      },
      {
        text: "Too late",
        meaning: "Demasiado tarde",
        use: "Cuando ya no se puede evitar o cambiar algo.",
        examples: [
          ["Don't open it! Too late.", "¡No lo abras! Demasiado tarde."],
          ["It's never too late to learn.", "Nunca es tarde para aprender."],
        ],
      },
      {
        text: "get the hang of it",
        meaning: "cogerle el truco",
        use: "Cuando algo cuesta al principio, pero se aprende con la práctica.",
        examples: [
          ["Skiing is hard, but you'll get the hang of it.", "Esquiar es difícil, pero le cogerás el truco."],
          ["I'm finally getting the hang of it.", "Por fin le estoy cogiendo el truco."],
        ],
      },
    ],
  },
  {
    slug: "the-surprise-party",
    level: "b1",
    genre: "Misterio ligero",
    title: "The surprise party",
    titleEs: "La fiesta sorpresa",
    place: "En la cocina, con la puerta cerrada",
    cast: [17, 15],
    lines: [
      [0, "Why did everyone stop talking when I came in?", "¿Por qué se han callado todos cuando he entrado?"],
      [1, "No reason. It's a very quiet kitchen.", "Por nada. Es una cocina muy silenciosa."],
      [0, "You're up to something, aren't you?", "Estás tramando algo, ¿verdad?"],
      [1, "OK, I give up. It's your birthday party.", "Vale, me rindo. Es tu fiesta de cumpleaños."],
      [0, "I knew it! Don't worry, I'll act surprised.", "¡Lo sabía! Tranquila, me haré el sorprendido."],
      [1, "You're a terrible actor, but it's worth a try.", "Eres un actor malísimo, pero merece la pena intentarlo."],
    ],
    expressions: [
      {
        text: "up to something",
        meaning: "tramando algo",
        use: "Con «be»: cuando sospechas que alguien prepara algo en secreto, a menudo una travesura.",
        examples: [
          ["The children are very quiet. They're up to something.", "Los niños están muy callados. Traman algo."],
          ["I think the cat is up to something.", "Creo que el gato está tramando algo."],
        ],
      },
      {
        text: "I give up",
        meaning: "Me rindo",
        use: "Cuando dejas de intentarlo o no adivinas una respuesta.",
        examples: [
          ["I give up. What's the answer?", "Me rindo. ¿Cuál es la respuesta?"],
          ["Don't give up, you're nearly there.", "No te rindas, ya casi lo tienes."],
        ],
      },
      {
        text: "it's worth a try",
        meaning: "merece la pena intentarlo",
        use: "Cuando no es seguro que algo salga bien, pero no se pierde nada por probar.",
        examples: [
          ["It may not work, but it's worth a try.", "Puede que no funcione, pero merece la pena intentarlo."],
          ["Ask her again. It's worth a try.", "Pregúntale otra vez. Por probar que no quede."],
        ],
      },
    ],
  },

  // ---------- B2 o más ----------
  {
    slug: "the-wrong-room",
    level: "b2",
    genre: "Misterio ligero",
    title: "The wrong room",
    titleEs: "La habitación equivocada",
    place: "En el pasillo de un hotel",
    cast: [24, 19],
    lines: [
      [0, "That's odd. The key won't turn.", "Qué raro. La llave no gira."],
      [1, "Are you positive this is our floor?", "¿Segurísima de que esta es nuestra planta?"],
      [0, "Trust me, I know this hotel like the back of my hand.", "Hazme caso, conozco este hotel como la palma de mi mano."],
      [1, "Then why has a man in pyjamas just opened the door?", "Entonces, ¿por qué acaba de abrir la puerta un hombre en pijama?"],
      [0, "Right. Let's pretend this never happened.", "Vale. Hagamos como si esto no hubiera pasado."],
      [1, "My lips are sealed.", "Soy una tumba."],
    ],
    expressions: [
      {
        text: "like the back of my hand",
        meaning: "como la palma de mi mano",
        use: "Con «know»: cuando conoces muy bien un lugar. Fíjate: en inglés es el dorso, no la palma.",
        examples: [
          ["She knows London like the back of her hand.", "Conoce Londres como la palma de su mano."],
          ["I know these woods like the back of my hand.", "Conozco este bosque como la palma de mi mano."],
        ],
      },
      {
        text: "Let's pretend this never happened",
        meaning: "Hagamos como si esto no hubiera pasado",
        use: "Con humor, después de un momento incómodo. Ojo: «pretend» es «fingir», no «pretender».",
        examples: [
          ["I called the teacher 'Mum'. Let's pretend that never happened.", "He llamado «mamá» a la profesora. Hagamos como si no hubiera pasado."],
          ["He pretended to be asleep.", "Fingió estar dormido."],
        ],
      },
      {
        text: "My lips are sealed",
        meaning: "Soy una tumba / No diré nada",
        use: "Para prometer que guardarás un secreto.",
        examples: [
          ["Don't tell anyone! My lips are sealed.", "¡No se lo cuentes a nadie! Soy una tumba."],
          ["I know who won, but my lips are sealed.", "Sé quién ha ganado, pero no diré nada."],
        ],
      },
    ],
  },
  {
    slug: "the-job-interview",
    level: "b2",
    genre: "Trabajo",
    title: "The job interview",
    titleEs: "La entrevista de trabajo",
    place: "En un despacho muy ordenado",
    cast: [4, 9],
    lines: [
      [0, "So, how do you cope with pressure?", "Bueno, ¿cómo lleva trabajar bajo presión?"],
      [1, "I take things one step at a time.", "Me tomo las cosas paso a paso."],
      [0, "And when everything goes wrong at once?", "¿Y cuando todo sale mal a la vez?"],
      [1, "I think on my feet. Once, the lights went out in the middle of my presentation.", "Improviso. Una vez se fue la luz en mitad de mi presentación."],
      [0, "Goodness! What did you do?", "¡Madre mía! ¿Qué hizo?"],
      [1, "I told the client it was the dramatic part. We got the contract.", "Le dije al cliente que era la parte dramática. Conseguimos el contrato."],
    ],
    expressions: [
      {
        text: "cope with",
        meaning: "sobrellevar / hacer frente a",
        use: "Manejar bien una situación difícil. Siempre con «with» delante del problema.",
        examples: [
          ["How do you cope with the noise?", "¿Cómo llevas lo del ruido?"],
          ["He coped well with the bad news.", "Llevó bien la mala noticia."],
        ],
      },
      {
        text: "one step at a time",
        meaning: "paso a paso",
        use: "Hacer algo poco a poco, sin agobiarse por todo lo que falta.",
        examples: [
          ["Don't panic. One step at a time.", "Que no cunda el pánico. Paso a paso."],
          ["We're fixing the house one step at a time.", "Estamos arreglando la casa paso a paso."],
        ],
      },
      {
        text: "think on my feet",
        meaning: "improvisar / reaccionar rápido",
        use: "Encontrar una solución al momento, sin haberla preparado. Cambia según la persona: «your feet», «her feet»…",
        examples: [
          ["Teachers have to think on their feet.", "Los profesores tienen que saber improvisar."],
          ["I forgot my notes, so I had to think on my feet.", "Olvidé mis notas, así que tuve que improvisar."],
        ],
      },
    ],
  },
  {
    slug: "the-famous-cake",
    level: "b2",
    genre: "Comedia",
    title: "The famous cake",
    titleEs: "La famosa tarta",
    place: "En una cocina llena de humo",
    cast: [27, 10],
    lines: [
      [0, "Is something burning, or is it just me?", "¿Se está quemando algo o son cosas mías?"],
      [1, "That's my famous cake. It's meant to be a little dark.", "Es mi famosa tarta. Tiene que quedar un poco oscura."],
      [0, "A little? You could build a wall with it!", "¿Un poco? ¡Podrías levantar un muro con ella!"],
      [1, "Fair enough. I got carried away with the oven.", "Vale, me has convencido. Se me fue la mano con el horno."],
      [0, "Shall we call it a day and order a pizza?", "¿Lo dejamos por hoy y pedimos una pizza?"],
      [1, "Only if you try a slice first.", "Solo si antes pruebas un trozo."],
    ],
    expressions: [
      {
        text: "Fair enough",
        meaning: "Vale / Me parece razonable",
        use: "Para aceptar lo que dice el otro, aunque no fuera tu idea.",
        examples: [
          ["I'd rather stay in tonight. Fair enough.", "Esta noche prefiero quedarme en casa. Me parece bien."],
          ["Fair enough, you did warn me.", "Vale, es verdad que me avisaste."],
        ],
      },
      {
        text: "got carried away",
        meaning: "me dejé llevar / se me fue la mano",
        use: "«Get carried away»: entusiasmarse tanto que te pasas.",
        examples: [
          ["I got carried away and bought six books.", "Me dejé llevar y compré seis libros."],
          ["Don't get carried away: it's only a game.", "No te emociones: es solo un juego."],
        ],
      },
      {
        text: "call it a day",
        meaning: "dejarlo por hoy",
        use: "Decidir que ya se ha trabajado bastante y parar.",
        examples: [
          ["I'm exhausted. Let's call it a day.", "Estoy agotado. Dejémoslo por hoy."],
          ["We called it a day at six.", "Lo dejamos a las seis."],
        ],
      },
    ],
  },
  // ---------- Situaciones prácticas ----------
  ...PRACTICAL_SCENES,
];
