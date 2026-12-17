import type { Scene, SceneLevel } from "@/lib/scenes/content";

/**
 * Listening (D-045): audios escritos para la app, con cuatro preguntas. El slug
 * se guarda: no se cambia. Este archivo lleva las soluciones, así que solo lo
 * importa el servidor; al navegador llega lo que devuelve `listeningView`.
 */

type Question = {
  en: string;
  es: string;
  options: [string, string, string];
  /** Posición de la correcta en `options`. */
  answer: 0 | 1 | 2;
  /** Frase del audio donde está la respuesta. */
  line: number;
  why: string;
};

export type Listening = {
  slug: string;
  level: SceneLevel;
  kind: string;
  title: string;
  titleEs: string;
  /** Lo que se sabe antes de escuchar. */
  situation: string;
  /** Números de los avatares. Si habla uno solo, se repite. */
  cast: [number, number];
  lines: Scene["lines"];
  questions: [Question, Question, Question, Question];
};

export const LISTENINGS: Listening[] = [
  // ---------- Muy sencilla ----------
  {
    slug: "listening-new-cat",
    level: "inicial",
    kind: "Diálogo",
    title: "My New Cat",
    titleEs: "Mi gata nueva",
    situation: "Una niña le enseña su gata a su abuelo.",
    cast: [2, 10],
    lines: [
      [0, "Hello, Grandad! This is my new cat.", "¡Hola, abuelo! Esta es mi gata nueva."],
      [1, "Oh, she is small! What's her name?", "¡Oh, es pequeña! ¿Cómo se llama?"],
      [0, "Her name is Luna.", "Se llama Luna."],
      [1, "Is she black?", "¿Es negra?"],
      [0, "No, she isn't. She is white.", "No. Es blanca."],
      [1, "What does she like?", "¿Qué le gusta?"],
      [0, "She likes fish.", "Le gusta el pescado."],
      [1, "And where does she sleep?", "¿Y dónde duerme?"],
      [0, "She sleeps on my bed!", "¡Duerme en mi cama!"],
    ],
    questions: [
      {
        en: "What is the cat's name?",
        es: "¿Cómo se llama la gata?",
        options: ["Lily", "Luna", "Lucy"],
        answer: 1,
        line: 2,
        why: "«Her name is…» sirve para decir cómo se llama ella.",
      },
      {
        en: "What colour is the cat?",
        es: "¿De qué color es la gata?",
        options: ["Black", "Brown", "White"],
        answer: 2,
        line: 4,
        why: "El abuelo pregunta si es negra («black»), pero la niña dice que no: es blanca («white»).",
      },
      {
        en: "What does the cat like?",
        es: "¿Qué le gusta a la gata?",
        options: ["Fish", "Milk", "Cheese"],
        answer: 0,
        line: 6,
        why: "«Fish» es pescado. «Milk» es leche y «cheese» es queso.",
      },
      {
        en: "Where does the cat sleep?",
        es: "¿Dónde duerme la gata?",
        options: ["Under the table", "On the bed", "On the sofa"],
        answer: 1,
        line: 8,
        why: "«On my bed» quiere decir «en mi cama».",
      },
    ],
  },
  {
    slug: "listening-lunch-time",
    level: "inicial",
    kind: "Diálogo",
    title: "Lunch Time",
    titleEs: "La hora de comer",
    situation: "Peter pide la comida en el comedor del cole.",
    cast: [32, 4],
    lines: [
      [0, "Hello! I'm hungry!", "¡Hola! ¡Tengo hambre!"],
      [1, "Hello, Peter! Do you want chicken or pizza?", "¡Hola, Peter! ¿Quieres pollo o pizza?"],
      [0, "Pizza, please.", "Pizza, por favor."],
      [1, "Do you want an apple or a banana?", "¿Quieres una manzana o un plátano?"],
      [0, "A banana, please. I don't like apples.", "Un plátano, por favor. No me gustan las manzanas."],
      [1, "Do you want water or orange juice?", "¿Quieres agua o zumo de naranja?"],
      [0, "Water, please.", "Agua, por favor."],
      [1, "Where is your friend Tom today?", "¿Dónde está hoy tu amigo Tom?"],
      [0, "He is at home. He is ill.", "Está en casa. Está enfermo."],
    ],
    questions: [
      {
        en: "What does Peter want to eat?",
        es: "¿Qué quiere comer Peter?",
        options: ["Pizza", "Chicken", "Fish"],
        answer: 0,
        line: 2,
        why: "Le ofrecen pollo («chicken») o pizza, y él elige pizza.",
      },
      {
        en: "What fruit does Peter want?",
        es: "¿Qué fruta quiere Peter?",
        options: ["An apple", "An orange", "A banana"],
        answer: 2,
        line: 4,
        why: "Pide un plátano. «I don't like apples» quiere decir que no le gustan las manzanas.",
      },
      {
        en: "What does Peter want to drink?",
        es: "¿Qué quiere beber Peter?",
        options: ["Milk", "Water", "Orange juice"],
        answer: 1,
        line: 6,
        why: "«Water» es agua. El zumo se lo ofrecen, pero no lo pide.",
      },
      {
        en: "Where is Tom?",
        es: "¿Dónde está Tom?",
        options: ["At home", "At school", "In the park"],
        answer: 0,
        line: 8,
        why: "«At home» es en casa. Hoy no ha ido al cole porque está enfermo («ill»).",
      },
    ],
  },
  {
    slug: "listening-at-the-farm",
    level: "inicial",
    kind: "Mensaje de voz",
    title: "At the Farm",
    titleEs: "En la granja",
    situation: "Charlie está de excursión en una granja y te cuenta lo que ve.",
    cast: [28, 28],
    lines: [
      [0, "Hi! I'm Charlie. I'm at a farm with my class.", "¡Hola! Soy Charlie. Estoy en una granja con mi clase."],
      [0, "I can see four cows and two horses.", "Veo cuatro vacas y dos caballos."],
      [0, "The horses are big and brown.", "Los caballos son grandes y marrones."],
      [0, "Look! The ducks are in the water.", "¡Mira! Los patos están en el agua."],
      [0, "My favourite animal is the little pig.", "Mi animal favorito es el cerdito."],
      [0, "It is pink and very funny!", "¡Es rosa y muy gracioso!"],
      [0, "It's raining, but I'm happy.", "Está lloviendo, pero estoy contento."],
      [0, "Bye!", "¡Adiós!"],
    ],
    questions: [
      {
        en: "How many horses are there?",
        es: "¿Cuántos caballos hay?",
        options: ["Four", "Two", "Three"],
        answer: 1,
        line: 1,
        why: "Se oyen dos números: cuatro («four») son las vacas y dos («two»), los caballos.",
      },
      {
        en: "Where are the ducks?",
        es: "¿Dónde están los patos?",
        options: ["Under a tree", "In the house", "In the water"],
        answer: 2,
        line: 3,
        why: "«In the water» quiere decir «en el agua».",
      },
      {
        en: "What is Charlie's favourite animal?",
        es: "¿Cuál es el animal favorito de Charlie?",
        options: ["The cow", "The pig", "The duck"],
        answer: 1,
        line: 4,
        why: "«My favourite» es «mi favorito»: el cerdito («little pig»).",
      },
      {
        en: "What is the weather like?",
        es: "¿Qué tiempo hace?",
        options: ["It's raining.", "It's sunny.", "It's snowing."],
        answer: 0,
        line: 6,
        why: "«It's raining» es «está lloviendo». Pero Charlie está contento igual.",
      },
    ],
  },

  // ---------- A1–A2 ----------
  {
    slug: "listening-saturday-plans",
    level: "a1_a2",
    kind: "Mensaje de voz",
    title: "A Change of Plans",
    titleEs: "Cambio de planes",
    situation: "Amira te deja un mensaje de voz sobre el sábado.",
    cast: [9, 9],
    lines: [
      [0, "Hi, it's Amira. I'm calling about Saturday.", "Hola, soy Amira. Te llamo por lo del sábado."],
      [
        0,
        "We can't go to the swimming pool because it's closed this weekend.",
        "No podemos ir a la piscina porque está cerrada este fin de semana.",
      ],
      [0, "But I have a new idea. Let's go to the cinema!", "Pero tengo una idea nueva. ¡Vamos al cine!"],
      [
        0,
        "The film starts at half past five, so let's meet at five o'clock.",
        "La película empieza a las cinco y media, así que quedamos a las cinco.",
      ],
      [
        0,
        "Don't come to my house. I'll wait for you outside the cinema, next to the bus stop.",
        "No vengas a mi casa. Te espero en la puerta del cine, al lado de la parada del autobús.",
      ],
      [
        0,
        "You don't need to pay for the film, because my mum has two free tickets.",
        "No tienes que pagar la película, porque mi madre tiene dos entradas gratis.",
      ],
      [0, "Just bring some money for popcorn.", "Trae solo algo de dinero para palomitas."],
      [0, "Please send me a message before Friday. Bye!", "Mándame un mensaje antes del viernes, por favor. ¡Adiós!"],
    ],
    questions: [
      {
        en: "Why can't they go to the swimming pool?",
        es: "¿Por qué no pueden ir a la piscina?",
        options: ["It's too cold.", "Amira is ill.", "It's closed."],
        answer: 2,
        line: 1,
        why: "Después de «because» suele venir la razón: está cerrada («closed»).",
      },
      {
        en: "What time are they going to meet?",
        es: "¿A qué hora van a quedar?",
        options: ["At 5:00", "At 5:30", "At 6:00"],
        answer: 0,
        line: 3,
        why: "Se oyen dos horas. A las cinco y media empieza la película; quedan a las cinco («let's meet»).",
      },
      {
        en: "Where are they going to meet?",
        es: "¿Dónde van a quedar?",
        options: ["At Amira's house", "Outside the cinema", "At the swimming pool"],
        answer: 1,
        line: 4,
        why: "Amira nombra su casa, pero para decir que no vayas. Te espera en la puerta del cine.",
      },
      {
        en: "What do you need to bring?",
        es: "¿Qué tienes que llevar?",
        options: ["The tickets", "A drink", "Money for food"],
        answer: 2,
        line: 6,
        why: "Las entradas son gratis. El dinero es para las palomitas («popcorn»), que son comida («food»).",
      },
    ],
  },
  {
    slug: "listening-birthday-present",
    level: "a1_a2",
    kind: "Diálogo",
    title: "A Birthday Present",
    titleEs: "Un regalo de cumpleaños",
    situation: "En una tienda de ropa, Sky busca un regalo.",
    cast: [3, 19],
    lines: [
      [0, "Good afternoon. Can I help you?", "Buenas tardes. ¿Puedo ayudarte?"],
      [1, "Yes, please. I'm looking for a birthday present for my brother.", "Sí, por favor. Busco un regalo de cumpleaños para mi hermano."],
      [0, "How about this T-shirt? It's very popular.", "¿Qué te parece esta camiseta? Gusta mucho."],
      [1, "It's nice, but he has a lot of T-shirts. Do you have any jumpers?", "Es bonita, pero tiene muchas camisetas. ¿Tenéis jerséis?"],
      [0, "Yes. We have this one in green, red or blue.", "Sí. Tenemos este en verde, rojo o azul."],
      [1, "He already has a green jumper, so I'll take the blue one.", "Ya tiene un jersey verde, así que me llevo el azul."],
      [0, "Good choice! It was thirty pounds, but today it's only twenty.", "¡Buena elección! Costaba treinta libras, pero hoy son solo veinte."],
      [1, "Great! Can he change it if it's too small?", "¡Genial! ¿Puede cambiarlo si le queda pequeño?"],
      [0, "Of course. He just needs to bring the receipt.", "Claro. Solo tiene que traer el tique."],
    ],
    questions: [
      {
        en: "Who is the present for?",
        es: "¿Para quién es el regalo?",
        options: ["Sky's father", "Sky's friend", "Sky's brother"],
        answer: 2,
        line: 1,
        why: "«My brother» es «mi hermano». Fíjate en «for»: dice para quién es.",
      },
      {
        en: "What does Sky buy?",
        es: "¿Qué compra Sky?",
        options: ["A blue jumper", "A green jumper", "A red T-shirt"],
        answer: 0,
        line: 5,
        why: "Se nombran varios colores, pero el verde ya lo tiene. «I'll take…» es lo que se dice al decidir qué comprar.",
      },
      {
        en: "How much does it cost today?",
        es: "¿Cuánto cuesta hoy?",
        options: ["£13", "£20", "£30"],
        answer: 1,
        line: 6,
        why: "«It was thirty» es el precio de antes; «today it's only twenty», el de hoy.",
      },
      {
        en: "What does Sky's brother need to change it?",
        es: "¿Qué necesita el hermano para cambiarlo?",
        options: ["The bag", "The receipt", "Some money"],
        answer: 1,
        line: 8,
        why: "«Receipt» es el tique de compra. La «p» no se pronuncia: suena parecido a «risít».",
      },
    ],
  },
  {
    slug: "listening-science-museum",
    level: "a1_a2",
    kind: "Aviso",
    title: "Welcome to the Museum",
    titleEs: "Bienvenidos al museo",
    situation: "Estás en la entrada de un museo de ciencias y suena un aviso.",
    cast: [25, 25],
    lines: [
      [0, "Good morning, and welcome to the Science Museum.", "Buenos días y bienvenidos al Museo de Ciencias."],
      [0, "The museum is open until six o'clock, but the café closes at half past four.", "El museo está abierto hasta las seis, pero la cafetería cierra a las cuatro y media."],
      [0, "The robot show starts at eleven o'clock in Room Three.", "El espectáculo de robots empieza a las once en la sala tres."],
      [0, "The dinosaur room is closed this week because we are painting it.", "La sala de los dinosaurios está cerrada esta semana porque la estamos pintando."],
      [0, "You can take photos, but please don't touch the robots.", "Podéis hacer fotos, pero, por favor, no toquéis los robots."],
      [0, "If you have your own food, there are tables in the garden.", "Si traéis vuestra comida, hay mesas en el jardín."],
      [0, "Do you need help? Speak to a person in a yellow T-shirt.", "¿Necesitáis ayuda? Hablad con una persona con camiseta amarilla."],
      [0, "Have a great day!", "¡Que paséis un buen día!"],
    ],
    questions: [
      {
        en: "What time does the museum close?",
        es: "¿A qué hora cierra el museo?",
        options: ["At 4:30", "At 11:00", "At 6:00"],
        answer: 2,
        line: 1,
        why: "«Open until six» quiere decir abierto hasta las seis. A las cuatro y media cierra la cafetería.",
      },
      {
        en: "Why can't you visit the dinosaur room?",
        es: "¿Por qué no se puede visitar la sala de los dinosaurios?",
        options: ["They are painting it.", "There are too many people.", "There is a show there."],
        answer: 0,
        line: 3,
        why: "Después de «because» viene la razón: la están pintando.",
      },
      {
        en: "Where can you eat your own food?",
        es: "¿Dónde puedes comer tu propia comida?",
        options: ["In the café", "In the garden", "In Room Three"],
        answer: 1,
        line: 5,
        why: "Las mesas están en el jardín («garden»). «Your own food» es la comida que traes tú.",
      },
      {
        en: "Who can help you?",
        es: "¿Quién te puede ayudar?",
        options: ["The people in the café", "The robots", "The people in yellow T-shirts"],
        answer: 2,
        line: 6,
        why: "«In a yellow T-shirt» quiere decir que lleva puesta una camiseta amarilla. Con la ropa se usa «in».",
      },
    ],
  },

  // ---------- B1 ----------
  {
    slug: "listening-school-garden",
    level: "b1",
    kind: "Entrevista",
    title: "The School Garden",
    titleEs: "El huerto del colegio",
    situation: "Una periodista entrevista a Kenji, que montó un huerto en su colegio.",
    cast: [30, 16],
    lines: [
      [
        0,
        "Today I'm talking to Kenji, who started a garden at his school. Kenji, how did it all begin?",
        "Hoy hablo con Kenji, que montó un huerto en su colegio. Kenji, ¿cómo empezó todo?",
      ],
      [
        1,
        "Well, it wasn't my idea at first. Our science teacher asked each of us to grow a tomato plant.",
        "Bueno, al principio no fue idea mía. Nuestra profesora de ciencias nos pidió a cada uno que cultiváramos una tomatera.",
      ],
      [0, "And what happened?", "¿Y qué pasó?"],
      [
        1,
        "Most of them died during the holidays because nobody watered them. Mine survived because I'd taken it home with me.",
        "La mayoría murieron en vacaciones porque nadie las regó. La mía sobrevivió porque me la había llevado a casa.",
      ],
      [
        1,
        "After that, I asked the head teacher if we could use the empty space behind the gym.",
        "Después de aquello, le pregunté a la directora si podíamos usar el espacio vacío de detrás del gimnasio.",
      ],
      [0, "Did she agree straight away?", "¿Dijo que sí enseguida?"],
      [
        1,
        "Not really. She was worried that we'd get bored after a few weeks. So now each class looks after the garden for one month.",
        "La verdad es que no. Le preocupaba que nos aburriéramos a las pocas semanas. Por eso ahora cada clase cuida el huerto durante un mes.",
      ],
      [0, "What was the hardest part?", "¿Qué fue lo más difícil?"],
      [
        1,
        "People think it was the digging, but actually it was the rabbits! They kept eating our lettuces, so we had to build a fence.",
        "La gente cree que fue cavar, pero en realidad ¡fueron los conejos! No paraban de comerse nuestras lechugas, así que tuvimos que construir una valla.",
      ],
      [0, "And what do you do with all the vegetables?", "¿Y qué hacéis con todas las verduras?"],
      [
        1,
        "At first we took them home, but now we give them to families who need them. Next year, we'd like to plant some fruit trees too.",
        "Al principio nos las llevábamos a casa, pero ahora se las damos a familias que las necesitan. El año que viene nos gustaría plantar también árboles frutales.",
      ],
    ],
    questions: [
      {
        en: "Why did Kenji's tomato plant survive?",
        es: "¿Por qué sobrevivió la tomatera de Kenji?",
        options: [
          "He looked after it at home.",
          "His teacher watered it.",
          "It was stronger than the others.",
        ],
        answer: 0,
        line: 3,
        why: "Se la había llevado a casa («I'd taken it home»), y por eso la pudo cuidar («look after»).",
      },
      {
        en: "Why wasn't the head teacher sure about the garden?",
        es: "¿Por qué no estaba segura la directora de lo del huerto?",
        options: [
          "She needed the space for the gym.",
          "She thought it would cost too much.",
          "She thought students would lose interest.",
        ],
        answer: 2,
        line: 6,
        why: "«Get bored» (aburrirse) y «lose interest» (perder el interés) dicen lo mismo con otras palabras. En los exámenes pasa mucho.",
      },
      {
        en: "What was the most difficult problem?",
        es: "¿Cuál fue el problema más difícil?",
        options: ["Digging the ground", "Animals eating the plants", "Finding enough water"],
        answer: 1,
        line: 8,
        why: "«But actually» avisa de que la respuesta viene después: no fue cavar, fueron los conejos.",
      },
      {
        en: "What happens to the vegetables now?",
        es: "¿Qué pasa ahora con las verduras?",
        options: ["The students take them home.", "They are given to other people.", "They are sold at the school."],
        answer: 1,
        line: 10,
        why: "Fíjate en «at first… but now…»: antes se las llevaban a casa; ahora se las dan a familias que las necesitan.",
      },
    ],
  },
  {
    slug: "listening-camping-trip",
    level: "b1",
    kind: "Diálogo",
    title: "The Camping Trip",
    titleEs: "La acampada",
    situation: "Zuri y Malik planean unos días de acampada en julio.",
    cast: [6, 12],
    lines: [
      [0, "Malik, have you thought about where we should go in July?", "Malik, ¿has pensado adónde deberíamos ir en julio?"],
      [1, "I'd love to go camping by the lake again. We had such a good time last year.", "Me encantaría volver a acampar junto al lago. Lo pasamos muy bien el año pasado."],
      [0, "We did, but don't you remember the mosquitoes? I couldn't sleep!", "Sí, pero ¿no te acuerdas de los mosquitos? ¡No podía dormir!"],
      [1, "That's true. What about the mountains, then? My cousin stayed at a lovely campsite there.", "Es verdad. ¿Y la montaña, entonces? Mi prima estuvo allí en un camping precioso."],
      [0, "Sounds perfect. How would we get there?", "Suena perfecto. ¿Cómo iríamos?"],
      [1, "There's a bus, but it doesn't run on Saturdays. My dad has offered to drive us, though.", "Hay un autobús, pero los sábados no funciona. Aunque mi padre se ha ofrecido a llevarnos en coche."],
      [0, "That's kind of him! What do we need to buy?", "¡Qué amable! ¿Qué tenemos que comprar?"],
      [1, "Not much. My sister will lend us her tent, and I've got two sleeping bags. But my torch is broken, so we'll need a new one.", "Poca cosa. Mi hermana nos deja su tienda y yo tengo dos sacos de dormir. Pero mi linterna está rota, así que nos hará falta una nueva."],
      [0, "I'll get one tomorrow. Shall I book the campsite too?", "Mañana compro una. ¿Reservo también el camping?"],
      [1, "Wait until Friday. I have to check the dates with my football coach first.", "Espera al viernes. Antes tengo que confirmar las fechas con mi entrenador de fútbol."],
    ],
    questions: [
      {
        en: "Why doesn't Zuri want to go to the lake again?",
        es: "¿Por qué no quiere Zuri volver al lago?",
        options: ["It was too expensive.", "The insects were a problem.", "It was too noisy at night."],
        answer: 1,
        line: 2,
        why: "No pudo dormir, pero no por el ruido: fue por los mosquitos, que son insectos («insects»).",
      },
      {
        en: "How are they going to travel?",
        es: "¿Cómo van a viajar?",
        options: ["By bus", "By train", "By car"],
        answer: 2,
        line: 5,
        why: "El autobús no funciona los sábados. «Drive us» quiere decir que el padre los lleva en coche.",
      },
      {
        en: "What do they need to buy?",
        es: "¿Qué tienen que comprar?",
        options: ["A torch", "A tent", "A sleeping bag"],
        answer: 0,
        line: 7,
        why: "Se nombran las tres cosas, pero la tienda se la prestan y los sacos ya los tienen. Falta la linterna («torch»).",
      },
      {
        en: "Why does Malik want to wait before booking?",
        es: "¿Por qué quiere esperar Malik antes de reservar?",
        options: [
          "The price will be lower on Friday.",
          "He has to ask his sister first.",
          "He isn't sure about the dates yet.",
        ],
        answer: 2,
        line: 9,
        why: "«Check the dates» es confirmar las fechas: todavía no está seguro de ellas.",
      },
    ],
  },
  {
    slug: "listening-wrong-suitcase",
    level: "b1",
    kind: "Anécdota",
    title: "The Wrong Suitcase",
    titleEs: "La maleta equivocada",
    situation: "Finn cuenta lo que le pasó una vez en un aeropuerto.",
    cast: [26, 26],
    lines: [
      [0, "Two years ago, I flew to Scotland because my cousin had asked me to play the guitar at her wedding.", "Hace dos años volé a Escocia porque mi prima me había pedido que tocara la guitarra en su boda."],
      [0, "At the airport, I picked up my black suitcase, jumped into a taxi and went straight to the hotel.", "En el aeropuerto cogí mi maleta negra, me metí en un taxi y me fui derecho al hotel."],
      [0, "But when I opened it, my suit wasn't there. The suitcase was full of toys and magic tricks!", "Pero, cuando la abrí, mi traje no estaba. ¡La maleta estaba llena de juguetes y trucos de magia!"],
      [0, "I'd taken somebody else's bag. Luckily, there was a phone number on the label, so I called it.", "Me había llevado la maleta de otra persona. Por suerte, había un teléfono en la etiqueta, así que llamé."],
      [0, "The owner was a magician. He had my suitcase, but he was about to start a show at a children's hospital.", "El dueño era un mago. Él tenía mi maleta, pero estaba a punto de empezar un espectáculo en un hospital infantil."],
      [0, "So I took his things there as fast as I could, and we exchanged bags.", "Así que le llevé sus cosas lo más rápido que pude y nos cambiamos las maletas."],
      [0, "By then, I had no time to change, so I played at the wedding in jeans and old trainers!", "Para entonces ya no me daba tiempo a cambiarme, ¡así que toqué en la boda en vaqueros y zapatillas viejas!"],
      [0, "My cousin thought it was hilarious, and she even invited the magician to the party.", "A mi prima le pareció divertidísimo, e incluso invitó al mago a la fiesta."],
      [0, "Since that day, I've always tied a red ribbon to my suitcase.", "Desde aquel día, siempre ato una cinta roja a mi maleta."],
    ],
    questions: [
      {
        en: "Why did Finn go to Scotland?",
        es: "¿Por qué fue Finn a Escocia?",
        options: ["To play music at a family event", "To see a magic show", "To visit a hospital"],
        answer: 0,
        line: 0,
        why: "Una boda de su prima es una celebración familiar («family event»), y tocar la guitarra es «play music».",
      },
      {
        en: "How did he find the owner of the suitcase?",
        es: "¿Cómo encontró al dueño de la maleta?",
        options: ["He went back to the airport.", "He phoned the number on the bag.", "He asked the taxi driver."],
        answer: 1,
        line: 3,
        why: "Había un teléfono en la etiqueta («label») y llamó. El taxi y el aeropuerto salen antes, pero no para eso.",
      },
      {
        en: "What was the problem at the wedding?",
        es: "¿Qué problema hubo en la boda?",
        options: [
          "He had lost his guitar.",
          "His cousin was angry with him.",
          "He wasn't wearing the right clothes.",
        ],
        answer: 2,
        line: 6,
        why: "No le dio tiempo a ponerse el traje y tocó en vaqueros y zapatillas. A su prima le hizo gracia.",
      },
      {
        en: "Why does he put a ribbon on his suitcase now?",
        es: "¿Por qué le pone ahora una cinta a la maleta?",
        options: [
          "To recognise it easily",
          "To remember his cousin's wedding",
          "Because the magician gave it to him",
        ],
        answer: 0,
        line: 8,
        why: "No lo dice con esas palabras: hay que deducirlo. Se equivocó porque su maleta era como otra, y así la distingue.",
      },
    ],
  },

  // ---------- B2 o más ----------
  {
    slug: "listening-without-a-map",
    level: "b2",
    kind: "Charla",
    title: "A Month Without a Map",
    titleEs: "Un mes sin mapa",
    situation: "Una mujer cuenta un experimento que hizo en su ciudad.",
    cast: [15, 15],
    lines: [
      [
        0,
        "Last spring I did something my friends thought was ridiculous: I stopped using the map on my phone for a whole month.",
        "La primavera pasada hice algo que a mis amigos les pareció ridículo: dejé de usar el mapa del móvil durante un mes entero.",
      ],
      [
        0,
        "I wasn't trying to make a point about technology. I'd simply realised that, after three years in this city, I couldn't have directed a tourist to my own street.",
        "No pretendía demostrar nada sobre la tecnología. Simplemente me había dado cuenta de que, después de tres años en esta ciudad, no habría sabido indicarle a un turista cómo llegar a mi propia calle.",
      ],
      [
        0,
        "The first week was a disaster. I turned up late to almost everything, and I once walked in the rain for forty minutes in completely the wrong direction.",
        "La primera semana fue un desastre. Llegué tarde a casi todo, y una vez caminé cuarenta minutos bajo la lluvia justo en la dirección contraria.",
      ],
      [
        0,
        "What surprised me, though, wasn't how often I got lost, but how willing people were to help.",
        "Pero lo que me sorprendió no fue cuántas veces me perdí, sino lo dispuesta que estaba la gente a ayudar.",
      ],
      [
        0,
        "An elderly man even missed his bus so that he could walk me to the right corner.",
        "Un señor mayor incluso perdió su autobús para acompañarme hasta la esquina correcta.",
      ],
      [
        0,
        "By the third week, something had changed. I'd started noticing things: the smell of a bakery, a blue door, the way the streets slope down towards the river.",
        "A la tercera semana, algo había cambiado. Había empezado a fijarme en las cosas: el olor de una panadería, una puerta azul, cómo las calles bajan hacia el río.",
      ],
      [
        0,
        "Without meaning to, I was drawing a map in my head.",
        "Sin querer, estaba dibujando un mapa en mi cabeza.",
      ],
      [
        0,
        "So, have I given up the app for good? Not quite. If I'm in a hurry, or somewhere unfamiliar at night, I still rely on it.",
        "Entonces, ¿he dejado la aplicación para siempre? No del todo. Si tengo prisa, o estoy de noche en un sitio que no conozco, sigo recurriendo a ella.",
      ],
      [
        0,
        "But whenever I've got time to spare, the phone stays in my pocket.",
        "Pero siempre que tengo tiempo de sobra, el móvil se queda en el bolsillo.",
      ],
      [
        0,
        "I used to think that getting lost was a waste of time. Now I'd say it's the price you pay for really knowing a place.",
        "Antes pensaba que perderse era una pérdida de tiempo. Ahora diría que es el precio que pagas por conocer de verdad un lugar.",
      ],
    ],
    questions: [
      {
        en: "Why did the speaker decide to try the experiment?",
        es: "¿Por qué decidió hacer el experimento?",
        options: [
          "She felt she depended too much on technology.",
          "She realised how little she knew her own city.",
          "Her friends had challenged her to do it.",
        ],
        answer: 1,
        line: 1,
        why: "Descarta ella misma lo de la tecnología («I wasn't trying to make a point…»). No sabía explicar ni cómo llegar a su calle.",
      },
      {
        en: "What did she find surprising during the first week?",
        es: "¿Qué le sorprendió durante la primera semana?",
        options: ["How kind strangers were", "How often she got lost", "How late she arrived everywhere"],
        answer: 0,
        line: 3,
        why: "La estructura «wasn't… but…» descarta lo primero y da la respuesta después: la gente estaba dispuesta a ayudar.",
      },
      {
        en: "What had changed by the third week?",
        es: "¿Qué había cambiado a la tercera semana?",
        options: [
          "She had learnt to ask for directions.",
          "She had begun to enjoy walking in the rain.",
          "She had started to find her way using details around her.",
        ],
        answer: 2,
        line: 5,
        why: "Se fijaba en olores, puertas y cuestas, y con eso se hacía un mapa en la cabeza.",
      },
      {
        en: "How does she use the map app now?",
        es: "¿Cómo usa ahora la aplicación del mapa?",
        options: ["Only in certain situations", "As much as she did before", "She has stopped using it completely"],
        answer: 0,
        line: 7,
        why: "«For good» significa «para siempre», y responde «not quite»: solo la usa con prisa o de noche en sitios que no conoce.",
      },
    ],
  },
  {
    slug: "listening-town-without-lights",
    level: "b2",
    kind: "Noticia inventada",
    title: "The Town That Turned Off Its Lights",
    titleEs: "El pueblo que apagó las luces",
    situation: "Una noticia de radio sobre un pueblo que no existe, pero podría.",
    cast: [22, 22],
    lines: [
      [0, "The small coastal town of Marrow Bay has voted to keep its street lights off after midnight, following a six-month trial.", "El pequeño pueblo costero de Marrow Bay ha votado mantener apagadas las farolas a partir de medianoche, después de seis meses de prueba."],
      [0, "The idea came from a group of students, who were concerned about the effect of artificial light on birds.", "La idea surgió de un grupo de estudiantes, preocupados por el efecto de la luz artificial en las aves."],
      [0, "The council, however, only agreed to the trial once it saw how much money could be saved.", "El ayuntamiento, sin embargo, solo aceptó la prueba cuando vio cuánto dinero se podía ahorrar."],
      [0, "Many residents were against the plan at first, fearing that crime would rise. According to the police, it has actually fallen slightly.", "Al principio, muchos vecinos estaban en contra por miedo a que aumentara la delincuencia. Según la policía, en realidad ha bajado un poco."],
      [0, "What nobody had foreseen was the effect on tourism. Visitors are coming from all over the country to look at the stars, and hotels are full even in November.", "Lo que nadie había previsto era el efecto en el turismo. Llegan visitantes de todo el país para mirar las estrellas, y los hoteles están llenos incluso en noviembre."],
      [0, "Not everyone is celebrating, though. Nurses who finish their shifts late at night say they feel unsafe walking home.", "Pero no todo el mundo está de celebración. Las enfermeras que terminan su turno de madrugada dicen que no se sienten seguras al volver a casa a pie."],
      [0, "In response, the council has promised a free night bus, which will start running next month.", "En respuesta, el ayuntamiento ha prometido un autobús nocturno gratuito, que empezará a funcionar el mes que viene."],
      [0, "Meanwhile, two neighbouring towns have already asked for advice on setting up similar projects.", "Mientras tanto, dos pueblos vecinos ya han pedido consejo para poner en marcha proyectos parecidos."],
    ],
    questions: [
      {
        en: "What persuaded the council to try the idea?",
        es: "¿Qué convenció al ayuntamiento para probar la idea?",
        options: ["The students' concern for wildlife", "The chance to spend less", "A request from the police"],
        answer: 1,
        line: 2,
        why: "Las aves preocupaban a los estudiantes. «However, only… once…» marca la razón del ayuntamiento: el ahorro.",
      },
      {
        en: "Which result came as a surprise?",
        es: "¿Qué resultado fue una sorpresa?",
        options: ["Crime went up at night.", "More birds came to the area.", "The town attracted more visitors."],
        answer: 2,
        line: 4,
        why: "«What nobody had foreseen» es «lo que nadie había previsto»: el turismo. La delincuencia bajó.",
      },
      {
        en: "Who is still unhappy with the change?",
        es: "¿Quién sigue sin estar contento con el cambio?",
        options: ["Some people who work late", "The owners of hotels", "People in nearby towns"],
        answer: 0,
        line: 5,
        why: "Las enfermeras que salen tarde de su turno («shift»). Los hoteles están llenos y los pueblos vecinos quieren copiar la idea.",
      },
      {
        en: "How does the council plan to deal with the problem?",
        es: "¿Cómo piensa resolver el problema el ayuntamiento?",
        options: ["By turning some lights back on", "By offering free transport", "By sending more police officers"],
        answer: 1,
        line: 6,
        why: "Un autobús nocturno gratuito es «free transport»: la misma idea con palabras más generales.",
      },
    ],
  },
  {
    slug: "listening-audiobooks",
    level: "b2",
    kind: "Debate",
    title: "Is Listening Really Reading?",
    titleEs: "¿Escuchar es leer?",
    situation: "Wendy y Ajax discuten, con buen humor, sobre los audiolibros.",
    cast: [21, 17],
    lines: [
      [0, "I finished three novels last month, all of them on my way to work.", "El mes pasado me terminé tres novelas, todas de camino al trabajo."],
      [1, "You mean you listened to them. I'm not sure that counts as reading.", "Querrás decir que las escuchaste. No tengo claro que eso cuente como leer."],
      [0, "Here we go! Why wouldn't it? I know the plot, the characters, everything.", "¡Ya estamos! ¿Por qué no? Conozco la trama, los personajes, todo."],
      [1, "I'm not saying it's worse. It's just that, on paper, I can slow down or go back over a sentence whenever I like. A recording carries you along.", "No digo que sea peor. Es solo que, en papel, puedo ir más despacio o volver sobre una frase cuando quiera. Una grabación te arrastra."],
      [0, "Maybe, but a good narrator can bring out jokes I'd have missed on the page.", "Puede ser, pero un buen narrador saca a la luz bromas que yo me habría perdido en la página."],
      [1, "I'll give you that. And my grandmother can hardly see these days, so audiobooks have given her back something she thought she'd lost.", "Eso te lo reconozco. Y mi abuela ya casi no ve, así que los audiolibros le han devuelto algo que creía perdido."],
      [0, "Exactly! So what's your objection?", "¡Exacto! Entonces, ¿qué pega les pones?"],
      [1, "That people listen while they're doing three other things. You can't tell me you take everything in while you're cooking.", "Que la gente escucha mientras hace otras tres cosas. No me digas que te enteras de todo mientras cocinas."],
      [0, "Fair enough. I burnt the rice yesterday because of a detective story, and I still couldn't tell you who did it!", "Ahí tienes razón. Ayer se me quemó el arroz por culpa de una historia de detectives, ¡y aún no sabría decirte quién fue el culpable!"],
      [1, "There you are! Tell you what: recommend one for my next long drive, and I'll give it a go.", "¡Lo ves! Hagamos una cosa: recomiéndame uno para mi próximo viaje largo en coche y lo probaré."],
    ],
    questions: [
      {
        en: "What does Ajax like about reading on paper?",
        es: "¿Qué le gusta a Ajax de leer en papel?",
        options: ["He finds more humour in it.", "He can go at his own speed.", "He remembers the characters better."],
        answer: 1,
        line: 3,
        why: "Ir más despacio o volver atrás cuando quiere es ir a su ritmo («at his own speed»). Lo del humor lo dice Wendy.",
      },
      {
        en: "Why does Ajax mention his grandmother?",
        es: "¿Por qué menciona Ajax a su abuela?",
        options: [
          "To admit that audiobooks can be valuable",
          "To show that older people prefer paper",
          "To explain who introduced him to audiobooks",
        ],
        answer: 0,
        line: 5,
        why: "«I'll give you that» es «eso te lo reconozco»: da la razón a Wendy y pone un ejemplo.",
      },
      {
        en: "What is Ajax's main concern about audiobooks?",
        es: "¿Qué es lo que más preocupa a Ajax de los audiolibros?",
        options: [
          "Listeners get too attached to one narrator.",
          "They are replacing printed books.",
          "Listeners don't give them their full attention.",
        ],
        answer: 2,
        line: 7,
        why: "Hacer otras tres cosas a la vez es no prestar toda la atención. «Take in» es enterarse de algo y asimilarlo.",
      },
      {
        en: "What does Ajax agree to do in the end?",
        es: "¿Qué acepta hacer Ajax al final?",
        options: ["Try an audiobook", "Lend Wendy a novel", "Stop listening while he drives"],
        answer: 0,
        line: 9,
        why: "«Give it a go» significa «probarlo»: escuchará uno en el coche.",
      },
    ],
  },
];

export function findListening(slug: string) {
  return LISTENINGS.find((listening) => listening.slug === slug) ?? null;
}

/**
 * Lo que llega al navegador antes de corregir: sin soluciones ni traducción del
 * audio. Las frases van porque la voz del dispositivo las necesita; no se enseñan.
 */
export function listeningView({ slug, level, cast, lines, questions }: Listening) {
  return {
    slug,
    cast,
    lines: lines.map(([speaker, en]): Scene["lines"][number] => [speaker, en, ""]),
    // En el primer nivel, la pregunta va también en español.
    questions: questions.map(({ en, es, options }) => ({ en, es: level === "inicial" ? es : null, options })),
  };
}
export type ListeningView = ReturnType<typeof listeningView>;

/** Corrige las respuestas. Devuelve null si no son válidas. */
export function correctListening({ lines, questions }: Listening, answers: unknown) {
  if (!Array.isArray(answers) || answers.length !== questions.length) return null;
  if (!answers.every((answer) => answer === 0 || answer === 1 || answer === 2)) return null;
  return {
    lines,
    questions: questions.map(({ es, options, answer, line, why }, i) => ({
      es,
      ok: answers[i] === answer,
      chosen: options[answers[i] as number],
      right: options[answer],
      quote: lines[line],
      why,
    })),
  };
}
export type ListeningReview = NonNullable<ReturnType<typeof correctListening>>;
