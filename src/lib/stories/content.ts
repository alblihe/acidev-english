import type { Scene, SceneLevel } from "@/lib/scenes/content";

/**
 * Historias (D-065): cuentos cortos escritos para la app, con un narrador y un
 * personaje, y preguntas por el camino. El slug se guarda: no se cambia. Este
 * archivo lleva las soluciones, así que solo lo importa el servidor; al
 * navegador llega lo que devuelve `storyView`.
 */

type Check = {
  /** La pregunta sale después de esta frase. */
  after: number;
  en: string;
  es: string;
  options: [string, string, string];
  answer: 0 | 1 | 2;
  why: string;
};

export type Story = {
  slug: string;
  level: SceneLevel;
  title: string;
  titleEs: string;
  /** Lo que se cuenta antes de empezar, en español. */
  intro: string;
  /** Narrador (0) y personaje (1): números de avatar con voces distintas. */
  cast: [number, number];
  /** Nombre del personaje que habla. */
  character: string;
  lines: Scene["lines"];
  checks: Check[];
};

export const STORIES: Story[] = [
  // ---------- Muy sencilla ----------
  {
    slug: "historia-lost-teddy",
    level: "inicial",
    title: "The Lost Teddy",
    titleEs: "El osito perdido",
    intro: "Dorothy no encuentra su osito de peluche antes de dormir.",
    cast: [24, 2],
    character: "Dorothy",
    lines: [
      [
        0,
        "It is night. Dorothy is in her bedroom.",
        "Es de noche. Dorothy está en su habitación.",
      ],
      [
        1,
        "Where is my teddy? I can't sleep without him!",
        "¿Dónde está mi osito? ¡No puedo dormir sin él!",
      ],
      [
        0,
        "Her teddy is small and brown. His name is Bobo.",
        "Su osito es pequeño y marrón. Se llama Bobo.",
      ],
      [1, "Is he under the bed? No, he isn't.", "¿Está debajo de la cama? No."],
      [
        0,
        "Dorothy looks in the box of toys.",
        "Dorothy mira en la caja de los juguetes.",
      ],
      [
        1,
        "There's a ball, a car and a doll. But no Bobo!",
        "Hay una pelota, un coche y una muñeca. ¡Pero no está Bobo!",
      ],
      [
        0,
        "She goes to the kitchen. Mum is there.",
        "Va a la cocina. Allí está mamá.",
      ],
      [1, "Mum, have you got Bobo?", "Mamá, ¿tienes a Bobo?"],
      [
        0,
        "Mum smiles and opens the washing machine.",
        "Mamá sonríe y abre la lavadora.",
      ],
      [1, "Bobo! You are wet!", "¡Bobo! ¡Estás mojado!"],
      [
        0,
        "Bobo is clean now, but he is very wet.",
        "Ahora Bobo está limpio, pero está muy mojado.",
      ],
      [
        0,
        "Mum puts Bobo near the warm radiator.",
        "Mamá pone a Bobo cerca del radiador caliente.",
      ],
      [
        1,
        "Good night, Bobo. See you in the morning!",
        "Buenas noches, Bobo. ¡Hasta mañana!",
      ],
      [
        0,
        "In the morning, Bobo is dry and soft.",
        "Por la mañana, Bobo está seco y suave.",
      ],
      [1, "Hooray! Now we can play!", "¡Bien! ¡Ahora podemos jugar!"],
    ],
    checks: [
      {
        after: 2,
        en: "What colour is the teddy?",
        es: "¿De qué color es el osito?",
        options: ["Brown", "White", "Black"],
        answer: 0,
        why: "«His teddy is small and brown»: «brown» es marrón.",
      },
      {
        after: 5,
        en: "Is Bobo in the box of toys?",
        es: "¿Está Bobo en la caja de los juguetes?",
        options: ["Yes, he is.", "No, he isn't.", "Yes, with the doll."],
        answer: 1,
        why: "Dorothy ve una pelota, un coche y una muñeca, «but no Bobo»: Bobo no está.",
      },
      {
        after: 9,
        en: "Where is Bobo?",
        es: "¿Dónde está Bobo?",
        options: ["In the bedroom", "Under the bed", "In the washing machine"],
        answer: 2,
        why: "Mamá abre la lavadora («washing machine») y allí está Bobo, mojado.",
      },
      {
        after: 14,
        en: "How is Bobo in the morning?",
        es: "¿Cómo está Bobo por la mañana?",
        options: ["Wet", "Dry and soft", "Dirty"],
        answer: 1,
        why: "«Bobo is dry and soft»: seco («dry») y suave («soft»).",
      },
    ],
  },
  {
    slug: "historia-rainy-day",
    level: "inicial",
    title: "A Rainy Day",
    titleEs: "Un día de lluvia",
    intro: "Charlie quiere ir al parque, pero llueve mucho.",
    cast: [24, 28],
    character: "Charlie",
    lines: [
      [
        0,
        "It is Saturday. Charlie wakes up early.",
        "Es sábado. Charlie se despierta pronto.",
      ],
      [
        1,
        "Yes! Today I can go to the park!",
        "¡Bien! ¡Hoy puedo ir al parque!",
      ],
      [
        0,
        "Charlie opens the window. Oh no! It's raining.",
        "Charlie abre la ventana. ¡Oh, no! Está lloviendo.",
      ],
      [
        1,
        "I don't like rain. I'm sad.",
        "No me gusta la lluvia. Estoy triste.",
      ],
      [0, "Grandma has an idea.", "La abuela tiene una idea."],
      [
        0,
        "She gives Charlie a big yellow umbrella and red boots.",
        "Le da a Charlie un paraguas amarillo grande y unas botas rojas.",
      ],
      [1, "Can I jump in the puddles?", "¿Puedo saltar en los charcos?"],
      [0, "Grandma laughs. Yes, you can!", "La abuela se ríe. ¡Sí, puedes!"],
      [0, "Charlie and Grandma go outside.", "Charlie y la abuela salen."],
      [1, "Splash! Splash! This is fun!", "¡Chof! ¡Chof! ¡Qué divertido!"],
      [
        0,
        "They see a little frog in the grass.",
        "Ven una ranita en la hierba.",
      ],
      [
        1,
        "Look, Grandma! The frog likes the rain too!",
        "¡Mira, abuela! ¡A la rana también le gusta la lluvia!",
      ],
      [
        0,
        "At home, they drink hot chocolate.",
        "En casa, beben chocolate caliente.",
      ],
      [1, "I love rainy days now!", "¡Ahora me encantan los días de lluvia!"],
    ],
    checks: [
      {
        after: 3,
        en: "What's the weather like?",
        es: "¿Qué tiempo hace?",
        options: ["It's sunny.", "It's raining.", "It's snowing."],
        answer: 1,
        why: "«It's raining» quiere decir que está lloviendo.",
      },
      {
        after: 5,
        en: "What colour is the umbrella?",
        es: "¿De qué color es el paraguas?",
        options: ["Yellow", "Red", "Blue"],
        answer: 0,
        why: "Es un paraguas amarillo («yellow umbrella»). Las botas son rojas («red boots»).",
      },
      {
        after: 11,
        en: "What animal do they see?",
        es: "¿Qué animal ven?",
        options: ["A dog", "A bird", "A frog"],
        answer: 2,
        why: "«A little frog» es una ranita.",
      },
      {
        after: 13,
        en: "How does Charlie feel at the end?",
        es: "¿Cómo se siente Charlie al final?",
        options: ["Sad", "Happy", "Angry"],
        answer: 1,
        why: "Al principio está triste, pero al final dice «I love rainy days now!»: está contento.",
      },
    ],
  },

  // ---------- A1–A2 ----------
  {
    slug: "historia-wrong-bus",
    level: "a1_a2",
    title: "The Wrong Bus",
    titleEs: "El autobús equivocado",
    intro: "Finn va a casa de su amigo por primera vez en autobús, solo.",
    cast: [31, 26],
    character: "Finn",
    lines: [
      [
        0,
        "Finn is thirteen. Today he is going to his friend Leo's house by bus, alone.",
        "Finn tiene trece años. Hoy va a casa de su amigo Leo en autobús, solo.",
      ],
      [1, "Number 12, number 12… There it is!", "El 12, el 12… ¡Ahí está!"],
      [
        0,
        "He gets on the bus and sits by the window. He listens to music and looks at his phone.",
        "Sube al autobús y se sienta junto a la ventana. Escucha música y mira el móvil.",
      ],
      [
        0,
        "Twenty minutes later, he looks outside. There are fields and cows.",
        "Veinte minutos después, mira fuera. Hay campos y vacas.",
      ],
      [
        1,
        "Cows? Leo lives in the city centre!",
        "¿Vacas? ¡Leo vive en el centro!",
      ],
      [0, "Finn walks to the driver.", "Finn va hacia el conductor."],
      [1, "Excuse me, is this the number 12?", "Perdone, ¿este es el 12?"],
      [
        0,
        "The driver shakes his head. This is the 21, to the farm park.",
        "El conductor niega con la cabeza. Este es el 21, al parque de la granja.",
      ],
      [
        1,
        "Oh no! I took the wrong bus. What should I do?",
        "¡Oh, no! He cogido el autobús equivocado. ¿Qué hago?",
      ],
      [
        0,
        "The driver is kind. He tells Finn to get off at the next stop and wait for the bus back.",
        "El conductor es amable. Le dice a Finn que se baje en la siguiente parada y espere al autobús de vuelta.",
      ],
      [0, "Finn calls Leo.", "Finn llama a Leo."],
      [
        1,
        "I'm going to be late. I'm at a farm!",
        "Voy a llegar tarde. ¡Estoy en una granja!",
      ],
      [
        0,
        "Leo laughs. Then he has a great idea: he and his dad drive to the farm park.",
        "Leo se ríe. Luego tiene una idea genial: él y su padre van en coche al parque de la granja.",
      ],
      [
        0,
        "The boys feed the goats and eat ice cream.",
        "Los chicos dan de comer a las cabras y toman un helado.",
      ],
      [1, "This is the best mistake ever!", "¡Es el mejor error de mi vida!"],
      [
        0,
        "On the way home, Finn checks the number twice. It's a 12.",
        "De camino a casa, Finn comprueba el número dos veces. Es el 12.",
      ],
    ],
    checks: [
      {
        after: 1,
        en: "Which bus does Finn need?",
        es: "¿Qué autobús necesita Finn?",
        options: ["Number 12", "Number 21", "Number 2"],
        answer: 0,
        why: "Busca el «number 12». El 21 es el que coge por error.",
      },
      {
        after: 4,
        en: "Why is Finn surprised?",
        es: "¿Por qué se sorprende Finn?",
        options: [
          "The bus is full.",
          "He sees cows, but Leo lives in the city.",
          "His phone has no battery.",
        ],
        answer: 1,
        why: "Ve campos y vacas, pero Leo vive en el centro: algo va mal.",
      },
      {
        after: 9,
        en: "What does the driver tell Finn to do?",
        es: "¿Qué le dice el conductor que haga?",
        options: [
          "Stay on the bus",
          "Walk to the city",
          "Get off and wait for the bus back",
        ],
        answer: 2,
        why: "«Get off at the next stop and wait for the bus back»: bajarse y esperar el de vuelta.",
      },
      {
        after: 14,
        en: "Why is it «the best mistake ever»?",
        es: "¿Por qué es «el mejor error»?",
        options: [
          "Leo comes and they have fun at the farm.",
          "The bus is free.",
          "Finn finds money.",
        ],
        answer: 0,
        why: "Leo y su padre van a la granja y se lo pasan genial con las cabras y el helado.",
      },
    ],
  },
  {
    slug: "historia-cake-competition",
    level: "a1_a2",
    title: "The Cake Competition",
    titleEs: "El concurso de tartas",
    intro: "Amira se presenta a un concurso de tartas en su pueblo.",
    cast: [24, 9],
    character: "Amira",
    lines: [
      [
        0,
        "Every summer, there is a cake competition in Amira's village.",
        "Cada verano hay un concurso de tartas en el pueblo de Amira.",
      ],
      [
        1,
        "This year I'm going to win. I'm going to make a lemon cake!",
        "Este año voy a ganar. ¡Voy a hacer una tarta de limón!",
      ],
      [
        0,
        "On Friday evening, she starts. She needs flour, eggs, sugar, butter and three lemons.",
        "El viernes por la tarde empieza. Necesita harina, huevos, azúcar, mantequilla y tres limones.",
      ],
      [1, "Oh no, we haven't got any lemons!", "¡Oh, no, no tenemos limones!"],
      [
        0,
        "The shop is closed. Amira knocks on her neighbour's door.",
        "La tienda está cerrada. Amira llama a la puerta de su vecino.",
      ],
      [
        0,
        "Mr Patel has a lemon tree in his garden. He gives her five lemons.",
        "El señor Patel tiene un limonero en su jardín. Le da cinco limones.",
      ],
      [
        1,
        "Thank you so much! I'll bring you a piece of cake.",
        "¡Muchísimas gracias! Le traeré un trozo de tarta.",
      ],
      [
        0,
        "The cake goes in the oven for forty minutes. The kitchen smells wonderful.",
        "La tarta va al horno cuarenta minutos. La cocina huele de maravilla.",
      ],
      [
        0,
        "But Amira's little brother is hungry. He takes a big piece before the competition!",
        "Pero el hermano pequeño de Amira tiene hambre. ¡Coge un trozo grande antes del concurso!",
      ],
      [1, "Sami! That was for the judges!", "¡Sami! ¡Eso era para el jurado!"],
      [
        0,
        "There is no time to make another cake. Amira has an idea.",
        "No hay tiempo para hacer otra tarta. Amira tiene una idea.",
      ],
      [
        0,
        "She cuts the cake into small squares and puts a lemon slice on each one.",
        "Corta la tarta en cuadraditos y pone una rodaja de limón en cada uno.",
      ],
      [
        0,
        "The judges love the idea. Amira doesn't win first prize, but she wins the prize for the most creative cake.",
        "Al jurado le encanta la idea. Amira no gana el primer premio, pero gana el premio a la tarta más creativa.",
      ],
      [
        1,
        "And Mr Patel gets two pieces!",
        "¡Y el señor Patel se lleva dos trozos!",
      ],
    ],
    checks: [
      {
        after: 3,
        en: "What's the problem?",
        es: "¿Cuál es el problema?",
        options: [
          "There are no eggs.",
          "There are no lemons.",
          "The oven is broken.",
        ],
        answer: 1,
        why: "«We haven't got any lemons»: no tienen limones.",
      },
      {
        after: 6,
        en: "Where do the lemons come from?",
        es: "¿De dónde salen los limones?",
        options: ["From a shop", "From Mr Patel's tree", "From Amira's garden"],
        answer: 1,
        why: "El vecino, el señor Patel, tiene un limonero («lemon tree») y le da cinco.",
      },
      {
        after: 9,
        en: "What does Sami do?",
        es: "¿Qué hace Sami?",
        options: [
          "He eats a piece of the cake.",
          "He burns the cake.",
          "He buys a new cake.",
        ],
        answer: 0,
        why: "Su hermano tiene hambre y «takes a big piece»: se come un trozo grande.",
      },
      {
        after: 12,
        en: "Which prize does Amira win?",
        es: "¿Qué premio gana Amira?",
        options: ["First prize", "No prize", "The most creative cake"],
        answer: 2,
        why: "No gana el primero, pero sí el de la tarta más creativa («the most creative cake»).",
      },
    ],
  },

  // ---------- B1 ----------
  {
    slug: "historia-mysterious-neighbour",
    level: "b1",
    title: "The Mysterious Neighbour",
    titleEs: "El vecino misterioso",
    intro:
      "Watson se fija en que su nuevo vecino hace cosas muy raras por la noche.",
    cast: [31, 22],
    character: "Watson",
    lines: [
      [
        0,
        "When Mr Green moved into the flat next door, Watson noticed something strange.",
        "Cuando el señor Green se mudó al piso de al lado, Watson notó algo raro.",
      ],
      [
        1,
        "He never goes out during the day. And every night at midnight, I hear him hammering.",
        "Nunca sale de día. Y todas las noches a medianoche le oigo dar martillazos.",
      ],
      [
        0,
        "Watson started keeping notes in a little notebook, like a real detective.",
        "Watson empezó a tomar notas en una libretita, como un detective de verdad.",
      ],
      [
        1,
        "Monday: hammering. Tuesday: a strange smell of paint. Wednesday: a huge box delivered.",
        "Lunes: martillazos. Martes: un olor raro a pintura. Miércoles: entregan una caja enorme.",
      ],
      [
        0,
        "On Thursday, Watson met Mr Green on the stairs. He was carrying a long piece of wood.",
        "El jueves, Watson se encontró con el señor Green en la escalera. Llevaba un tablón largo.",
      ],
      [
        1,
        "Good evening! Are you doing some work in your flat?",
        "¡Buenas noches! ¿Está haciendo obras en su piso?",
      ],
      [
        0,
        "Mr Green looked nervous and said he was just fixing a shelf. Then he hurried inside.",
        "El señor Green pareció nervioso y dijo que solo estaba arreglando una balda. Luego entró deprisa.",
      ],
      [
        1,
        "A shelf? Nobody needs a huge box and paint for a shelf.",
        "¿Una balda? Nadie necesita una caja enorme y pintura para una balda.",
      ],
      [
        0,
        "Watson told his sister, who laughed at him. You've been reading too many crime novels, she said.",
        "Watson se lo contó a su hermana, que se rio de él. «Has leído demasiadas novelas policiacas», le dijo.",
      ],
      [
        0,
        "On Saturday, there was a knock at Watson's door. It was Mr Green, holding a poster.",
        "El sábado llamaron a la puerta de Watson. Era el señor Green, con un cartel en la mano.",
      ],
      [
        0,
        "The poster said: Puppet theatre for children. Saturday, 6 pm, in the community garden.",
        "El cartel decía: «Teatro de marionetas para niños. Sábado, a las seis, en el huerto comunitario».",
      ],
      [
        1,
        "So that's what you were building! A theatre!",
        "¡Así que eso es lo que construía! ¡Un teatro!",
      ],
      [
        0,
        "Mr Green explained that he works as a night nurse, so he sleeps during the day. Building puppets helps him relax.",
        "El señor Green explicó que trabaja de enfermero de noche, así que duerme de día. Construir marionetas le ayuda a relajarse.",
      ],
      [
        0,
        "He apologised for the noise and asked Watson if he wanted to help with the show.",
        "Se disculpó por el ruido y le preguntó a Watson si quería ayudar con la función.",
      ],
      [
        1,
        "I'd love to! But maybe we could do the hammering before midnight?",
        "¡Me encantaría! Pero ¿quizá podríamos dar los martillazos antes de medianoche?",
      ],
      [
        0,
        "That evening, Watson did the voice of a dragon. The children loved it, and he finally closed his notebook.",
        "Esa tarde, Watson puso la voz de un dragón. A los niños les encantó, y por fin cerró su libreta.",
      ],
    ],
    checks: [
      {
        after: 1,
        en: "What does Watson find strange?",
        es: "¿Qué le parece raro a Watson?",
        options: [
          "His neighbour is very loud during the day.",
          "His neighbour never goes out by day and hammers at night.",
          "His neighbour has a dog.",
        ],
        answer: 1,
        why: "«He never goes out during the day» y oye martillazos a medianoche.",
      },
      {
        after: 6,
        en: "What does Mr Green say he is doing?",
        es: "¿Qué dice el señor Green que está haciendo?",
        options: ["Fixing a shelf", "Painting the stairs", "Moving house"],
        answer: 0,
        why: "Dice que solo está arreglando una balda: «just fixing a shelf».",
      },
      {
        after: 8,
        en: "What does Watson's sister think?",
        es: "¿Qué piensa la hermana de Watson?",
        options: [
          "That Mr Green is dangerous",
          "That Watson should call the police",
          "That Watson imagines things because of the books he reads",
        ],
        answer: 2,
        why: "Se ríe y le dice que ha leído demasiadas novelas policiacas.",
      },
      {
        after: 12,
        en: "Why does Mr Green sleep during the day?",
        es: "¿Por qué duerme de día el señor Green?",
        options: [
          "He is ill.",
          "He works at night as a nurse.",
          "He doesn't like the sun.",
        ],
        answer: 1,
        why: "«He works as a night nurse»: trabaja de enfermero por la noche.",
      },
    ],
  },
  {
    slug: "historia-lost-in-translation",
    level: "b1",
    title: "Lost in Translation",
    titleEs: "Perdida en la traducción",
    intro:
      "Sky pasa un mes en Londres con una familia y se lía con algunas palabras.",
    cast: [24, 19],
    character: "Sky",
    lines: [
      [
        0,
        "Sky arrived in London to spend a month with the Wilsons and improve their English.",
        "Sky llegó a Londres para pasar un mes con los Wilson y mejorar su inglés.",
      ],
      [
        1,
        "My English is quite good. What could possibly go wrong?",
        "Mi inglés es bastante bueno. ¿Qué podría salir mal?",
      ],
      [
        0,
        "On the first evening, Mrs Wilson asked if Sky was embarrassed about being so far from home.",
        "La primera noche, la señora Wilson preguntó si a Sky le daba vergüenza estar tan lejos de casa.",
      ],
      [
        1,
        "No, I'm not embarrassed… I don't think I'm pregnant either!",
        "No, no estoy «embarazada»… ¡Y tampoco creo estarlo!",
      ],
      [
        0,
        "There was a long silence. Then Mr Wilson started laughing so much that he dropped his fork.",
        "Hubo un largo silencio. Luego el señor Wilson empezó a reírse tanto que se le cayó el tenedor.",
      ],
      [
        0,
        "Mrs Wilson explained that embarrassed means feeling shy or uncomfortable, not expecting a baby.",
        "La señora Wilson le explicó que «embarrassed» significa sentir vergüenza o incomodidad, no esperar un bebé.",
      ],
      [
        1,
        "Oh no! In Spanish it sounds exactly like a different word. Now I really am embarrassed!",
        "¡Oh, no! En español suena igual que otra palabra. ¡Ahora sí que me da vergüenza!",
      ],
      [
        0,
        "The next day, Sky went to a café and asked for a coffee with a little milk, and a cake that was actually a biscuit.",
        "Al día siguiente, Sky fue a una cafetería y pidió un café con un poco de leche y una «tarta» que en realidad era una galleta.",
      ],
      [
        0,
        "In the afternoon, at the library, Sky asked where to buy books. The librarian looked confused.",
        "Por la tarde, en la biblioteca, Sky preguntó dónde comprar libros. La bibliotecaria se quedó confusa.",
      ],
      [
        1,
        "Isn't this a bookshop? Ah, library means biblioteca, and librería is bookshop. Of course!",
        "¿Esto no es una librería? Ah, «library» es biblioteca y librería es «bookshop». ¡Claro!",
      ],
      [
        0,
        "That night, Sky started a list of false friends: words that look similar but mean different things.",
        "Esa noche, Sky empezó una lista de falsos amigos: palabras que se parecen pero significan cosas distintas.",
      ],
      [
        0,
        "By the end of the month, the list had thirty words, and the Wilsons had learnt ten words of Spanish.",
        "Al final del mes, la lista tenía treinta palabras, y los Wilson habían aprendido diez palabras de español.",
      ],
      [
        1,
        "Actually, mistakes are the best teachers. And actually means en realidad, not actualmente!",
        "En realidad, los errores son los mejores maestros. ¡Y «actually» significa «en realidad», no «actualmente»!",
      ],
    ],
    checks: [
      {
        after: 3,
        en: "What mistake does Sky make?",
        es: "¿Qué error comete Sky?",
        options: [
          "Sky thinks embarrassed means pregnant.",
          "Sky forgets Mrs Wilson's name.",
          "Sky answers in Spanish.",
        ],
        answer: 0,
        why: "Confunde «embarrassed» (avergonzado) con «embarazada», un falso amigo.",
      },
      {
        after: 5,
        en: "What does embarrassed really mean?",
        es: "¿Qué significa de verdad «embarrassed»?",
        options: [
          "Expecting a baby",
          "Feeling shy or uncomfortable",
          "Feeling tired",
        ],
        answer: 1,
        why: "La señora Wilson lo explica: «feeling shy or uncomfortable».",
      },
      {
        after: 9,
        en: "Why is the librarian confused?",
        es: "¿Por qué se queda confusa la bibliotecaria?",
        options: [
          "Sky speaks too fast.",
          "The library is closed.",
          "Sky wants to buy books in a library.",
        ],
        answer: 2,
        why: "En una «library» se prestan libros, no se venden. Para comprarlos se va a una «bookshop».",
      },
      {
        after: 11,
        en: "What happens by the end of the month?",
        es: "¿Qué pasa al final del mes?",
        options: [
          "Sky has a list of thirty false friends.",
          "Sky goes home early.",
          "The Wilsons move to Spain.",
        ],
        answer: 0,
        why: "La lista tiene treinta palabras, y los Wilson han aprendido algo de español.",
      },
    ],
  },

  // ---------- B2 o más ----------
  {
    slug: "historia-interview",
    level: "b2",
    title: "The Interview That Went Wrong",
    titleEs: "La entrevista que salió mal",
    intro:
      "Malik tiene la entrevista de trabajo más importante de su vida, y nada sale como esperaba.",
    cast: [31, 12],
    character: "Malik",
    lines: [
      [
        0,
        "Malik had been preparing for this interview for weeks. A junior designer role at the best studio in the city.",
        "Malik llevaba semanas preparando esta entrevista. Un puesto de diseñador júnior en el mejor estudio de la ciudad.",
      ],
      [
        1,
        "Portfolio, check. Questions for them, check. Spare shirt, just in case. Nothing can go wrong.",
        "Portafolio, listo. Preguntas para ellos, listo. Una camisa de repuesto, por si acaso. Nada puede salir mal.",
      ],
      [
        0,
        "On the way, a cyclist rode through a puddle and soaked him from head to toe.",
        "De camino, un ciclista pasó por un charco y lo empapó de arriba abajo.",
      ],
      [
        1,
        "Thank goodness for the spare shirt. If only I'd brought spare trousers as well.",
        "Menos mal que traje la camisa de repuesto. Ojalá hubiera traído también unos pantalones.",
      ],
      [
        0,
        "He arrived ten minutes late, damp and out of breath, and was shown straight into a glass meeting room.",
        "Llegó diez minutos tarde, húmedo y sin aliento, y lo pasaron directamente a una sala de reuniones de cristal.",
      ],
      [
        0,
        "To make matters worse, his laptop refused to turn on. The portfolio he had spent weeks on was trapped inside it.",
        "Para colmo, su portátil se negó a encenderse. El portafolio en el que había trabajado semanas estaba atrapado dentro.",
      ],
      [
        0,
        "The interviewer, a calm woman called Ruth, simply slid a pencil and a sheet of paper across the table.",
        "La entrevistadora, una mujer tranquila llamada Ruth, simplemente le acercó un lápiz y una hoja de papel.",
      ],
      [
        1,
        "You want me to draw? Right now? Fine. Give me five minutes.",
        "¿Quiere que dibuje? ¿Ahora mismo? Vale. Deme cinco minutos.",
      ],
      [
        0,
        "Malik sketched a poster for a bike-safety campaign, featuring a cyclist, a puddle and a very wet pedestrian.",
        "Malik bocetó un cartel para una campaña de seguridad vial en bici, con un ciclista, un charco y un peatón muy mojado.",
      ],
      [
        0,
        "Ruth burst out laughing. She said that anyone can bring a polished portfolio, but few people can turn a disaster into an idea.",
        "Ruth soltó una carcajada. Dijo que cualquiera puede traer un portafolio impecable, pero pocos saben convertir un desastre en una idea.",
      ],
      [
        1,
        "To be honest, I nearly turned around and went home.",
        "Para serle sincero, estuve a punto de darme la vuelta y volver a casa.",
      ],
      [
        0,
        "She asked him what he would have done differently. He admitted he should have left earlier and backed up his files online.",
        "Ella le preguntó qué habría hecho de otra manera. Él admitió que debería haber salido antes y haber guardado una copia en internet.",
      ],
      [
        0,
        "A week later, Malik got an email. He hadn't got the junior role, but they offered him something better: a paid internship on their new campaign.",
        "Una semana después, Malik recibió un correo. No le habían dado el puesto júnior, pero le ofrecían algo mejor: unas prácticas pagadas en su nueva campaña.",
      ],
      [
        1,
        "A bike-safety campaign, by any chance? I think I already have the poster.",
        "¿Una campaña de seguridad en bici, por casualidad? Creo que ya tengo el cartel.",
      ],
    ],
    checks: [
      {
        after: 3,
        en: "What does Malik regret?",
        es: "¿De qué se arrepiente Malik?",
        options: [
          "Not bringing spare trousers",
          "Not bringing a spare shirt",
          "Taking his bike",
        ],
        answer: 0,
        why: "«If only I'd brought spare trousers as well»: ojalá hubiera traído también pantalones.",
      },
      {
        after: 6,
        en: "How does Ruth react when the laptop fails?",
        es: "¿Cómo reacciona Ruth cuando falla el portátil?",
        options: [
          "She ends the interview.",
          "She calmly gives him paper and a pencil.",
          "She asks him to come back another day.",
        ],
        answer: 1,
        why: "Le acerca un lápiz y una hoja, con calma: quiere verle trabajar.",
      },
      {
        after: 9,
        en: "Why does Ruth like his drawing?",
        es: "¿Por qué le gusta a Ruth su dibujo?",
        options: [
          "It is technically perfect.",
          "It looks like her own work.",
          "He turned a disaster into an idea.",
        ],
        answer: 2,
        why: "Dice que pocos saben convertir un desastre en una idea («turn a disaster into an idea»).",
      },
      {
        after: 12,
        en: "What does the studio offer him?",
        es: "¿Qué le ofrece el estudio?",
        options: ["The junior role", "A paid internship", "Nothing at all"],
        answer: 1,
        why: "No consigue el puesto júnior, pero le ofrecen unas prácticas pagadas («a paid internship»).",
      },
    ],
  },
  {
    slug: "historia-last-train",
    level: "b2",
    title: "The Last Train",
    titleEs: "El último tren",
    intro:
      "Nala pierde el último tren a casa y pasa la noche en una estación pequeña con un desconocido.",
    cast: [24, 14],
    character: "Nala",
    lines: [
      [
        0,
        "Nala reached the platform just in time to watch the red lights of the last train disappear into the dark.",
        "Nala llegó al andén justo a tiempo para ver cómo las luces rojas del último tren desaparecían en la oscuridad.",
      ],
      [
        1,
        "Brilliant. The next one isn't until six in the morning, and my phone's on two per cent.",
        "Genial. El siguiente no sale hasta las seis de la mañana, y tengo el móvil al dos por ciento.",
      ],
      [
        0,
        "The station was tiny: one bench, a vending machine and an old man in a long coat, reading a paperback.",
        "La estación era diminuta: un banco, una máquina expendedora y un anciano con un abrigo largo que leía un libro de bolsillo.",
      ],
      [
        0,
        "Without looking up, he remarked that the vending machine only accepted coins, and only when it was in a good mood.",
        "Sin levantar la vista, comentó que la máquina solo aceptaba monedas, y solo cuando estaba de buen humor.",
      ],
      [
        1,
        "Then I suppose dinner is out of the question.",
        "Entonces supongo que la cena queda descartada.",
      ],
      [
        0,
        "He offered her half of his sandwich. He introduced himself as Ernest, a retired stationmaster who still came here when he couldn't sleep.",
        "Le ofreció medio sándwich. Se presentó como Ernest, un jefe de estación jubilado que todavía venía aquí cuando no podía dormir.",
      ],
      [
        0,
        "Over the next few hours, he told her stories about the station: a wedding on platform one, a lost parrot that learned to announce departures.",
        "Durante las horas siguientes, le contó historias de la estación: una boda en el andén uno, un loro perdido que aprendió a anunciar las salidas.",
      ],
      [
        1,
        "You're making that up. A parrot that announced trains?",
        "Se lo está inventando. ¿Un loro que anunciaba los trenes?",
      ],
      [
        0,
        "Ernest swore it was true. Apparently, the bird had caused three passengers to miss their trains by announcing them too early.",
        "Ernest juró que era verdad. Al parecer, el pájaro hizo que tres pasajeros perdieran su tren por anunciarlo demasiado pronto.",
      ],
      [
        0,
        "As the sky began to turn grey, Nala realised she hadn't thought about her phone, or her missed train, for hours.",
        "Cuando el cielo empezó a ponerse gris, Nala se dio cuenta de que llevaba horas sin pensar en el móvil ni en el tren perdido.",
      ],
      [
        1,
        "Had I caught that train, I'd never have heard about the parrot.",
        "Si hubiera cogido ese tren, nunca habría oído lo del loro.",
      ],
      [
        0,
        "The six o'clock train pulled in. When she turned to say goodbye, the bench was empty, apart from the paperback.",
        "Llegó el tren de las seis. Cuando se giró para despedirse, el banco estaba vacío, salvo por el libro de bolsillo.",
      ],
      [
        0,
        "Inside the cover, someone had written: For the next person who misses the last train. Ask about the parrot.",
        "Dentro de la cubierta, alguien había escrito: «Para la próxima persona que pierda el último tren. Pregunta por el loro».",
      ],
      [
        1,
        "Well, I'm keeping this. And I'm definitely missing a train again someday.",
        "Pues me lo quedo. Y está claro que algún día volveré a perder un tren.",
      ],
    ],
    checks: [
      {
        after: 1,
        en: "Why is Nala's situation difficult?",
        es: "¿Por qué es difícil la situación de Nala?",
        options: [
          "Her ticket is wrong.",
          "There are no trains until six and her phone is almost dead.",
          "The station is full of people.",
        ],
        answer: 1,
        why: "El siguiente tren sale a las seis y tiene el móvil al dos por ciento.",
      },
      {
        after: 5,
        en: "Who is Ernest?",
        es: "¿Quién es Ernest?",
        options: [
          "A retired stationmaster",
          "A train driver",
          "A writer on holiday",
        ],
        answer: 0,
        why: "Se presenta como «a retired stationmaster»: un jefe de estación jubilado.",
      },
      {
        after: 8,
        en: "What problem did the parrot cause?",
        es: "¿Qué problema causó el loro?",
        options: [
          "It stole sandwiches.",
          "It broke the vending machine.",
          "It made passengers miss their trains.",
        ],
        answer: 2,
        why: "Anunciaba los trenes demasiado pronto y tres pasajeros los perdieron.",
      },
      {
        after: 10,
        en: "What does Nala mean by «Had I caught that train…»?",
        es: "¿Qué quiere decir Nala con «Had I caught that train…»?",
        options: [
          "She is glad she caught the train.",
          "If she had caught it, she wouldn't have heard the stories.",
          "She will catch the train next time.",
        ],
        answer: 1,
        why: "Es un condicional con inversión: «Had I caught…» = «If I had caught…». Si lo hubiera cogido, no habría oído las historias.",
      },
    ],
  },
];

export function findStory(slug: string) {
  return STORIES.find((story) => story.slug === slug) ?? null;
}

/** Lo que llega al navegador: sin las soluciones. */
export function storyView({
  slug,
  level,
  cast,
  character,
  lines,
  checks,
}: Story) {
  return {
    slug,
    cast,
    names: ["Narrador", character] as [string, string],
    lines,
    // En el primer nivel, la pregunta va también en español.
    checks: checks.map(({ after, en, es, options }) => ({
      after,
      en,
      es: level === "inicial" ? es : null,
      options,
    })),
  };
}
export type StoryView = ReturnType<typeof storyView>;

/** Corrige las respuestas al terminar. Null si no son válidas. */
export function correctStory(story: Story, answers: unknown) {
  if (!Array.isArray(answers) || answers.length !== story.checks.length)
    return null;
  const results = answers.map((choice, index) =>
    checkAnswer(story, index, choice),
  );
  return results.every((result) => result !== null)
    ? results.filter((result) => result.ok).length
    : null;
}

/** Corrige una pregunta. Null si no es válida. */
export function checkAnswer(story: Story, index: unknown, choice: unknown) {
  const check = typeof index === "number" ? story.checks[index] : undefined;
  if (!check || (choice !== 0 && choice !== 1 && choice !== 2)) return null;
  return {
    ok: choice === check.answer,
    right: check.options[check.answer],
    why: check.why,
  };
}
