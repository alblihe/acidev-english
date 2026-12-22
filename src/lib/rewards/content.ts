import type { Zone } from "@/lib/journey/content";
import type { SceneLevel } from "@/lib/scenes/content";

/** Premios (D-050). Los dibujos salen de scripts/dibujos/premios.mjs. */

export const MEDALS: Record<Zone["id"], string> = {
  pueblo: "Medalla del Pueblo Hola",
  bosque: "Medalla del Bosque Susurro",
  playa: "Medalla de la Playa Eco",
  montana: "Medalla de la Montaña Ajá",
  castillo: "Medalla del Castillo",
  puerto: "Medalla del Puerto Ancla",
  granja: "Medalla de la Granja Muu",
  ciudad: "Medalla de la Ciudad Farol",
  lago: "Medalla del Lago Espejo",
  torre: "Medalla de la Torre del Búho",
};

export const CUPS: Record<SceneLevel, string> = {
  inicial: "Copa de bronce",
  a1_a2: "Copa de plata",
  b1: "Copa de oro",
  b2: "Copa de diamante",
  c1: "Copa de platino",
};

/** Los premios se entregan en inglés, con la traducción escondida. */
export const MEDALS_EN: Record<Zone["id"], { name: string; place: string }> = {
  pueblo: { name: "The Hello Town medal", place: "Hello Town" },
  bosque: { name: "The Whisper Wood medal", place: "Whisper Wood" },
  playa: { name: "The Echo Beach medal", place: "Echo Beach" },
  montana: { name: "The Aha Mountain medal", place: "Aha Mountain" },
  castillo: { name: "The Castle medal", place: "the Castle" },
  puerto: { name: "The Anchor Port medal", place: "Anchor Port" },
  granja: { name: "The Moo Farm medal", place: "Moo Farm" },
  ciudad: { name: "The Lantern City medal", place: "Lantern City" },
  lago: { name: "The Mirror Lake medal", place: "Mirror Lake" },
  torre: { name: "The Owl Tower medal", place: "Owl Tower" },
};

export const CUPS_EN: Record<SceneLevel, string> = {
  inicial: "The Bronze Cup",
  a1_a2: "The Silver Cup",
  b1: "The Gold Cup",
  b2: "The Diamond Cup",
  c1: "The Platinum Cup",
};

export type Treasure = { id: string; name: string; nameEn: string; en: string; es: string; example: string; exampleEs: string };

/** Lo que sale de los cofres, siempre en este orden. Al acabar, se vuelve a empezar. */
export const TREASURES: Treasure[] = [
  { id: "llave", name: "La llave", nameEn: "The key", en: "the key to success", es: "la clave del éxito", example: "Practice is the key to success.", exampleEs: "La práctica es la clave del éxito." },
  { id: "gema", name: "La gema", nameEn: "The gem", en: "a hidden gem", es: "una joya escondida", example: "This little café is a hidden gem.", exampleEs: "Esta cafetería es una joya escondida." },
  { id: "tarta", name: "La tarta", nameEn: "The cake", en: "a piece of cake", es: "pan comido", example: "The test was a piece of cake!", exampleEs: "¡El examen fue pan comido!" },
  { id: "estrella", name: "La estrella", nameEn: "The star", en: "a rising star", es: "alguien que promete mucho", example: "She's a rising star in the team.", exampleEs: "Es una de las promesas del equipo." },
  { id: "paraguas", name: "El paraguas", nameEn: "The umbrella", en: "save it for a rainy day", es: "guárdalo por si algún día hace falta", example: "Don't spend it all: save it for a rainy day.", exampleEs: "No te lo gastes todo: guarda algo por si hace falta." },
  { id: "manzana", name: "La manzana", nameEn: "The apple", en: "the apple of my eye", es: "la niña de mis ojos", example: "My little dog is the apple of my eye.", exampleEs: "Mi perrito es la niña de mis ojos." },
  { id: "nube", name: "La nube", nameEn: "The cloud", en: "on cloud nine", es: "en el séptimo cielo", example: "I passed! I'm on cloud nine.", exampleEs: "¡He aprobado! Estoy en el séptimo cielo." },
  { id: "huevo", name: "El huevo", nameEn: "The egg", en: "a good egg", es: "una buena persona", example: "You can trust Tom. He's a good egg.", exampleEs: "Puedes fiarte de Tom. Es una buena persona." },
  { id: "reloj", name: "El despertador", nameEn: "The alarm clock", en: "better late than never", es: "más vale tarde que nunca", example: "You're here! Better late than never.", exampleEs: "¡Ya estás aquí! Más vale tarde que nunca." },
  { id: "libro", name: "El libro", nameEn: "The book", en: "an open book", es: "un libro abierto", example: "I can't keep secrets: I'm an open book.", exampleEs: "No sé guardar secretos: soy un libro abierto." },
  { id: "brujula", name: "La brújula", nameEn: "The compass", en: "find your way", es: "encontrar el camino", example: "Don't worry, you'll find your way.", exampleEs: "No te preocupes, encontrarás el camino." },
  { id: "cohete", name: "El cohete", nameEn: "The rocket", en: "the sky's the limit", es: "no hay límites", example: "Keep learning: the sky's the limit!", exampleEs: "Sigue aprendiendo: ¡no hay límites!" },
];

/** Qué tesoro trae el cofre número `n` (el primero es el 1). */
export const treasureOf = (n: number) => TREASURES[(n - 1) % TREASURES.length];

/**
 * Frases de los avatares, escritas para la app: ninguna sale de una película ni
 * de un libro. No suponen el género de quien las lee. Van en
 * inglés, con su traducción. `avatar` es su número.
 */
type Phrase = [en: string, es: string];
export type Speaker = { avatar: number; hello: Phrase[]; prize: Phrase };

export const SPEAKERS: Speaker[] = [
  {
    avatar: 1, // Lemon
    hello: [
      ["If life gives you lemons… practise English with them!", "Si la vida te da limones… ¡practica inglés con ellos!"],
      ["I'm full of juice today. Shall we squeeze some English?", "Hoy vengo con mucho zumo. ¿Exprimimos un poco de inglés?"],
    ],
    prize: ["What a juicy prize! You earned it.", "¡Qué premio más jugoso! Te lo has ganado."],
  },
  {
    avatar: 3, // Thorin
    hello: [
      ["My beard grew little by little. So will your English.", "Mi barba creció poco a poco. Tu inglés, igual."],
      ["You cross a mountain step by step. And with a sandwich.", "Las montañas se cruzan pasito a pasito. Y con bocadillo."],
    ],
    prize: ["By my beard! This calls for a feast.", "¡Por mi barba! Eso merece un banquete."],
  },
  {
    avatar: 4, // Minerva
    hello: [
      ["Making mistakes is just exciting studying. Go on.", "Equivocarse es estudiar con emoción. Adelante."],
      ["You may make mistakes. You may not get bored.", "Te permito fallar. No te permito aburrirte."],
    ],
    prize: ["Excellent. And I don't say excellent every day.", "Excelente. Y yo no digo excelente todos los días."],
  },
  {
    avatar: 7, // Pixel
    hello: [
      ["Meow. That's «miau» in Spanish. See? We're both learning.", "«Meow». En español es «miau». ¿Ves? Los dos estamos aprendiendo."],
      ["I slept for sixteen hours so I could cheer you on today.", "He dormido dieciséis horas para poder animarte hoy."],
    ],
    prize: ["Purr-fect! I nearly clapped, but I have paws.", "Purr-fect! He estado a punto de aplaudir, pero tengo patas."],
  },
  {
    avatar: 10, // Geppetto
    hello: [
      ["With patience, you can carve wood. And irregular verbs.", "Con paciencia se talla la madera. Y los verbos irregulares."],
      ["There's no rough piece you can't sand down. Let's get to work!", "No hay pieza torcida que no se pueda lijar. ¡A trabajar!"],
    ],
    prize: ["A masterpiece, and you made it by hand.", "Una obra maestra, hecha por ti y a mano."],
  },
  {
    avatar: 13, // Beep
    hello: [
      ["Beep. Checking your progress… Result: you're awesome.", "Bip. Calculando tu progreso… Resultado: molas."],
      ["My battery is at 12%. Your energy is at 100%. Beep.", "Mi batería está al 12 %. Tus ganas, al 100 %. Bip."],
    ],
    prize: ["Beep beep. Error: too much joy in the system.", "Bip bip. Error: demasiada alegría en el sistema."],
  },
  {
    avatar: 18, // Toby
    hello: [
      ["You're back! You're back! You're back! Shall we play?", "¡Has vuelto! ¡Has vuelto! ¡Has vuelto! ¿Jugamos?"],
      ["I buried a word in the garden. Shall we look for it?", "He enterrado una palabra en el jardín. ¿La buscamos?"],
    ],
    prize: ["Woof! Woof! Sorry, I get excited.", "¡Guau! ¡Guau! Perdona, es que me emociono."],
  },
  {
    avatar: 22, // Watson
    hello: [
      ["I have a hunch: today you'll get more right than yesterday.", "Tengo una corazonada: hoy vas a acertar más que ayer."],
      ["The case of the missing word is waiting. Follow me.", "El caso de la palabra perdida te espera. Sígueme."],
    ],
    prize: ["Case closed. And with great style.", "Caso resuelto. Y con mucha elegancia."],
  },
  {
    avatar: 23, // Robin
    hello: [
      ["A fox's trick: five minutes today is better than an hour never.", "Un truco de zorro: cinco minutos hoy valen más que una hora nunca."],
      ["Shhh… The next stop is easier than it looks.", "Shhh… La próxima parada es más fácil de lo que parece."],
    ],
    prize: ["So clever! I couldn't do it better myself.", "¡Qué astucia! Ni yo lo habría hecho mejor."],
  },
  {
    avatar: 26, // Finn
    hello: [
      ["Hat on, ready to go. Shall we?", "Gorro puesto, ganas puestas. ¿Vamos?"],
      ["If today goes so-so, no worries: tomorrow will go a bit better.", "Si hoy sale regular, tranqui: mañana saldrá un poco mejor."],
    ],
    prize: ["Get in! Let's celebrate, hats on and all.", "¡Toma ya! Esto se celebra hasta con el gorro puesto."],
  },
  {
    avatar: 27, // Éowyn
    hello: [
      ["No irregular verb has ever beaten me. None will beat you.", "Ningún verbo irregular ha podido conmigo. Contigo tampoco podrá."],
      ["Raising your hand when you're not sure is brave, too.", "El valor también es levantar la mano cuando dudas."],
    ],
    prize: ["A victory worthy of a song.", "Una victoria digna de una canción."],
  },
  {
    avatar: 29, // Archie
    hello: [
      ["Hoo-hoo. Wisdom comes at night. And in the afternoon, too.", "Uh-uh. La sabiduría llega de noche. Y también por la tarde."],
      ["I've read a thousand books. They're full of people who started out knowing nothing.", "He leído mil libros. En todos salía gente que empezó sin saber."],
    ],
    prize: ["Hoo-hoo… hoo-hoo-hooray!", "Uh-uh… ¡uh-uh-hurra!"],
  },
  {
    avatar: 33, // Stardash
    hello: [
      ["The cape doesn't give you superpowers. Practice does.", "La capa no da superpoderes. Practicar, sí."],
      ["Quick! A sentence needs your help.", "¡Rápido! Una frase necesita tu ayuda."],
    ],
    prize: ["Mission complete! The whole city is clapping.", "¡Misión cumplida! La ciudad entera te aplaude."],
  },
  {
    avatar: 34, // Super Mint
    hello: [
      ["Fresh, minty and with a good accent. That's my motto.", "Frescura, menta y buen acento. Ese es mi lema."],
      ["My favourite supervillain is the “th”. Today we'll beat it.", "Mi supervillano favorito es el «th». Hoy le ganamos."],
    ],
    prize: ["How refreshing! I mean… how impressive!", "¡Refrescante! Digo… ¡impresionante!"],
  },
  {
    avatar: 35, // Bao
    hello: [
      ["First, bamboo. Then, English. After that, a nap.", "Primero, bambú. Después, inglés. Luego, siesta."],
      ["No rush. It takes me an hour to have breakfast.", "Sin prisa. Yo tardo una hora en desayunar."],
    ],
    prize: ["Here's a big bear hug for you. Ready? Done.", "Te daría un abrazo de oso. Considéralo dado."],
  },
  {
    avatar: 36, // Louie
    hello: [
      ["Branch by branch, you go far. Word by word, too.", "De rama en rama se llega lejos. De palabra en palabra, también."],
      ["One activity for a banana? OK, for two.", "¿Una actividad por un plátano? Vale, por dos."],
    ],
    prize: ["Ooh-ooh, ah-ah! That's \"well done\" in monkey.", "¡Uh, uh, ah, ah! Eso es «enhorabuena» en mono."],
  },
  {
    avatar: 37, // Dark Father
    hello: [
      ["I sense great power in your English. Keep it up!", "Noto mucha fuerza en tu inglés. ¡Sigue así!"],
      ["The dark side has «galletas». The English side has cookies. They're the same thing.", "El lado oscuro tiene galletas. El lado del inglés tiene cookies. Es lo mismo."],
      ["I'm breathing like this because I ran all the way to see you practise.", "Respiro así porque he venido corriendo a verte practicar."],
    ],
    prize: ["Impressive. My helmet is hiding a little tear.", "Impresionante. Mi casco oculta una lagrimita."],
  },
  {
    avatar: 38, // Luke Star
    hello: [
      ["Engines ready. Next destination: your next stop.", "Motores listos. Próximo destino: tu siguiente parada."],
      ["Even the best pilot once didn't know how to start the engine.", "Hasta el mejor piloto empezó sin saber dónde se arrancaba."],
    ],
    prize: ["A perfect landing! With sparks and everything.", "¡Aterrizaje perfecto! Con chispas y todo."],
  },
  {
    avatar: 39, // Princesa Star
    hello: [
      ["I don't need rescuing. I need you to practise for a bit.", "No necesito que me rescaten. Necesito que practiques un ratito."],
      ["Stars started out as dust, too. Shine.", "Las estrellas también empezaron siendo polvo. Brilla."],
    ],
    prize: ["From the whole galaxy: thank you, and well done!", "En nombre de toda la galaxia: ¡gracias y enhorabuena!"],
  },
  {
    avatar: 40, // Monstruo Peludo
    hello: [
      ["Grrraaau. Translation: I'm so happy to see you.", "Grrraaau. Traducción: me alegro mucho de verte."],
      ["I'm scary, but leaving it for tomorrow is scarier.", "Doy miedo, pero más miedo da dejarlo para mañana."],
    ],
    prize: ["GRAAAU! Don't worry, that's just my laugh.", "¡GRAAAU! Tranquilidad, es mi risa."],
  },
  {
    avatar: 41, // Arturito
    hello: [
      ["Beee, boop, beee. That means: on to the next stop!", "Piii, piu, piii. Es decir: ¡a por la siguiente parada!"],
      ["I roll slowly, but I always get there. Boop.", "Ruedo poco a poco, pero siempre llego. Piu."],
    ],
    prize: ["Pew, pew, peeew! There are no words for this much joy.", "¡Piu, piu, piuuu! No hay traducción para tanta alegría."],
  },
  {
    avatar: 42, // Robot Dorado
    hello: [
      ["I speak so many languages, and I was nervous at the start of every one.", "Domino muchísimos idiomas y en todos me puse nervioso al empezar."],
      ["I've worked out the chances of you learning something today. They're extremely high.", "He calculado las probabilidades de que hoy aprendas algo. Son altísimas."],
    ],
    prize: ["Good heavens! I'm blushing, and I'm made of metal.", "¡Cielos! Me he ruborizado, y eso que soy de metal."],
  },
];
