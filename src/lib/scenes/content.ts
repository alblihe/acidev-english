/**
 * Escenas de «Expresiones»: diálogos originales escritos para la app, sin
 * copiar ni imitar películas, series ni libros. Los personajes son avatares
 * (src/lib/avatars.ts) y se identifican por su número.
 */

import type { AgeBand } from "@/lib/accounts";
import type { NaturalVoiceId } from "@/lib/voice/voices";
import { PRACTICAL_SCENES } from "./practical";

/** Como en el perfil, pero con C1 y C2 juntos. */
export type SceneLevel = "inicial" | "a1_a2" | "b1" | "b2" | "c1";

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
  b2: "B2",
  c1: "C1 o más",
};

export function findScene(slug: string) {
  return SCENES.find((scene) => scene.slug === slug) ?? null;
}

/** Las escenas que se enseñan primero, según el perfil. */
export function sceneLevelFor(ageBand: AgeBand | null, level: string | null): SceneLevel {
  // C2 comparte el contenido de C1 hasta que tenga el suyo (D-068).
  if (level === "c1" || level === "c2") return "c1";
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
      [0, "Just a little. Can we stop?", "Solo un poco. ¿Podemos parar?"],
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
  // Para llegar a unas 60 paradas (D-061)
  {
    slug: "the-music-class",
    level: "inicial",
    genre: "Colegio",
    title: "The music class",
    titleEs: "La clase de música",
    place: "En el aula de música",
    cast: [31, 5],
    lines: [
      [1, "Look! A big drum!", "¡Mira! ¡Un tambor grande!"],
      [0, "Can I try?", "¿Puedo probar?"],
      [1, "Of course. Here are the sticks.", "Claro. Aquí tienes los palillos."],
      [0, "Boom, boom, boom!", "¡Bum, bum, bum!"],
      [1, "Well done! You're very good.", "¡Muy bien! Lo haces genial."],
      [0, "Thanks! Now it's your turn.", "¡Gracias! Ahora te toca a ti."],
    ],
    expressions: [
      {
        text: "Can I try?",
        meaning: "¿Puedo probar?",
        use: "Para pedir permiso para hacer algo que hace otro.",
        examples: [
          ["Your bike is cool! Can I try?", "¡Qué chula tu bici! ¿Puedo probar?"],
          ["Can I try your game?", "¿Puedo probar tu juego?"],
        ],
      },
      {
        text: "Well done",
        meaning: "Muy bien, bien hecho",
        use: "Para felicitar a alguien.",
        examples: [
          ["Well done, Sam!", "¡Muy bien, Sam!"],
          ["Ten out of ten! Well done!", "¡Un diez! ¡Bien hecho!"],
        ],
      },
      {
        text: "it's your turn",
        meaning: "te toca a ti",
        use: "Cuando jugáis o hacéis algo por turnos.",
        examples: [
          ["Throw the dice, it's your turn.", "Tira el dado, te toca a ti."],
          ["Now it's your turn to sing.", "Ahora te toca cantar a ti."],
        ],
      },
    ],
  },
  {
    slug: "at-the-beach",
    level: "inicial",
    genre: "Vacaciones",
    title: "At the beach",
    titleEs: "En la playa",
    place: "En la orilla del mar",
    cast: [2, 20],
    lines: [
      [0, "Come on, Arjun! The water is warm.", "¡Vamos, Arjun! El agua está calentita."],
      [1, "Wait! Look at this shell.", "¡Espera! Mira esta concha."],
      [0, "Wow, it's pink and white!", "¡Hala, es rosa y blanca!"],
      [1, "It's for my mum.", "Es para mi madre."],
      [0, "Be careful! A big wave!", "¡Cuidado! ¡Una ola grande!"],
      [1, "Oh no! My shell!", "¡Oh, no! ¡Mi concha!"],
    ],
    expressions: [
      {
        text: "Come on",
        meaning: "¡Vamos!",
        use: "Para animar a alguien a hacer algo o a darse prisa.",
        examples: [
          ["Come on, we're late!", "¡Vamos, que llegamos tarde!"],
          ["Come on, you can do it!", "¡Vamos, que tú puedes!"],
        ],
      },
      {
        text: "Look at this",
        meaning: "Mira esto",
        use: "Para enseñarle algo a alguien.",
        examples: [
          ["Look at this photo!", "¡Mira esta foto!"],
          ["Look at this, it's a frog!", "Mira esto, ¡es una rana!"],
        ],
      },
      {
        text: "Be careful",
        meaning: "Ten cuidado",
        use: "Para avisar de un peligro.",
        examples: [
          ["Be careful, it's hot!", "¡Cuidado, que quema!"],
          ["Be careful on the stairs.", "Ten cuidado en las escaleras."],
        ],
      },
    ],
  },
  {
    slug: "the-lost-kite",
    level: "inicial",
    genre: "Aventura",
    title: "The lost kite",
    titleEs: "La cometa perdida",
    place: "En el parque, un día de viento",
    cast: [14, 8],
    lines: [
      [0, "Oh no! Where's my kite?", "¡Oh, no! ¿Dónde está mi cometa?"],
      [1, "Up there! It's in the tree.", "¡Allí arriba! Está en el árbol."],
      [0, "It's too high for me.", "Está demasiado alta para mí."],
      [1, "Don't worry. I can climb trees.", "Tranquila. Yo sé trepar a los árboles."],
      [0, "Thank you so much, Arthur!", "¡Muchísimas gracias, Arthur!"],
      [1, "Here you go, Nala!", "¡Aquí tienes, Nala!"],
    ],
    expressions: [
      {
        text: "Up there",
        meaning: "Allí arriba",
        use: "Para señalar algo que está alto.",
        examples: [
          ["Look up there! A plane!", "¡Mira allí arriba! ¡Un avión!"],
          ["The cat is up there.", "El gato está allí arriba."],
        ],
      },
      {
        text: "Don't worry",
        meaning: "No te preocupes, tranquilo",
        use: "Para calmar a alguien.",
        examples: [
          ["Don't worry, I've got a pen.", "No te preocupes, tengo un boli."],
          ["Don't worry, it's OK.", "Tranquila, no pasa nada."],
        ],
      },
      {
        text: "Here you go",
        meaning: "Toma, aquí lo tienes",
        use: "Cuando le das algo a alguien.",
        examples: [
          ["Here you go, your sandwich.", "Aquí tienes, tu bocadillo."],
          ["Here you go! Have fun!", "¡Aquí tienes! ¡Que te diviertas!"],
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
      [1, "Really? It looks like mine.", "¿En serio? Se parece a la mía."],
      [0, "Are you sure? Does your bag say 'beep'?", "¿Seguro? ¿Tu maleta dice «bip»?"],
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

  // Zonas nuevas del mapa A1–A2 (D-059)
  {
    slug: "the-missing-passport",
    level: "a1_a2",
    genre: "Comedia",
    title: "The missing passport",
    titleEs: "El pasaporte perdido",
    place: "En el aeropuerto",
    cast: [12, 11],
    lines: [
      [1, "Good morning. Can I see your passport, please?", "Buenos días. ¿Me enseña el pasaporte, por favor?"],
      [0, "Sure, it's in my bag… Wait. Where is it?", "Claro, está en mi bolsa… Espere. ¿Dónde está?"],
      [1, "Take your time. There's no hurry.", "Tómese su tiempo. No hay prisa."],
      [0, "I've looked everywhere! I think I've lost it.", "¡He buscado por todas partes! Creo que lo he perdido."],
      [1, "Don't panic. The flight is delayed anyway.", "No se agobie. De todas formas, el vuelo lleva retraso."],
      [1, "Er… what's that in your hand?", "Eh… ¿qué es eso que tiene en la mano?"],
      [0, "Oh! My passport! How embarrassing.", "¡Oh! ¡Mi pasaporte! Qué vergüenza."],
      [1, "Don't worry. It happens all the time.", "No se preocupe. Pasa todo el rato."],
    ],
    expressions: [
      {
        text: "Take your time",
        meaning: "Tómate tu tiempo / Sin prisa",
        use: "Para decirle a alguien que no hace falta que se dé prisa.",
        examples: [
          ["Take your time, the bus isn't here yet.", "Sin prisa, el autobús aún no ha llegado."],
          ["You can take your time with the test.", "Puedes hacer el examen con calma."],
        ],
      },
      {
        text: "anyway",
        meaning: "de todas formas",
        use: "Para añadir algo que hace que lo anterior importe menos.",
        examples: [
          ["It's raining, but I'm going out anyway.", "Está lloviendo, pero salgo de todas formas."],
          ["I didn't like the film. Anyway, the popcorn was good.", "No me gustó la peli. De todas formas, las palomitas estaban buenas."],
        ],
      },
      {
        text: "I've looked everywhere",
        meaning: "He buscado por todas partes",
        use: "Cuando no encuentras algo después de buscarlo mucho.",
        examples: [
          ["I've looked everywhere for my keys.", "He buscado las llaves por todas partes."],
          ["Have you looked everywhere? Try the car.", "¿Has buscado por todas partes? Mira en el coche."],
        ],
      },
    ],
  },
  {
    slug: "my-turn-to-cook",
    level: "a1_a2",
    genre: "Vida diaria",
    title: "My turn to cook",
    titleEs: "Me toca cocinar",
    place: "En la cocina de casa",
    cast: [16, 9],
    lines: [
      [1, "Kenji, it's your turn to make dinner tonight.", "Kenji, esta noche te toca hacer la cena."],
      [0, "No problem. I'm going to make pasta.", "Sin problema. Voy a hacer pasta."],
      [1, "Great. Have you done the washing-up yet?", "Genial. ¿Has fregado ya los platos?"],
      [0, "Not yet, sorry.", "Todavía no, lo siento."],
      [1, "Kenji!", "¡Kenji!"],
      [0, "I'll do it after dinner, I promise.", "Lo hago después de cenar, te lo prometo."],
      [1, "Hmm… what's that smell?", "Mmm… ¿qué es ese olor?"],
      [0, "Oh no! I forgot the water. The pasta is burnt!", "¡Oh, no! Se me olvidó el agua. ¡La pasta se ha quemado!"],
      [1, "Never mind. Let's order a pizza.", "No pasa nada. Pidamos una pizza."],
    ],
    expressions: [
      {
        text: "it's your turn",
        meaning: "te toca",
        use: "Para decir a quién le toca hacer algo, en un juego o en casa.",
        examples: [
          ["Throw the dice. It's your turn.", "Tira el dado. Te toca."],
          ["Whose turn is it to walk the dog?", "¿A quién le toca sacar al perro?"],
        ],
      },
      {
        text: "Not yet",
        meaning: "Todavía no",
        use: "Para contestar que algo aún no ha pasado o no lo has hecho.",
        examples: [
          ["Is dinner ready? Not yet.", "¿Está la cena? Todavía no."],
          ["Have you read it? Not yet, sorry.", "¿Lo has leído? Todavía no, lo siento."],
        ],
      },
      {
        text: "I promise",
        meaning: "Te lo prometo",
        use: "Para asegurar que vas a hacer algo.",
        examples: [
          ["I'll be home at nine, I promise.", "Estaré en casa a las nueve, te lo prometo."],
          ["I promise I won't tell anyone.", "Te prometo que no se lo diré a nadie."],
        ],
      },
    ],
  },
  {
    slug: "too-small",
    level: "a1_a2",
    genre: "Comedia",
    title: "Too small!",
    titleEs: "¡Demasiado pequeñas!",
    place: "En una tienda de deporte",
    cast: [24, 17],
    lines: [
      [1, "Hi! Are you looking for anything special?", "¡Hola! ¿Buscas algo en concreto?"],
      [0, "Yes. Can I try on these trainers?", "Sí. ¿Me puedo probar estas zapatillas?"],
      [1, "Of course. What size are you?", "Claro. ¿Qué número usas?"],
      [0, "Thirty-eight. Ouch… they're too small.", "Treinta y ocho. Ay… me quedan pequeñas."],
      [1, "Here's a thirty-nine. How do they feel?", "Aquí tienes un treinta y nueve. ¿Qué tal te quedan?"],
      [0, "Perfect! But they're a bit expensive.", "¡Perfectas! Pero son un poco caras."],
      [1, "Good news: they're twenty percent off today.", "Buenas noticias: hoy tienen un veinte por ciento de descuento."],
      [0, "Then I'll take them!", "¡Entonces me las llevo!"],
    ],
    expressions: [
      {
        text: "try on",
        meaning: "probarse (ropa o calzado)",
        use: "Para ponerte algo en una tienda y ver cómo te queda.",
        examples: [
          ["You can try on the jeans over there.", "Puedes probarte los vaqueros allí."],
          ["I tried on five hats!", "¡Me probé cinco sombreros!"],
        ],
      },
      {
        text: "a bit",
        meaning: "un poco",
        use: "Delante de un adjetivo, para suavizarlo.",
        examples: [
          ["I'm a bit tired today.", "Hoy estoy un poco cansado."],
          ["The soup is a bit cold.", "La sopa está un poco fría."],
        ],
      },
      {
        text: "I'll take them",
        meaning: "Me los llevo",
        use: "En una tienda, para decir que vas a comprar algo. Con una sola cosa: I'll take it.",
        examples: [
          ["I like this bag. I'll take it.", "Me gusta este bolso. Me lo llevo."],
          ["Two lemons? Yes, I'll take them.", "¿Dos limones? Sí, me los llevo."],
        ],
      },
    ],
  },
  {
    slug: "a-table-for-two",
    level: "a1_a2",
    genre: "Comedia",
    title: "A table for two",
    titleEs: "Una mesa para dos",
    place: "En un restaurante",
    cast: [21, 10],
    lines: [
      [1, "Good evening. A table for two?", "Buenas noches. ¿Una mesa para dos?"],
      [0, "Yes, please. My friend is coming later.", "Sí, por favor. Mi amiga viene más tarde."],
      [1, "Here's the menu. Today's special is fish soup.", "Aquí tiene la carta. El plato del día es sopa de pescado."],
      [0, "Does it have prawns? I can't eat them.", "¿Lleva gambas? No puedo comerlas."],
      [1, "Yes, it does. How about the chicken with rice?", "Sí, lleva. ¿Qué tal el pollo con arroz?"],
      [0, "Perfect. I'll have that.", "Perfecto. Tomaré eso."],
      [1, "And for your friend?", "¿Y para su amiga?"],
      [0, "She's just sent a message… She isn't coming!", "Acaba de mandar un mensaje… ¡No viene!"],
    ],
    expressions: [
      {
        text: "Today's special",
        meaning: "El plato del día",
        use: "En un restaurante, el plato que preparan solo ese día.",
        examples: [
          ["What's today's special?", "¿Cuál es el plato del día?"],
          ["Today's special is lasagne.", "El plato del día es lasaña."],
        ],
      },
      {
        text: "How about",
        meaning: "¿Qué tal…? / ¿Y si…?",
        use: "Para proponer algo.",
        examples: [
          ["How about a walk after lunch?", "¿Qué tal un paseo después de comer?"],
          ["How about going to the cinema?", "¿Y si vamos al cine?"],
        ],
      },
      {
        text: "I'll have that",
        meaning: "Tomaré eso",
        use: "Para pedir en un restaurante lo que te acaban de recomendar.",
        examples: [
          ["The pasta is very good. Then I'll have that.", "La pasta está muy buena. Entonces tomaré eso."],
          ["I'll have the same, please.", "Yo tomaré lo mismo, por favor."],
        ],
      },
    ],
  },
  {
    slug: "the-big-match",
    level: "a1_a2",
    genre: "Deporte",
    title: "The big match",
    titleEs: "El gran partido",
    place: "En el campo de fútbol",
    cast: [14, 26],
    lines: [
      [0, "I'm so nervous. It's the final today!", "Estoy muy nerviosa. ¡Hoy es la final!"],
      [1, "Relax. You've trained really hard all year.", "Tranquila. Has entrenado muchísimo todo el año."],
      [0, "I know, but the other team has never lost a match.", "Ya, pero el otro equipo no ha perdido nunca un partido."],
      [1, "There's a first time for everything!", "¡Siempre hay una primera vez!"],
      [0, "Two to one! We won! I can't believe it!", "¡Dos a uno! ¡Hemos ganado! ¡No me lo puedo creer!"],
      [1, "And you scored the second goal. Well done!", "Y tú marcaste el segundo gol. ¡Muy bien!"],
    ],
    expressions: [
      {
        text: "Relax",
        meaning: "Tranquilo / Tranquila",
        use: "Para calmar a alguien que está nervioso.",
        examples: [
          ["Relax, it's only a game.", "Tranquilo, solo es un juego."],
          ["Sit down and relax.", "Siéntate y descansa."],
        ],
      },
      {
        text: "There's a first time for everything",
        meaning: "Siempre hay una primera vez",
        use: "Cuando algo que nunca ha pasado puede pasar ahora.",
        examples: [
          ["I've never cooked, but there's a first time for everything.", "Nunca he cocinado, pero siempre hay una primera vez."],
          ["You've never won? There's a first time for everything!", "¿No has ganado nunca? ¡Siempre hay una primera vez!"],
        ],
      },
      {
        text: "I can't believe it!",
        meaning: "¡No me lo puedo creer!",
        use: "Para una sorpresa muy grande, buena o mala.",
        examples: [
          ["We've got tickets for the concert? I can't believe it!", "¿Tenemos entradas para el concierto? ¡No me lo puedo creer!"],
          ["It's snowing in May! I can't believe it.", "¡Está nevando en mayo! No me lo puedo creer."],
        ],
      },
    ],
  },

  // Para llegar a unas 60 paradas (D-061)
  {
    slug: "the-group-project",
    level: "a1_a2",
    genre: "Instituto",
    title: "The group project",
    titleEs: "El trabajo en grupo",
    place: "En la biblioteca del instituto",
    cast: [26, 11],
    lines: [
      [0, "Ariel, have you finished your part of the project?", "Ariel, ¿has terminado tu parte del trabajo?"],
      [1, "Almost. I just need to add some photos.", "Casi. Solo me falta poner unas fotos."],
      [0, "Great. It's due on Friday, so there's no rush.", "Genial. Es para el viernes, así que no hay prisa."],
      [1, "What about the presentation? Who's going to speak?", "¿Y la presentación? ¿Quién va a hablar?"],
      [0, "I can do the introduction, if you like.", "Yo puedo hacer la introducción, si quieres."],
      [1, "Perfect. And I'll do the rest.", "Perfecto. Y yo hago el resto."],
      [0, "Deal! Let's practise together tomorrow.", "¡Trato hecho! Mañana ensayamos juntos."],
    ],
    expressions: [
      {
        text: "there's no rush",
        meaning: "no hay prisa",
        use: "Para tranquilizar a alguien: hay tiempo de sobra.",
        examples: [
          ["Take your time, there's no rush.", "Tómatelo con calma, no hay prisa."],
          ["There's no rush, the film starts at nine.", "No hay prisa, la peli empieza a las nueve."],
        ],
      },
      {
        text: "if you like",
        meaning: "si quieres",
        use: "Para ofrecer algo con amabilidad.",
        examples: [
          ["I can help you, if you like.", "Te puedo ayudar, si quieres."],
          ["We can watch a film, if you like.", "Podemos ver una peli, si quieres."],
        ],
      },
      {
        text: "Deal!",
        meaning: "¡Trato hecho!",
        use: "Para aceptar un acuerdo.",
        examples: [
          ["You cook, I wash up. Deal!", "Tú cocinas y yo friego. ¡Trato hecho!"],
          ["Deal! See you at five.", "¡Trato hecho! Nos vemos a las cinco."],
        ],
      },
    ],
  },
  {
    slug: "the-new-neighbour",
    level: "a1_a2",
    genre: "Vida diaria",
    title: "The new neighbour",
    titleEs: "El vecino nuevo",
    place: "En el rellano de un edificio",
    cast: [32, 16],
    lines: [
      [1, "Hi! I'm Kenji. We've just moved into the flat next door.", "¡Hola! Soy Kenji. Nos acabamos de mudar al piso de al lado."],
      [0, "Hi, I'm Peter. Welcome to the building!", "Hola, soy Peter. ¡Bienvenido al edificio!"],
      [1, "Thanks. Do you know where the nearest supermarket is?", "Gracias. ¿Sabes dónde está el supermercado más cercano?"],
      [0, "Sure. It's just around the corner, opposite the bank.", "Claro. Está a la vuelta de la esquina, enfrente del banco."],
      [1, "Great. And is there a park near here?", "Genial. ¿Y hay algún parque cerca?"],
      [0, "Yes, there's a big one. I go there every Saturday to play basketball.", "Sí, hay uno grande. Yo voy todos los sábados a jugar al baloncesto."],
      [1, "Really? I love basketball!", "¿En serio? ¡Me encanta el baloncesto!"],
      [0, "Why don't you come with us this weekend?", "¿Por qué no te vienes con nosotros este fin de semana?"],
    ],
    expressions: [
      {
        text: "next door",
        meaning: "al lado, en la casa de al lado",
        use: "Para hablar de los vecinos o de la casa de al lado.",
        examples: [
          ["The people next door are very nice.", "Los vecinos de al lado son muy majos."],
          ["She lives next door.", "Vive en la casa de al lado."],
        ],
      },
      {
        text: "around the corner",
        meaning: "a la vuelta de la esquina",
        use: "Para algo que está muy cerca.",
        examples: [
          ["The bakery is just around the corner.", "La panadería está a la vuelta de la esquina."],
          ["Summer is around the corner!", "¡El verano está a la vuelta de la esquina!"],
        ],
      },
      {
        text: "Why don't you",
        meaning: "¿Por qué no…?",
        use: "Para proponer algo o invitar a alguien.",
        examples: [
          ["Why don't you call her?", "¿Por qué no la llamas?"],
          ["Why don't you stay for dinner?", "¿Por qué no te quedas a cenar?"],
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
      [1, "I'll make it up to you.", "Te lo compensaré."],
      [0, "How, exactly?", "¿Cómo, exactamente?"],
      [1, "Breakfast is on me.", "El desayuno lo pago yo."],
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

  // Zonas nuevas del mapa B1 (D-059)
  {
    slug: "the-summer-job",
    level: "b1",
    genre: "Trabajo",
    title: "The summer job",
    titleEs: "El trabajo de verano",
    place: "En una cafetería, en una entrevista",
    cast: [2, 3],
    lines: [
      [1, "So, Dorothy, why have you applied for this job?", "Bueno, Dorothy, ¿por qué te has presentado a este trabajo?"],
      [0, "I'd like to earn some money this summer, and I love meeting new people.", "Me gustaría ganar algo de dinero este verano y me encanta conocer gente."],
      [1, "Have you ever worked in a café before?", "¿Has trabajado alguna vez en una cafetería?"],
      [0, "Not exactly, but I've helped at my aunt's restaurant loads of times.", "No exactamente, pero he ayudado muchas veces en el restaurante de mi tía."],
      [1, "And how would you deal with a customer who's complaining?", "¿Y cómo tratarías a un cliente que se queja?"],
      [0, "I'd stay calm, listen carefully and try to sort it out.", "Mantendría la calma, escucharía con atención e intentaría solucionarlo."],
      [1, "Good answer. Can you start on Monday?", "Buena respuesta. ¿Puedes empezar el lunes?"],
      [0, "Really? Yes, of course! Thank you so much.", "¿En serio? ¡Sí, claro! Muchísimas gracias."],
    ],
    expressions: [
      {
        text: "Not exactly",
        meaning: "No exactamente",
        use: "Para contestar que no del todo, antes de matizar.",
        examples: [
          ["Are you angry? Not exactly, just a bit tired.", "¿Estás enfadado? No exactamente, solo un poco cansado."],
          ["Is it far? Not exactly, but we'll need the bus.", "¿Está lejos? No exactamente, pero necesitaremos el autobús."],
        ],
      },
      {
        text: "deal with",
        meaning: "tratar con, ocuparse de",
        use: "Para hablar de cómo resuelves un problema o tratas a alguien.",
        examples: [
          ["She deals with all the emails.", "Ella se ocupa de todos los correos."],
          ["I can't deal with this right now.", "Ahora mismo no puedo con esto."],
        ],
      },
      {
        text: "sort it out",
        meaning: "solucionarlo, arreglarlo",
        use: "Para un problema o un malentendido que hay que resolver.",
        examples: [
          ["Don't worry, we'll sort it out tomorrow.", "Tranquilo, lo arreglamos mañana."],
          ["They sorted out the problem quickly.", "Solucionaron el problema enseguida."],
        ],
      },
    ],
  },
  {
    slug: "the-broken-screen",
    level: "b1",
    genre: "Comedia",
    title: "The broken screen",
    titleEs: "La pantalla rota",
    place: "En una tienda de móviles",
    cast: [25, 12],
    lines: [
      [0, "Excuse me, my phone screen has cracked. Can it be repaired?", "Perdone, se me ha roto la pantalla del móvil. ¿Se puede reparar?"],
      [1, "Let me have a look. How did it happen?", "Déjeme verlo. ¿Cómo ha pasado?"],
      [0, "I was taking a selfie with my granddaughter and I dropped it.", "Me estaba haciendo un selfi con mi nieta y se me cayó."],
      [1, "It can be fixed, but it'll take a couple of days.", "Se puede arreglar, pero tardará un par de días."],
      [0, "A couple of days? But I won't be able to see my messages!", "¿Un par de días? ¡Pero no podré ver mis mensajes!"],
      [1, "We can lend you a phone in the meantime, if you like.", "Mientras tanto le podemos prestar un móvil, si quiere."],
      [0, "That would be great. Is it as good as mine?", "Eso sería genial. ¿Es tan bueno como el mío?"],
      [1, "Actually, it's a newer model. You might not want yours back!", "De hecho, es un modelo más nuevo. ¡A lo mejor ya no quiere el suyo!"],
    ],
    expressions: [
      {
        text: "Let me have a look",
        meaning: "Déjame verlo / Déjeme echar un vistazo",
        use: "Para ofrecerte a mirar algo antes de opinar.",
        examples: [
          ["Your bike's making a noise? Let me have a look.", "¿Tu bici hace ruido? Déjame verla."],
          ["Let me have a look at your homework.", "Déjame echar un vistazo a tus deberes."],
        ],
      },
      {
        text: "a couple of",
        meaning: "un par de",
        use: "Para dos o unos pocos, sin ser exacto.",
        examples: [
          ["I'll be back in a couple of minutes.", "Vuelvo en un par de minutos."],
          ["We met a couple of years ago.", "Nos conocimos hace un par de años."],
        ],
      },
      {
        text: "in the meantime",
        meaning: "mientras tanto",
        use: "Para lo que pasa mientras esperas otra cosa.",
        examples: [
          ["Dinner's in an hour. In the meantime, have an apple.", "La cena es en una hora. Mientras tanto, cómete una manzana."],
          ["The bus is late. In the meantime, let's get a coffee.", "El autobús viene tarde. Mientras tanto, vamos a por un café."],
        ],
      },
    ],
  },
  {
    slug: "the-sprained-ankle",
    level: "b1",
    genre: "Vida diaria",
    title: "The sprained ankle",
    titleEs: "El tobillo torcido",
    place: "En el centro de salud",
    cast: [24, 9],
    lines: [
      [1, "Good morning. What seems to be the problem?", "Buenos días. ¿Qué le pasa?"],
      [0, "I twisted my ankle playing basketball, and it's really swollen.", "Me torcí el tobillo jugando al baloncesto y está muy hinchado."],
      [1, "Can you put any weight on it?", "¿Puede apoyarlo?"],
      [0, "A little, but it hurts when I walk.", "Un poco, pero me duele al andar."],
      [1, "It doesn't look broken. I think it's just a sprain.", "No parece roto. Creo que es solo un esguince."],
      [0, "Phew! When can I play again? We've got a match on Saturday.", "¡Uf! ¿Cuándo podré volver a jugar? Tenemos partido el sábado."],
      [1, "Not this week, I'm afraid. Rest it and put some ice on it twice a day.", "Esta semana no, me temo. Descanse y póngase hielo dos veces al día."],
      [0, "OK. I'll cheer from the bench, then.", "Vale. Entonces animaré desde el banquillo."],
    ],
    expressions: [
      {
        text: "What seems to be the problem?",
        meaning: "¿Qué le pasa? / ¿Cuál es el problema?",
        use: "Lo dicen los médicos y en atención al cliente para empezar.",
        examples: [
          ["Good morning. What seems to be the problem?", "Buenos días. ¿Qué le pasa?"],
          ["What seems to be the problem with your car?", "¿Qué le pasa a su coche?"],
        ],
      },
      {
        text: "put any weight on it",
        meaning: "apoyarlo (el pie, la pierna)",
        use: "Para saber si puedes cargar el peso sobre una parte del cuerpo.",
        examples: [
          ["I can't put any weight on my left foot.", "No puedo apoyar el pie izquierdo."],
          ["Try to put some weight on it slowly.", "Intenta apoyarlo poco a poco."],
        ],
      },
      {
        text: "I'm afraid",
        meaning: "me temo, lo siento",
        use: "Para dar una mala noticia con educación.",
        examples: [
          ["I'm afraid the shop is closed.", "Me temo que la tienda está cerrada."],
          ["We've sold out, I'm afraid.", "Lo siento, se ha agotado."],
        ],
      },
    ],
  },
  {
    slug: "the-beach-clean-up",
    level: "b1",
    genre: "Medio ambiente",
    title: "The beach clean-up",
    titleEs: "Limpiando la playa",
    place: "En la playa, un sábado por la mañana",
    cast: [30, 5],
    lines: [
      [1, "I can't believe how much rubbish there is on this beach.", "No me puedo creer cuánta basura hay en esta playa."],
      [0, "I know. Most of it is plastic that comes in with the tide.", "Ya. Casi todo es plástico que trae la marea."],
      [1, "How many bags have we filled so far?", "¿Cuántas bolsas hemos llenado hasta ahora?"],
      [0, "Twelve, and it's only ten o'clock!", "Doce, ¡y solo son las diez!"],
      [1, "If everyone took their rubbish home, we wouldn't need to do this.", "Si todo el mundo se llevara su basura, no haríamos falta."],
      [0, "True. But at least the turtles will have a cleaner beach this summer.", "Es verdad. Pero al menos las tortugas tendrán una playa más limpia este verano."],
      [1, "Look, there's a whole shopping trolley over there!", "¡Mira, allí hay un carro de la compra entero!"],
      [0, "Right, let's get it out. I'll take one side, you take the other.", "Bueno, vamos a sacarlo. Yo cojo de un lado y tú del otro."],
    ],
    expressions: [
      {
        text: "so far",
        meaning: "hasta ahora",
        use: "Para lo que ha pasado hasta este momento, con present perfect.",
        examples: [
          ["How many pages have you read so far?", "¿Cuántas páginas has leído hasta ahora?"],
          ["So far, so good.", "De momento, todo bien."],
        ],
      },
      {
        text: "at least",
        meaning: "al menos",
        use: "Para ver el lado bueno de algo o dar un mínimo.",
        examples: [
          ["We lost, but at least we scored.", "Perdimos, pero al menos marcamos."],
          ["It takes at least an hour.", "Tarda como mínimo una hora."],
        ],
      },
      {
        text: "Right, let's",
        meaning: "Bueno, vamos a…",
        use: "Para pasar a la acción después de hablar.",
        examples: [
          ["Right, let's start the meeting.", "Bueno, empecemos la reunión."],
          ["Right, let's go home.", "Bueno, vámonos a casa."],
        ],
      },
    ],
  },
  {
    slug: "the-misunderstanding",
    level: "b1",
    genre: "Amistad",
    title: "The misunderstanding",
    titleEs: "El malentendido",
    place: "En el patio del instituto",
    cast: [31, 32],
    lines: [
      [1, "Lucy, why didn't you come to my party? I waited for ages.", "Lucy, ¿por qué no viniste a mi fiesta? Te esperé un montón."],
      [0, "What? Sara told me you'd cancelled it because you were ill!", "¿Qué? ¡Sara me dijo que la habías cancelado porque estabas malo!"],
      [1, "Ill? I wasn't ill. I said I was feeling a bit nervous about it.", "¿Malo? No estaba malo. Dije que estaba un poco nervioso por la fiesta."],
      [0, "Oh no. She must have misunderstood you.", "Oh, no. Debió de entenderte mal."],
      [1, "So you weren't avoiding me?", "¿Entonces no me estabas evitando?"],
      [0, "Of course not! I was looking forward to it all week.", "¡Claro que no! Llevaba toda la semana con ganas."],
      [1, "Phew. Then let's have a second party, just for us.", "Uf. Entonces hagamos una segunda fiesta, solo para nosotros."],
      [0, "Deal. And this time, I'll check with you, not with Sara!", "Trato hecho. ¡Y esta vez te preguntaré a ti, no a Sara!"],
    ],
    expressions: [
      {
        text: "for ages",
        meaning: "un montón de tiempo",
        use: "Para exagerar cuánto ha durado algo.",
        examples: [
          ["I haven't seen you for ages!", "¡Hace siglos que no te veo!"],
          ["We waited for ages at the doctor's.", "Esperamos muchísimo en el médico."],
        ],
      },
      {
        text: "looking forward to",
        meaning: "tener ganas de",
        use: "Para algo que te hace ilusión. Detrás va un nombre o -ing.",
        examples: [
          ["I'm looking forward to the holidays.", "Tengo ganas de que lleguen las vacaciones."],
          ["We're looking forward to seeing you.", "Tenemos ganas de verte."],
        ],
      },
      {
        text: "Deal",
        meaning: "Trato hecho",
        use: "Para aceptar una propuesta, de forma informal.",
        examples: [
          ["You cook, I wash up. Deal?", "Tú cocinas y yo friego. ¿Trato hecho?"],
          ["Deal! See you at six.", "¡Trato hecho! Nos vemos a las seis."],
        ],
      },
    ],
  },

  // Para llegar a unas 60 paradas (D-061)
  {
    slug: "sold-out",
    level: "b1",
    genre: "Ocio",
    title: "Sold out",
    titleEs: "Entradas agotadas",
    place: "En la taquilla de una sala de conciertos",
    cast: [19, 3],
    lines: [
      [0, "Hi, two tickets for tonight's concert, please.", "Hola, dos entradas para el concierto de esta noche, por favor."],
      [1, "I'm sorry, it's completely sold out.", "Lo siento, están totalmente agotadas."],
      [0, "Oh no, what a shame! We've come all the way from Burgos.", "¡Oh, no, qué pena! Venimos desde Burgos."],
      [1, "Hold on, let me check. Someone has just cancelled two seats.", "Espere, déjeme mirar. Alguien acaba de cancelar dos asientos."],
      [0, "Really? Where are they?", "¿En serio? ¿Dónde están?"],
      [1, "At the back, I'm afraid, and they're forty euros each.", "Al fondo, me temo, y cuestan cuarenta euros cada una."],
      [0, "That's a lot, but it's worth it. We'll take them!", "Es mucho, pero merece la pena. ¡Nos las quedamos!"],
    ],
    expressions: [
      {
        text: "what a shame",
        meaning: "qué pena",
        use: "Para lamentar algo que no ha salido bien.",
        examples: [
          ["You can't come? What a shame!", "¿No puedes venir? ¡Qué pena!"],
          ["What a shame it rained.", "Qué pena que lloviera."],
        ],
      },
      {
        text: "Hold on",
        meaning: "Espere, un momento",
        use: "Para pedir que esperen un poco mientras miras algo.",
        examples: [
          ["Hold on, I'll ask my mum.", "Espera, que le pregunto a mi madre."],
          ["Hold on a second, please.", "Un segundo, por favor."],
        ],
      },
      {
        text: "it's worth it",
        meaning: "merece la pena",
        use: "Para decir que algo compensa aunque cueste dinero o esfuerzo.",
        examples: [
          ["The climb is hard, but it's worth it.", "La subida es dura, pero merece la pena."],
          ["Is it worth it?", "¿Merece la pena?"],
        ],
      },
    ],
  },
  {
    slug: "the-flat-meeting",
    level: "b1",
    genre: "Vida diaria",
    title: "The flat meeting",
    titleEs: "La reunión del piso",
    place: "En el salón de un piso compartido",
    cast: [30, 17],
    lines: [
      [0, "Ajax, we need to talk about the kitchen. It's a mess again.", "Ajax, tenemos que hablar de la cocina. Otra vez está hecha un desastre."],
      [1, "I know, I know. I've been really busy with exams.", "Ya lo sé, ya lo sé. He estado muy liado con los exámenes."],
      [0, "We're all busy. It's not fair if I always clean up.", "Todos estamos liados. No es justo que siempre limpie yo."],
      [1, "You're right. What if we take turns?", "Tienes razón. ¿Y si nos turnamos?"],
      [0, "Good idea. I'll do this week, and you do next week.", "Buena idea. Yo hago esta semana y tú la que viene."],
      [1, "Fine. And I'll take out the rubbish every day, to make up for it.", "Vale. Y yo saco la basura todos los días, para compensar."],
      [0, "Deal. Let's write it on a list and put it on the fridge.", "Hecho. Vamos a escribirlo en una lista y a ponerla en la nevera."],
    ],
    expressions: [
      {
        text: "It's not fair",
        meaning: "No es justo",
        use: "Para quejarte de algo injusto.",
        examples: [
          ["It's not fair! He's got more than me.", "¡No es justo! Él tiene más que yo."],
          ["It's not fair to blame her.", "No es justo echarle la culpa a ella."],
        ],
      },
      {
        text: "take turns",
        meaning: "turnarse",
        use: "Para repartir una tarea por turnos.",
        examples: [
          ["Let's take turns to drive.", "Turnémonos para conducir."],
          ["The kids take turns on the swing.", "Los niños se turnan en el columpio."],
        ],
      },
      {
        text: "make up for it",
        meaning: "compensarlo",
        use: "Para ofrecer algo a cambio de un error o de un favor.",
        examples: [
          ["I missed your party, but I'll make up for it.", "Me perdí tu fiesta, pero te lo compensaré."],
          ["Let me make up for it with dinner.", "Déjame compensarte con una cena."],
        ],
      },
    ],
  },

  // ---------- B2 ----------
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
      [1, "Fair enough.", "Vale, me has convencido."],
      [0, "What happened?", "¿Qué pasó?"],
      [1, "I got carried away with the oven.", "Se me fue la mano con el horno."],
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
  // Zonas nuevas del mapa B2 (D-059)
  {
    slug: "the-pay-rise",
    level: "b2",
    genre: "Trabajo",
    title: "The pay rise",
    titleEs: "La subida de sueldo",
    place: "En el despacho de Geppetto",
    cast: [9, 10],
    lines: [
      [0, "Have you got a minute, Geppetto? There's something I'd like to discuss.", "¿Tienes un minuto, Geppetto? Hay algo que me gustaría comentar."],
      [1, "Of course, Amira. Take a seat.", "Claro, Amira. Siéntate."],
      [0, "I've been here for three years, and I've taken on a lot of extra work.", "Llevo tres años aquí y he asumido mucho trabajo extra."],
      [1, "That's true. You've been running the team since Clara left.", "Es verdad. Llevas el equipo desde que se fue Clara."],
      [0, "To be honest, I think my salary should reflect that.", "Sinceramente, creo que mi sueldo debería reflejarlo."],
      [1, "That's reasonable. Bear in mind that the budget is tight this year, though.", "Es razonable. Pero ten en cuenta que este año el presupuesto va justo."],
      [0, "I understand. Could we at least review it in the spring?", "Lo entiendo. ¿Podríamos al menos revisarlo en primavera?"],
      [1, "Leave it with me. I'll talk to the directors and get back to you.", "Déjalo en mis manos. Hablaré con la dirección y te digo algo."],
    ],
    expressions: [
      {
        text: "To be honest",
        meaning: "Sinceramente, la verdad",
        use: "Para decir lo que piensas de verdad, a veces algo que cuesta decir.",
        examples: [
          ["To be honest, I didn't like the film.", "La verdad, no me gustó la película."],
          ["To be honest, I'm a bit nervous.", "Sinceramente, estoy un poco nervioso."],
        ],
      },
      {
        text: "Bear in mind",
        meaning: "Ten en cuenta",
        use: "Para avisar de algo importante antes de decidir.",
        examples: [
          ["Bear in mind that the shop closes at eight.", "Ten en cuenta que la tienda cierra a las ocho."],
          ["Bear in mind it might rain.", "Ten en cuenta que puede llover."],
        ],
      },
      {
        text: "Leave it with me",
        meaning: "Déjalo en mis manos",
        use: "Para decir que tú te ocupas de algo y darás una respuesta.",
        examples: [
          ["I'm not sure if there are tickets. Leave it with me.", "No sé si quedan entradas. Déjalo en mis manos."],
          ["Leave it with me, I'll call them tomorrow.", "Déjamelo a mí, los llamo mañana."],
        ],
      },
    ],
  },
  {
    slug: "the-viral-video",
    level: "b2",
    genre: "Redes",
    title: "The viral video",
    titleEs: "El vídeo viral",
    place: "En el salón de casa",
    cast: [30, 12],
    lines: [
      [1, "Have you seen this? My video of the cat has gone viral!", "¿Has visto esto? ¡Mi vídeo del gato se ha hecho viral!"],
      [0, "Wow, two million views overnight. That's incredible.", "Hala, dos millones de visitas en una noche. Es increíble."],
      [1, "A news website wants to use it. They're offering me fifty pounds.", "Una web de noticias quiere usarlo. Me ofrecen cincuenta libras."],
      [0, "Hang on. Have you checked that it's a real website?", "Espera. ¿Has comprobado que es una web de verdad?"],
      [1, "Not really. They just sent me a link to fill in my bank details.", "La verdad es que no. Solo me han mandado un enlace para poner mis datos del banco."],
      [0, "That sounds fishy. I wouldn't click on it if I were you.", "Eso me huele mal. Yo en tu lugar no lo pulsaría."],
      [1, "You're right. It's too good to be true, isn't it?", "Tienes razón. Es demasiado bueno para ser verdad, ¿no?"],
      [0, "Exactly. Let's report it and enjoy the fame for free.", "Exacto. Vamos a denunciarlo y a disfrutar de la fama gratis."],
    ],
    expressions: [
      {
        text: "Hang on",
        meaning: "Espera, un momento",
        use: "Para frenar a alguien porque algo no te cuadra o necesitas un segundo.",
        examples: [
          ["Hang on, I'll get my coat.", "Espera, que cojo el abrigo."],
          ["Hang on, that's not what you said yesterday.", "Un momento, eso no es lo que dijiste ayer."],
        ],
      },
      {
        text: "sounds fishy",
        meaning: "huele mal, es sospechoso",
        use: "Para algo que parece un engaño o no termina de cuadrar.",
        examples: [
          ["A free phone? That sounds fishy.", "¿Un móvil gratis? Eso huele mal."],
          ["His excuse sounds a bit fishy to me.", "Su excusa me parece un poco sospechosa."],
        ],
      },
      {
        text: "too good to be true",
        meaning: "demasiado bueno para ser verdad",
        use: "Para una oferta o una noticia que parece imposible.",
        examples: [
          ["A week in Paris for 50 euros? It's too good to be true.", "¿Una semana en París por 50 euros? Es demasiado bueno para ser verdad."],
          ["The price seemed too good to be true, and it was.", "El precio parecía demasiado bueno para ser verdad, y lo era."],
        ],
      },
    ],
  },
  {
    slug: "too-much-work",
    level: "b2",
    genre: "Bienestar",
    title: "Too much work",
    titleEs: "Demasiado trabajo",
    place: "En un banco del parque",
    cast: [25, 22],
    lines: [
      [0, "You look exhausted, Watson. Is everything all right?", "Pareces agotado, Watson. ¿Va todo bien?"],
      [1, "Not really. I've been working twelve hours a day for weeks.", "La verdad es que no. Llevo semanas trabajando doce horas al día."],
      [0, "That's far too much. You'll burn out if you carry on like this.", "Eso es demasiado. Te vas a quemar si sigues así."],
      [1, "I know, but I find it hard to say no to my boss.", "Lo sé, pero me cuesta decirle que no a mi jefa."],
      [0, "Have you tried talking to her about it?", "¿Has probado a hablar con ella?"],
      [1, "Not yet. I'm worried she'll think I can't cope.", "Todavía no. Me preocupa que piense que no puedo con todo."],
      [0, "Your health comes first, you know.", "Tu salud es lo primero, ¿sabes?"],
      [1, "You're right. Maybe I should take some time off.", "Tienes razón. Igual debería cogerme unos días libres."],
      [0, "Good idea. Talk to her tomorrow and let me know how it goes.", "Buena idea. Habla con ella mañana y cuéntame qué tal."],
    ],
    expressions: [
      {
        text: "burn out",
        meaning: "quemarse, acabar agotado",
        use: "Para el cansancio extremo de trabajar o estudiar demasiado.",
        examples: [
          ["Teachers sometimes burn out at the end of the year.", "A veces los profes acaban quemados a final de curso."],
          ["Take breaks or you'll burn out.", "Descansa o te vas a quemar."],
        ],
      },
      {
        text: "comes first",
        meaning: "es lo primero",
        use: "Para decir qué es lo más importante.",
        examples: [
          ["For her, family always comes first.", "Para ella, la familia siempre es lo primero."],
          ["Safety comes first.", "La seguridad es lo primero."],
        ],
      },
      {
        text: "take some time off",
        meaning: "cogerse unos días libres",
        use: "Para descansar del trabajo o los estudios.",
        examples: [
          ["I'm going to take some time off in March.", "Me voy a coger unos días libres en marzo."],
          ["You need to take some time off.", "Necesitas tomarte unos días."],
        ],
      },
    ],
  },
  {
    slug: "the-leaking-roof",
    level: "b2",
    genre: "Vida diaria",
    title: "The leaking roof",
    titleEs: "El tejado que gotea",
    place: "En casa de Éowyn",
    cast: [27, 3],
    lines: [
      [1, "Morning, Éowyn! I hear you've got a problem with the roof.", "¡Buenos días, Éowyn! Me han dicho que tienes un problema con el tejado."],
      [0, "Yes, it's been leaking since the storm. There's water all over the kitchen.", "Sí, gotea desde la tormenta. Hay agua por toda la cocina."],
      [1, "Let me have a look. Hmm, a few tiles are missing.", "Déjame echar un vistazo. Mmm, faltan unas cuantas tejas."],
      [0, "Can you fix it today?", "¿Puedes arreglarlo hoy?"],
      [1, "I'm afraid not. I'll have to get some new tiles delivered first.", "Me temo que no. Primero tengo que pedir que me traigan tejas nuevas."],
      [0, "In that case, could you at least cover it with something?", "En ese caso, ¿podrías al menos taparlo con algo?"],
      [1, "Sure, I'll put a plastic sheet over it for now.", "Claro, de momento le pongo un plástico encima."],
      [0, "Thanks. While you're at it, could you check the chimney?", "Gracias. Ya que estás, ¿podrías mirar la chimenea?"],
    ],
    expressions: [
      {
        text: "I'm afraid not",
        meaning: "Me temo que no",
        use: "Para decir que no con educación.",
        examples: [
          ["Is there any cake left? I'm afraid not.", "¿Queda tarta? Me temo que no."],
          ["Can we change the date? I'm afraid not.", "¿Podemos cambiar la fecha? Me temo que no."],
        ],
      },
      {
        text: "In that case",
        meaning: "En ese caso",
        use: "Para cambiar de plan según lo que te acaban de decir.",
        examples: [
          ["It's raining. In that case, let's stay in.", "Está lloviendo. En ese caso, quedémonos en casa."],
          ["In that case, I'll call you tomorrow.", "En ese caso, te llamo mañana."],
        ],
      },
      {
        text: "While you're at it",
        meaning: "Ya que estás",
        use: "Para pedir algo más a alguien que ya está haciendo una tarea.",
        examples: [
          ["While you're at it, can you buy some bread?", "Ya que estás, ¿puedes comprar pan?"],
          ["Close the window, and while you're at it, turn off the light.", "Cierra la ventana y, ya que estás, apaga la luz."],
        ],
      },
    ],
  },
  {
    slug: "the-missing-cake",
    level: "b2",
    genre: "Misterio ligero",
    title: "The missing cake",
    titleEs: "La tarta desaparecida",
    place: "En la cocina de un piso compartido",
    cast: [19, 15],
    lines: [
      [1, "Sky, someone has eaten my cream cake! The whole thing!", "¡Sky, alguien se ha comido mi tarta de nata! ¡Entera!"],
      [0, "It can't have been me. I've been at the library all day.", "No he podido ser yo. He estado en la biblioteca todo el día."],
      [1, "Then it must have been Leo. He's always hungry.", "Entonces tiene que haber sido Leo. Siempre tiene hambre."],
      [0, "Don't jump to conclusions. He might have been out too.", "No saques conclusiones precipitadas. Puede que él también haya salido."],
      [1, "But there's cream all over the floor!", "¡Pero hay nata por todo el suelo!"],
      [0, "Wait a second. Are those paw prints?", "Espera un momento. ¿Eso son huellas de patas?"],
      [1, "Pixel! I should have closed the kitchen door.", "¡Pixel! Tendría que haber cerrado la puerta de la cocina."],
      [0, "Never mind. Let's make another one, you and me.", "No pasa nada. Hagamos otra, tú y yo."],
    ],
    expressions: [
      {
        text: "jump to conclusions",
        meaning: "sacar conclusiones precipitadas",
        use: "Para pedir que no se decida nada sin pruebas.",
        examples: [
          ["Let's not jump to conclusions until we know more.", "No saquemos conclusiones hasta saber más."],
          ["She always jumps to conclusions.", "Siempre saca conclusiones precipitadas."],
        ],
      },
      {
        text: "Wait a second",
        meaning: "Espera un momento",
        use: "Para pararte a mirar algo que acabas de notar.",
        examples: [
          ["Wait a second, where's my phone?", "Espera un momento, ¿dónde está mi móvil?"],
          ["Wait a second, I know that song!", "¡Espera, conozco esa canción!"],
        ],
      },
      {
        text: "Never mind",
        meaning: "No pasa nada, da igual",
        use: "Para quitarle importancia a un problema.",
        examples: [
          ["I forgot your book. Never mind, bring it tomorrow.", "Se me ha olvidado tu libro. No pasa nada, tráelo mañana."],
          ["Never mind, we'll get the next bus.", "Da igual, cogemos el siguiente autobús."],
        ],
      },
    ],
  },
  // Para llegar a unas 60 paradas (D-061)
  {
    slug: "the-book-club",
    level: "b2",
    genre: "Cultura",
    title: "The book club",
    titleEs: "El club de lectura",
    place: "En una cafetería, en el club de lectura",
    cast: [4, 12],
    lines: [
      [0, "So, Malik, what did you think of the novel?", "Bueno, Malik, ¿qué te pareció la novela?"],
      [1, "I loved it. I couldn't put it down, honestly.", "Me encantó. No podía dejar de leerla, de verdad."],
      [0, "Really? I found the plot rather slow at the beginning.", "¿En serio? A mí el argumento me pareció bastante lento al principio."],
      [1, "To be fair, the first fifty pages are a bit slow. But then it gets brilliant.", "Para ser justos, las primeras cincuenta páginas son algo lentas. Pero luego se pone genial."],
      [0, "And the ending? I thought it was far too predictable.", "¿Y el final? A mí me pareció demasiado previsible."],
      [1, "Predictable? I didn't see it coming at all!", "¿Previsible? ¡Yo no me lo esperaba para nada!"],
      [0, "Well, let's agree to disagree. Shall we choose next month's book?", "Bueno, aceptemos que no pensamos igual. ¿Elegimos el libro del mes que viene?"],
    ],
    expressions: [
      {
        text: "I couldn't put it down",
        meaning: "No podía dejar de leerlo",
        use: "Para un libro que engancha muchísimo.",
        examples: [
          ["It's so exciting that I couldn't put it down.", "Es tan emocionante que no podía dejarlo."],
          ["Have you read it? I couldn't put it down!", "¿Lo has leído? ¡No podía dejarlo!"],
        ],
      },
      {
        text: "To be fair",
        meaning: "Para ser justos, la verdad es que",
        use: "Para reconocer algo que da parte de razón al otro.",
        examples: [
          ["To be fair, he did apologise.", "Para ser justos, sí que pidió perdón."],
          ["To be fair, it was a difficult match.", "La verdad es que fue un partido difícil."],
        ],
      },
      {
        text: "agree to disagree",
        meaning: "aceptar que no se piensa igual",
        use: "Para cerrar una discusión sin enfadarse.",
        examples: [
          ["We'll never agree on football, so let's agree to disagree.", "En fútbol nunca vamos a estar de acuerdo, así que dejémoslo."],
          ["They agreed to disagree and went for dinner.", "Aceptaron que no pensaban igual y se fueron a cenar."],
        ],
      },
    ],
  },
  {
    slug: "the-final-whistle",
    level: "b2",
    genre: "Deporte",
    title: "The final whistle",
    titleEs: "El pitido final",
    place: "En el vestuario, después de la final",
    cast: [17, 9],
    lines: [
      [1, "Ajax, are you OK? You haven't said a word since the final whistle.", "Ajax, ¿estás bien? No has dicho ni una palabra desde el pitido final."],
      [0, "I'm absolutely gutted. We were so close.", "Estoy hecho polvo. Estuvimos tan cerca."],
      [1, "I know. But we were up against the best team in the league.", "Lo sé. Pero nos enfrentábamos al mejor equipo de la liga."],
      [0, "If I'd scored that penalty, we would have won.", "Si hubiera metido ese penalti, habríamos ganado."],
      [1, "Don't beat yourself up about it. Everyone misses sometimes.", "No te machaques por eso. Todo el mundo falla alguna vez."],
      [0, "I suppose you're right. It's just hard to accept.", "Supongo que tienes razón. Es que cuesta aceptarlo."],
      [1, "Come on, there's always next season. Let's go and celebrate getting to the final!", "Venga, siempre está la temporada que viene. ¡Vamos a celebrar que llegamos a la final!"],
    ],
    expressions: [
      {
        text: "gutted",
        meaning: "hecho polvo, muy decepcionado",
        use: "Para una decepción muy grande. Es informal.",
        examples: [
          ["I was gutted when the concert was cancelled.", "Me quedé hecho polvo cuando cancelaron el concierto."],
          ["She's gutted about losing.", "Está muy decepcionada por haber perdido."],
        ],
      },
      {
        text: "up against",
        meaning: "enfrentarse a, tener delante",
        use: "Para un rival o una dificultad grande.",
        examples: [
          ["We're up against a very strong team.", "Nos enfrentamos a un equipo muy fuerte."],
          ["You're up against a lot of candidates.", "Compites con muchos candidatos."],
        ],
      },
      {
        text: "Don't beat yourself up",
        meaning: "No te machaques",
        use: "Para que alguien no se culpe demasiado.",
        examples: [
          ["Don't beat yourself up, it was an accident.", "No te machaques, fue un accidente."],
          ["Don't beat yourself up about one bad mark.", "No te machaques por una mala nota."],
        ],
      },
    ],
  },
  // ---------- C1 (D-068) ----------
  {
    slug: "the-board-meeting",
    level: "c1",
    genre: "Trabajo",
    title: "The board meeting",
    titleEs: "La reunión de dirección",
    place: "En una sala de reuniones con demasiadas sillas",
    cast: [12, 9],
    lines: [
      [0, "Before we start, could someone explain why the launch was delayed?", "Antes de empezar, ¿alguien podría explicar por qué se retrasó el lanzamiento?"],
      [1, "To cut a long story short, the supplier sent the wrong parts.", "Resumiendo mucho, el proveedor mandó las piezas equivocadas."],
      [0, "Fine. But let's make sure we're all on the same page from now on.", "Bien. Pero asegurémonos de que a partir de ahora estamos todos de acuerdo."],
      [1, "Then perhaps we should address the elephant in the room.", "Entonces quizá deberíamos hablar de lo que nadie se atreve a mencionar."],
      [0, "Which is?", "¿Que es…?"],
      [1, "The budget. We spent it all on the new logo.", "El presupuesto. Nos lo gastamos todo en el logo nuevo."],
    ],
    expressions: [
      {
        text: "To cut a long story short",
        meaning: "En resumen / Para no alargarme",
        use: "Para resumir una historia larga e ir al grano. Se dice antes del final.",
        examples: [
          ["To cut a long story short, we missed the plane.", "Resumiendo, perdimos el avión."],
          ["It's complicated, but to cut a long story short, he quit.", "Es complicado, pero en resumen, lo dejó."],
        ],
      },
      {
        text: "on the same page",
        meaning: "de acuerdo / en la misma onda",
        use: "Cuando todos entienden y quieren lo mismo. Muy usado en el trabajo.",
        examples: [
          ["Let's talk first so we're on the same page.", "Hablemos antes para estar de acuerdo."],
          ["We weren't on the same page at all.", "No estábamos nada de acuerdo."],
        ],
      },
      {
        text: "the elephant in the room",
        meaning: "el tema que todos evitan",
        use: "Un problema evidente del que nadie quiere hablar.",
        examples: [
          ["Nobody mentioned the elephant in the room: money.", "Nadie mencionó el tema que todos evitaban: el dinero."],
          ["His absence was the elephant in the room.", "Su ausencia era el tema tabú."],
        ],
      },
    ],
  },
  {
    slug: "the-tasting-menu",
    level: "c1",
    genre: "Comedia",
    title: "The tasting menu",
    titleEs: "El menú degustación",
    place: "En un restaurante muy elegante y muy caro",
    cast: [24, 22],
    lines: [
      [0, "Course number eleven: smoked foam on a bed of pine needles.", "Plato número once: espuma ahumada sobre un lecho de agujas de pino."],
      [1, "I'm sure it's an acquired taste. I just haven't acquired it yet.", "Seguro que es cuestión de acostumbrarse. Pero yo todavía no me he acostumbrado."],
      [0, "The reviews said this place was unforgettable.", "Las críticas decían que este sitio era inolvidable."],
      [1, "I'd take those reviews with a pinch of salt. Speaking of which, is there any salt?", "Yo no me fiaría mucho de esas críticas. Y hablando de sal, ¿hay sal?"],
      [0, "Maybe we bit off more than we could chew with fourteen courses.", "A lo mejor nos pasamos con lo de los catorce platos."],
      [1, "Chew? There's been nothing to chew since course two.", "¿Masticar? No hay nada que masticar desde el segundo plato."],
    ],
    expressions: [
      {
        text: "an acquired taste",
        meaning: "algo que hay que aprender a apreciar",
        use: "Para comidas, música o personas que no gustan a la primera.",
        examples: [
          ["Olives are an acquired taste.", "Las aceitunas no gustan a la primera."],
          ["Jazz was an acquired taste for me.", "El jazz me costó que me gustara."],
        ],
      },
      {
        text: "with a pinch of salt",
        meaning: "con reservas, sin creérselo del todo",
        use: "Con «take»: no fiarse del todo de algo que te dicen o lees.",
        examples: [
          ["Take his advice with a pinch of salt.", "No te fíes mucho de sus consejos."],
          ["I take online reviews with a pinch of salt.", "Las reseñas de internet me las creo a medias."],
        ],
      },
      {
        text: "bit off more than we could chew",
        meaning: "abarcar más de lo que se puede",
        use: "«Bite off more than you can chew»: comprometerse a demasiado.",
        examples: [
          ["I bit off more than I could chew with three jobs.", "Con tres trabajos, abarqué más de la cuenta."],
          ["Don't bite off more than you can chew.", "No te metas en más de lo que puedes hacer."],
        ],
      },
    ],
  },
  {
    slug: "clearing-the-air",
    level: "c1",
    genre: "Amistad",
    title: "Clearing the air",
    titleEs: "Aclarar las cosas",
    place: "En la cocina de un piso compartido",
    cast: [19, 26],
    lines: [
      [0, "Can we talk? I think we need to clear the air about last week.", "¿Podemos hablar? Creo que tenemos que aclarar lo de la semana pasada."],
      [1, "If this is about the cheese, I genuinely thought it was mine.", "Si es por el queso, de verdad que creía que era mío."],
      [0, "It had my name on it. In capital letters.", "Tenía mi nombre. En mayúsculas."],
      [1, "Fair enough. Can I at least get the benefit of the doubt? It was dark.", "Vale, es justo. ¿Me concedes al menos el beneficio de la duda? Estaba oscuro."],
      [0, "The fridge has a light, Finn.", "La nevera tiene luz, Finn."],
      [1, "Right. How about I buy you a new one and we bury the hatchet?", "Ya. ¿Qué tal si te compro otro y hacemos las paces?"],
    ],
    expressions: [
      {
        text: "clear the air",
        meaning: "aclarar las cosas, despejar el ambiente",
        use: "Hablar de un problema para acabar con la tensión.",
        examples: [
          ["A long chat helped to clear the air.", "Una larga charla ayudó a aclarar las cosas."],
          ["We need to clear the air before the trip.", "Tenemos que aclarar las cosas antes del viaje."],
        ],
      },
      {
        text: "the benefit of the doubt",
        meaning: "el beneficio de la duda",
        use: "Con «give»: creer a alguien aunque no estés seguro.",
        examples: [
          ["I'll give him the benefit of the doubt this time.", "Esta vez le concederé el beneficio de la duda."],
          ["She deserves the benefit of the doubt.", "Se merece el beneficio de la duda."],
        ],
      },
      {
        text: "bury the hatchet",
        meaning: "hacer las paces",
        use: "Olvidar una pelea y volver a llevarse bien. «Hatchet» es un hacha pequeña.",
        examples: [
          ["After years apart, the brothers buried the hatchet.", "Después de años sin hablarse, los hermanos hicieron las paces."],
          ["Let's bury the hatchet and move on.", "Hagamos las paces y pasemos página."],
        ],
      },
    ],
  },
  {
    slug: "the-debate-club",
    level: "c1",
    genre: "Instituto",
    title: "The debate club",
    titleEs: "El club de debate",
    place: "En un aula después de clase",
    cast: [31, 14],
    lines: [
      [0, "Today's motion: homework should be abolished. Nala, you're arguing against.", "La moción de hoy: habría que abolir los deberes. Nala, tú defiendes lo contrario."],
      [1, "But I hate homework! Fine, I'll play devil's advocate.", "¡Pero si odio los deberes! Vale, haré de abogada del diablo."],
      [0, "And no sitting on the fence. Pick a side and defend it.", "Y nada de quedarse en tierra de nadie. Elige un bando y defiéndelo."],
      [1, "Homework teaches discipline, independence and time management.", "Los deberes enseñan disciplina, autonomía y a organizarse el tiempo."],
      [0, "That's very convincing. Have you changed your mind?", "Muy convincente. ¿Has cambiado de opinión?"],
      [1, "Whether I believe it is a moot point. I still haven't done mine.", "Si me lo creo o no es discutible. Yo sigo sin hacer los míos."],
    ],
    expressions: [
      {
        text: "play devil's advocate",
        meaning: "hacer de abogado del diablo",
        use: "Defender la postura contraria para poner a prueba un argumento.",
        examples: [
          ["Let me play devil's advocate for a moment.", "Déjame hacer de abogado del diablo un momento."],
          ["She always plays devil's advocate in meetings.", "En las reuniones siempre hace de abogada del diablo."],
        ],
      },
      {
        text: "sitting on the fence",
        meaning: "no mojarse, quedarse en tierra de nadie",
        use: "«Sit on the fence»: no decidirse por ninguna de las dos posturas.",
        examples: [
          ["Stop sitting on the fence and tell us what you think.", "Deja de no mojarte y dinos qué piensas."],
          ["Politicians often sit on the fence.", "Los políticos a menudo no se mojan."],
        ],
      },
      {
        text: "a moot point",
        meaning: "algo discutible o que ya no importa",
        use: "Una cuestión sin respuesta clara o que ya no cambia nada.",
        examples: [
          ["Who started it is a moot point now.", "Quién empezó ya da igual."],
          ["Whether it's art is a moot point.", "Si es arte o no, es discutible."],
        ],
      },
    ],
  },
  // ---------- C2 (D-069), en el mapa «C1 o más» ----------
  {
    slug: "the-dinner-party",
    level: "c1",
    genre: "Comedia",
    title: "The dinner party",
    titleEs: "La cena con invitados",
    place: "En un comedor muy formal, después del postre",
    cast: [24, 12],
    lines: [
      [0, "So, how did you find the soufflé?", "Bueno, ¿qué te ha parecido el suflé?"],
      [1, "It was certainly… memorable. I don't think I'll ever forget it.", "Desde luego ha sido… memorable. Creo que nunca lo olvidaré."],
      [0, "You're too kind. I did leave it in the oven a tad too long.", "Eres muy amable. Puede que lo dejara un pelín de más en el horno."],
      [1, "Not at all. I've always had a soft spot for charcoal.", "Para nada. Siempre he tenido debilidad por el carbón."],
      [0, "I'll take that with a pinch of salt. Or was it too salty as well?", "Me lo tomaré con reservas. ¿O también estaba salado?"],
      [1, "Let's just say it was an experience I wouldn't have missed for the world.", "Digamos que ha sido una experiencia que no me habría perdido por nada del mundo."],
    ],
    expressions: [
      {
        text: "a tad",
        meaning: "un pelín, un poquito",
        use: "Suaviza algo negativo, a menudo con ironía: «a tad expensive» puede ser carísimo.",
        examples: [
          ["The music is a tad loud, don't you think?", "La música está un pelín alta, ¿no crees?"],
          ["I'm a tad tired after the trip.", "Estoy un poquito cansada después del viaje."],
        ],
      },
      {
        text: "a soft spot for",
        meaning: "debilidad por",
        use: "Con «have»: sentir cariño por alguien o algo, a veces sin razón.",
        examples: [
          ["She has a soft spot for old films.", "Tiene debilidad por las películas antiguas."],
          ["I've always had a soft spot for my little cousin.", "Siempre he tenido debilidad por mi primo pequeño."],
        ],
      },
      {
        text: "wouldn't have missed for the world",
        meaning: "no me lo habría perdido por nada",
        use: "Muy entusiasta, pero aquí se dice con ironía.",
        examples: [
          ["Your wedding? I wouldn't have missed it for the world.", "¿Tu boda? No me la habría perdido por nada."],
          ["The final was amazing. I wouldn't have missed it for the world.", "La final fue increíble. No me la habría perdido por nada."],
        ],
      },
    ],
  },
  {
    slug: "the-book-launch",
    level: "c1",
    genre: "Cultura",
    title: "The book launch",
    titleEs: "La presentación del libro",
    place: "En una librería llena de gente con copas de zumo",
    cast: [31, 22],
    lines: [
      [0, "Your critics say the novel is a thinly veiled portrait of your own family.", "Los críticos dicen que la novela es un retrato apenas disimulado de su propia familia."],
      [1, "Any resemblance to persons living or dead is purely coincidental. Officially.", "Cualquier parecido con personas vivas o muertas es pura coincidencia. Oficialmente."],
      [0, "Your aunt seems to think otherwise. She's been glaring at you all evening.", "Su tía parece pensar lo contrario. Lleva toda la tarde fulminándole con la mirada."],
      [1, "Ah. Then I'd better tread carefully and keep my distance from the drinks table.", "Ah. Entonces más vale que vaya con pies de plomo y me aleje de la mesa de las bebidas."],
      [0, "Is the ending autobiographical too?", "¿El final también es autobiográfico?"],
      [1, "If it were, I'd hardly be here signing copies. Read between the lines.", "Si lo fuera, difícilmente estaría aquí firmando ejemplares. Lea entre líneas."],
    ],
    expressions: [
      {
        text: "thinly veiled",
        meaning: "apenas disimulado",
        use: "Algo que se intenta ocultar, pero se nota mucho.",
        examples: [
          ["It was a thinly veiled threat.", "Era una amenaza apenas disimulada."],
          ["Her question was thinly veiled criticism.", "Su pregunta era una crítica apenas disimulada."],
        ],
      },
      {
        text: "tread carefully",
        meaning: "ir con pies de plomo",
        use: "Actuar con mucho cuidado en una situación delicada.",
        examples: [
          ["You'll need to tread carefully with your boss.", "Vas a tener que ir con pies de plomo con tu jefa."],
          ["The topic is sensitive, so tread carefully.", "El tema es delicado, así que ve con cuidado."],
        ],
      },
      {
        text: "Read between the lines",
        meaning: "Lee entre líneas",
        use: "Entender lo que no se dice directamente.",
        examples: [
          ["If you read between the lines, she's not happy.", "Si lees entre líneas, no está contenta."],
          ["The email is polite, but read between the lines.", "El correo es educado, pero lee entre líneas."],
        ],
      },
    ],
  },
];
