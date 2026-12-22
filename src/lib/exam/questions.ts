import type { Scene, SceneLevel } from "@/lib/scenes/content";

/**
 * Preguntas de la prueba de nivel (D-051), escritas para la app. La primera
 * opción es siempre la correcta: el servidor las cambia de sitio antes de
 * enseñarlas (content.ts). Este archivo no debe llegar al navegador.
 */

type Options = [right: string, wrong: string, wrong: string];

/** Frase con hueco, opciones, parada del mapa donde se repasa y explicación. */
export type LanguageQuestion = [en: string, options: Options, stop: string, why: string];
/** Pregunta, opciones y explicación. `es` solo en el primer nivel. */
export type TextQuestion = { en: string; es?: string; options: Options; why: string };

type Eight<T> = [T, T, T, T, T, T, T, T];
type Four<T> = [T, T, T, T];

export type ExamVersion = {
  grammar: Eight<LanguageQuestion>;
  vocabulary: Four<LanguageQuestion>;
  reading: { title: string; text: string[]; questions: Four<TextQuestion> };
  listening: {
    slug: string;
    cast: [number, number];
    situation: string;
    lines: Scene["lines"];
    questions: Four<TextQuestion>;
  };
};

export const EXAMS: Record<SceneLevel, [ExamVersion, ExamVersion]> = {
  // ---------- Muy sencilla ----------
  inicial: [
    {
      grammar: [
        ["My name ___ Anna.", ["is", "are", "am"], "pri-presentarse", "«My name» es una sola cosa: lleva «is»."],
        [
          "How ___ are you? — I'm nine.",
          ["old", "many", "big"],
          "pri-presentarse",
          "La edad se pregunta con «How old…?».",
        ],
        ["I've ___ two brothers.", ["got", "get", "have"], "pri-familia", "«I've got» significa «tengo»."],
        [
          "The ball is not on the table. It's ___ the table.",
          ["under", "on", "at"],
          "pri-casa",
          "«Under» es «debajo de».",
        ],
        [
          "She ___ to school every day.",
          ["goes", "go", "going"],
          "pri-rutinas",
          "Con «she», el verbo lleva -s: «goes».",
        ],
        ["My birthday is ___ July.", ["in", "on", "at"], "pri-la-hora", "Con los meses se usa «in»."],
        [
          "___ you swim? — Yes, I can.",
          ["Can", "Do", "Are"],
          "pri-tiempo-libre",
          "Si se contesta «I can», se pregunta con «Can».",
        ],
        [
          "I like ___ books.",
          ["reading", "read", "reads"],
          "pri-tiempo-libre",
          "Después de «like», el verbo va en -ing.",
        ],
      ],
      vocabulary: [
        ["My mother's sister is my ___.", ["aunt", "uncle", "cousin"], "pri-familia", "«Aunt» es «tía»."],
        ["You cook in the ___.", ["kitchen", "bathroom", "bedroom"], "pri-casa", "«Kitchen» es «cocina»."],
        [
          "You can buy bread at the ___.",
          ["supermarket", "library", "museum"],
          "pri-lugares",
          "El pan se compra en el «supermarket». «Library» es «biblioteca».",
        ],
        [
          "The opposite of big is ___.",
          ["small", "tall", "old"],
          "pri-descripciones",
          "Lo contrario de «grande» es «small», «pequeño».",
        ],
      ],
      reading: {
        title: "My Dog Max",
        text: [
          "This is my dog. His name is Max. He is brown and white and he is four years old. He has got short legs and long ears.",
          "Every morning, Max and I go to the park. He likes running, but he doesn't like water. At night he sleeps in the kitchen.",
        ],
        questions: [
          {
            en: "What colour is Max?",
            es: "¿De qué color es Max?",
            options: ["Brown and white", "Black and white", "Brown and black"],
            why: "«He is brown and white».",
          },
          {
            en: "How old is he?",
            es: "¿Cuántos años tiene?",
            options: ["Four", "Five", "Fourteen"],
            why: "«He is four years old».",
          },
          {
            en: "Where do they go every morning?",
            es: "¿Adónde van cada mañana?",
            options: ["To the park", "To school", "To the beach"],
            why: "«Every morning, Max and I go to the park».",
          },
          {
            en: "What doesn't Max like?",
            es: "¿Qué no le gusta a Max?",
            options: ["Water", "Running", "The kitchen"],
            why: "«He doesn't like water».",
          },
        ],
      },
      listening: {
        slug: "prueba-inicial-1",
        cast: [2, 8],
        situation: "Una niña y un niño hablan de una bici.",
        lines: [
          [0, "Hi, Arthur! Is that your bike?", "¡Hola, Arthur! ¿Esa es tu bici?"],
          [1, "Yes, it is. It's new. It's blue.", "Sí. Es nueva. Es azul."],
          [0, "It's great! Can I ride it?", "¡Es genial! ¿Puedo montar?"],
          [1, "Yes, you can. But not today. It's raining.", "Sí. Pero hoy no. Está lloviendo."],
          [0, "OK. Can we go to the park on Saturday?", "Vale. ¿Podemos ir al parque el sábado?"],
          [1, "Yes! At ten o'clock.", "¡Sí! A las diez."],
          [0, "Good. I can bring some apples.", "Bien. Yo puedo llevar manzanas."],
          [1, "And I can bring orange juice!", "¡Y yo, zumo de naranja!"],
        ],
        questions: [
          {
            en: "What colour is the bike?",
            es: "¿De qué color es la bici?",
            options: ["Blue", "Red", "Green"],
            why: "«It's new. It's blue».",
          },
          {
            en: "Why not today?",
            es: "¿Por qué hoy no?",
            options: ["It's raining", "It's late", "The bike is old"],
            why: "«Not today. It's raining».",
          },
          {
            en: "When can they go to the park?",
            es: "¿Cuándo pueden ir al parque?",
            options: ["On Saturday", "On Sunday", "On Friday"],
            why: "«Can we go to the park on Saturday? — Yes!».",
          },
          {
            en: "What can the girl bring?",
            es: "¿Qué puede llevar la niña?",
            options: ["Apples", "Orange juice", "Sandwiches"],
            why: "La niña dice «I can bring some apples». El zumo lo lleva el niño.",
          },
        ],
      },
    },
    {
      grammar: [
        [
          "Where are you ___? — I'm from Spain.",
          ["from", "to", "at"],
          "pri-presentarse",
          "Para decir de dónde eres se usa «from».",
        ],
        [
          "This is my friend. ___ name is Tom.",
          ["His", "He", "He's"],
          "pri-presentarse",
          "«His name» es «su nombre», de él.",
        ],
        ["There ___ two beds in my room.", ["are", "is", "be"], "pri-casa", "Son dos camas: «there are»."],
        [
          "My grandparents ___ got a big garden.",
          ["have", "has", "is"],
          "pri-familia",
          "«My grandparents» son dos: «have got».",
        ],
        [
          "I ___ breakfast at eight o'clock.",
          ["have", "go", "play"],
          "pri-rutinas",
          "«Desayunar» es «have breakfast».",
        ],
        ["We have English ___ Monday.", ["on", "in", "at"], "pri-la-hora", "Con los días se usa «on»."],
        [
          "___ she like football? — Yes, she does.",
          ["Does", "Do", "Is"],
          "pri-tiempo-libre",
          "Con «she» se pregunta con «Does».",
        ],
        [
          "These ___ my new shoes.",
          ["are", "is", "am"],
          "pri-descripciones",
          "«These» habla de varias cosas: lleva «are».",
        ],
      ],
      vocabulary: [
        [
          "My father's father is my ___.",
          ["grandfather", "brother", "uncle"],
          "pri-familia",
          "«Grandfather» es «abuelo».",
        ],
        ["3:30 is ___ past three.", ["half", "quarter", "ten"], "pri-la-hora", "Las tres y media: «half past three»."],
        [
          "I'm ill. I'm going to the ___.",
          ["hospital", "cinema", "library"],
          "pri-lugares",
          "Si te encuentras mal, vas al «hospital».",
        ],
        [
          "In winter it's cold. I wear a ___.",
          ["coat", "T-shirt", "swimsuit"],
          "pri-descripciones",
          "«Coat» es «abrigo».",
        ],
      ],
      reading: {
        title: "Lucy's Room",
        text: [
          "Hello! I'm Lucy and this is my bedroom. It isn't big, but I like it. My bed is next to the window. There is a desk and there are a lot of books.",
          "My favourite thing is a green lamp. It's a present from my grandmother. I do my homework here after school, and my cat sleeps on the chair.",
        ],
        questions: [
          {
            en: "Where is the bed?",
            es: "¿Dónde está la cama?",
            options: ["Next to the window", "Next to the door", "Next to the desk"],
            why: "«My bed is next to the window».",
          },
          {
            en: "What is Lucy's favourite thing?",
            es: "¿Cuál es su cosa favorita?",
            options: ["The lamp", "The desk", "The books"],
            why: "«My favourite thing is a green lamp».",
          },
          {
            en: "Who is the present from?",
            es: "¿De quién es el regalo?",
            options: ["Her grandmother", "Her mother", "Her friend"],
            why: "«It's a present from my grandmother».",
          },
          {
            en: "Where does the cat sleep?",
            es: "¿Dónde duerme el gato?",
            options: ["On the chair", "On the bed", "On the desk"],
            why: "«My cat sleeps on the chair».",
          },
        ],
      },
      listening: {
        slug: "prueba-inicial-2",
        cast: [10, 32],
        situation: "Un niño compra en una tienda.",
        lines: [
          [0, "Good morning! Can I help you?", "¡Buenos días! ¿Te ayudo?"],
          [1, "Yes, please. Have you got any bananas?", "Sí, por favor. ¿Tiene plátanos?"],
          [0, "Yes, we have. How many do you want?", "Sí. ¿Cuántos quieres?"],
          [1, "Six, please.", "Seis, por favor."],
          [0, "Here you are. Anything else?", "Aquí tienes. ¿Algo más?"],
          [1, "A bottle of milk, please. It's for my mum.", "Una botella de leche, por favor. Es para mi madre."],
          [0, "That's four euros.", "Son cuatro euros."],
          [1, "Here you are. Thank you! Goodbye!", "Aquí tiene. ¡Gracias! ¡Adiós!"],
        ],
        questions: [
          {
            en: "What fruit does the boy want?",
            es: "¿Qué fruta quiere el niño?",
            options: ["Bananas", "Apples", "Oranges"],
            why: "«Have you got any bananas?».",
          },
          {
            en: "How many does he want?",
            es: "¿Cuántas quiere?",
            options: ["Six", "Four", "Five"],
            why: "«Six, please». Cuatro son los euros.",
          },
          {
            en: "Who is the milk for?",
            es: "¿Para quién es la leche?",
            options: ["His mum", "His sister", "His grandad"],
            why: "«It's for my mum».",
          },
          {
            en: "How much is it?",
            es: "¿Cuánto cuesta?",
            options: ["Four euros", "Six euros", "Fourteen euros"],
            why: "«That's four euros».",
          },
        ],
      },
    },
  ],

  // ---------- A1–A2 ----------
  a1_a2: [
    {
      grammar: [
        [
          "Look! It ___ outside, so take an umbrella.",
          ["is raining", "rains", "rain"],
          "sec-presente",
          "Está pasando ahora: presente continuo, «is raining».",
        ],
        [
          "We ___ dinner when the phone rang.",
          ["were having", "are having", "have"],
          "sec-pasado",
          "Lo que estaba pasando cuando algo lo interrumpió: «were having».",
        ],
        [
          "___ you see Marta at the party last night?",
          ["Did", "Do", "Were"],
          "sec-pasado",
          "Las preguntas en pasado llevan «Did» y el verbo normal.",
        ],
        [
          "If you ___ now, you'll catch the bus.",
          ["leave", "will leave", "left"],
          "sec-futuro",
          "Después de «if» va el presente, aunque hable del futuro.",
        ],
        [
          "This is the ___ film I've ever seen.",
          ["funniest", "funnier", "most funny"],
          "sec-comparativos",
          "«Funny» es corta y acaba en -y: «the funniest».",
        ],
        [
          "How ___ sugar do you take in your tea?",
          ["much", "many", "few"],
          "sec-cantidades",
          "El azúcar no se cuenta: «how much».",
        ],
        [
          "You ___ wear a helmet on a motorbike. It's the law.",
          ["have to", "don't have to", "shouldn't"],
          "sec-obligacion",
          "Si lo manda la ley, es obligatorio: «have to».",
        ],
        [
          "You look tired. You ___ go to bed earlier.",
          ["should", "shouldn't", "ought"],
          "sec-consejos",
          "Para aconsejar, «should». «Ought» necesitaría «to».",
        ],
      ],
      vocabulary: [
        [
          "I've got a ___. I need to go to the dentist.",
          ["toothache", "headache", "stomach ache"],
          "sec-salud",
          "«Toothache» es dolor de muelas: por eso va al dentista.",
        ],
        [
          "My phone is dead. I need to ___ it.",
          ["charge", "download", "print"],
          "sec-tecnologia",
          "«Charge» es cargar la batería.",
        ],
        [
          "The ___ says it will be sunny tomorrow.",
          ["weather forecast", "wildlife", "rubbish"],
          "sec-naturaleza",
          "«Weather forecast» es el pronóstico del tiempo.",
        ],
        [
          "I've got a ___ for two nights. My name is Torres.",
          ["booking", "ticket", "receipt"],
          "at-the-hotel",
          "La reserva de un hotel es «booking».",
        ],
      ],
      reading: {
        title: "A Favour",
        text: [
          "Hi Ben, I can't come to football practice this afternoon because I hurt my foot yesterday. I was running for the bus and I fell. It isn't serious, but the doctor told me to rest for a week.",
          "Could you do me a favour? My trainers and my water bottle are still in the changing room. Can you bring them to school tomorrow? I'll be in the library at lunchtime because I can't walk very far.",
          "By the way, don't forget that Saturday's match starts at ten, not at eleven. I can't play, but I'm going to come and watch! Thanks, Dani",
        ],
        questions: [
          {
            en: "Why can't Dani go to football practice?",
            options: ["Because of an injury", "Because the bus is late", "Because of an exam"],
            why: "«I hurt my foot yesterday». «Injury» es «lesión».",
          },
          {
            en: "What does Dani ask Ben to do?",
            options: ["Bring some things to school", "Call the doctor", "Clean the changing room"],
            why: "Le pide las zapatillas y la botella: «Can you bring them to school tomorrow?».",
          },
          {
            en: "Where will Dani be at lunchtime tomorrow?",
            options: ["In the library", "In the changing room", "At the bus stop"],
            why: "«I'll be in the library at lunchtime».",
          },
          {
            en: "What is Dani going to do on Saturday?",
            options: ["Watch the match", "Play in the match", "Stay at home"],
            why: "«I can't play, but I'm going to come and watch!».",
          },
        ],
      },
      listening: {
        slug: "prueba-a1-a2-1",
        cast: [9, 16],
        situation: "Una mujer pregunta por un tren en la estación.",
        lines: [
          [
            0,
            "Excuse me, what time is the next train to Oxford?",
            "Disculpa, ¿a qué hora sale el próximo tren a Oxford?",
          ],
          [
            1,
            "There's one at quarter past four, but it's full. The next one is at five o'clock.",
            "Hay uno a las cuatro y cuarto, pero está lleno. El siguiente es a las cinco.",
          ],
          [0, "Oh, OK. I'll take that one. How long does it take?", "Ah, vale. Cojo ese. ¿Cuánto tarda?"],
          [1, "About an hour. You'll get there at six.", "Una hora, más o menos. Llegarás a las seis."],
          [0, "That's fine. How much is a return ticket?", "Perfecto. ¿Cuánto cuesta el billete de ida y vuelta?"],
          [1, "It's eighteen pounds, or twelve if you're a student.", "Dieciocho libras, o doce si eres estudiante."],
          [0, "I'm a teacher, so eighteen! Which platform is it?", "Soy profesora, así que ¡dieciocho! ¿Qué andén es?"],
          [1, "Platform seven. Go past the café and turn left.", "El siete. Pasa la cafetería y gira a la izquierda."],
        ],
        questions: [
          {
            en: "What time is the woman's train?",
            options: ["At five o'clock", "At quarter past four", "At six o'clock"],
            why: "El de las cuatro y cuarto está lleno y a las seis llega: coge el de las cinco.",
          },
          {
            en: "How long is the journey?",
            options: ["About an hour", "About two hours", "Half an hour"],
            why: "«How long does it take? — About an hour».",
          },
          {
            en: "How much is her ticket?",
            options: ["Eighteen pounds", "Twelve pounds", "Eighty pounds"],
            why: "Doce es para estudiantes, y ella es profesora: «so eighteen!».",
          },
          {
            en: "How does she get to the platform?",
            options: ["She turns left after the café", "She turns right after the café", "She goes through the café"],
            why: "«Go past the café and turn left».",
          },
        ],
      },
    },
    {
      grammar: [
        [
          "My sister usually ___ to work by bike.",
          ["goes", "is going", "go"],
          "sec-presente",
          "«Usually» habla de una costumbre: presente simple, con -es.",
        ],
        [
          "I ___ breakfast this morning because I got up late.",
          ["didn't have", "didn't had", "don't have"],
          "sec-pasado",
          "La negación en pasado es «didn't» y el verbo normal.",
        ],
        [
          "Those clouds are very dark. It ___ rain.",
          ["is going to", "goes to", "will to"],
          "sec-futuro",
          "Si se ve venir, se usa «be going to».",
        ],
        [
          "My bag is heavier ___ yours.",
          ["than", "that", "as"],
          "sec-comparativos",
          "Las comparaciones con -er llevan «than».",
        ],
        [
          "She isn't as tall ___ her brother.",
          ["as", "than", "like"],
          "sec-comparativos",
          "«Not as… as»: «no tan… como».",
        ],
        [
          "There are only ___ biscuits left.",
          ["a few", "a little", "much"],
          "sec-cantidades",
          "Las galletas se cuentan: «a few», «unas pocas».",
        ],
        [
          "You ___ use your phone during the exam. It's not allowed.",
          ["mustn't", "don't have to", "should"],
          "sec-obligacion",
          "Está prohibido: «mustn't». «Don't have to» es «no hace falta».",
        ],
        [
          "Why ___ you ask your teacher for help?",
          ["don't", "aren't", "haven't"],
          "sec-consejos",
          "«Why don't you…?» sirve para sugerir algo.",
        ],
      ],
      vocabulary: [
        [
          "Take this ___ twice a day after meals.",
          ["medicine", "temperature", "cough"],
          "sec-salud",
          "Lo que se toma es «medicine». «Cough» es «tos».",
        ],
        [
          "I can't log in: I've forgotten my ___.",
          ["password", "screen", "keyboard"],
          "sec-tecnologia",
          "«Password» es «contraseña».",
        ],
        [
          "We should ___ glass and paper instead of throwing them away.",
          ["recycle", "waste", "pollute"],
          "sec-naturaleza",
          "«Recycle» es «reciclar»; «waste» es «malgastar».",
        ],
        [
          "I'm sorry, she's not here. Can I take a ___?",
          ["message", "word", "letter"],
          "on-the-phone",
          "Al teléfono, «take a message» es tomar un recado.",
        ],
      ],
      reading: {
        title: "The Night Market",
        text: [
          "Every Friday in July, the old town has a night market. It opens at eight in the evening and closes at midnight. You can try food from twelve different countries, and most dishes cost less than five euros. There is live music from nine o'clock, and children can take part in a free painting workshop until ten.",
          "Please don't come by car: the streets are closed to traffic and there is nowhere to park. The number 6 bus stops near the main square, and there are extra buses after the market closes. If it rains, the market will be on Saturday instead.",
        ],
        questions: [
          {
            en: "When does the market finish?",
            options: ["At midnight", "At ten o'clock", "At nine o'clock"],
            why: "«It opens at eight and closes at midnight».",
          },
          {
            en: "What is free?",
            options: ["The painting workshop", "The food", "The bus"],
            why: "«A free painting workshop». La comida cuesta menos de cinco euros.",
          },
          {
            en: "What is the best way to get there?",
            options: ["By bus", "By car", "By train"],
            why: "Piden no ir en coche y hay un autobús, el 6.",
          },
          {
            en: "What happens if it rains?",
            options: ["The market is on a different day", "The market moves indoors", "The market closes early"],
            why: "«The market will be on Saturday instead»: se pasa al sábado.",
          },
        ],
      },
      listening: {
        slug: "prueba-a1-a2-2",
        cast: [31, 25],
        situation: "Lucy habla con su abuela de un viaje.",
        lines: [
          [0, "Hi, Grandma! Did you enjoy your holiday?", "¡Hola, abuela! ¿Lo pasasteis bien en las vacaciones?"],
          [1, "It was wonderful, Lucy! We went to the mountains.", "¡Fue maravilloso, Lucy! Fuimos a la montaña."],
          [0, "I thought you were going to the beach!", "¡Creía que ibais a la playa!"],
          [
            1,
            "We changed our plans because all the beach hotels were full.",
            "Cambiamos de planes porque todos los hoteles de la playa estaban llenos.",
          ],
          [0, "Did you go walking every day?", "¿Salisteis a caminar todos los días?"],
          [
            1,
            "Almost every day. On Wednesday it snowed, so we stayed at the hotel and played cards.",
            "Casi todos. El miércoles nevó, así que nos quedamos en el hotel y jugamos a las cartas.",
          ],
          [0, "Snow in May? That's crazy! Who won?", "¿Nieve en mayo? ¡Qué locura! ¿Quién ganó?"],
          [
            1,
            "Your grandad, of course. I've bought you something, by the way.",
            "Tu abuelo, claro. Por cierto, te he comprado una cosa.",
          ],
          [0, "Really? What is it?", "¿De verdad? ¿Qué es?"],
          [1, "It's a surprise. I'll give it to you on Sunday.", "Es una sorpresa. Te la doy el domingo."],
        ],
        questions: [
          {
            en: "Why did they change their plans?",
            options: ["The hotels were full", "It was too hot", "Grandad was ill"],
            why: "«All the beach hotels were full».",
          },
          {
            en: "What did they do on Wednesday?",
            options: ["They played cards", "They went walking", "They went shopping"],
            why: "Nevó, «so we stayed at the hotel and played cards».",
          },
          { en: "Who won?", options: ["Grandad", "Grandma", "Nobody"], why: "«Your grandad, of course»." },
          {
            en: "When will Lucy get her present?",
            options: ["On Sunday", "On Wednesday", "In May"],
            why: "«I'll give it to you on Sunday».",
          },
        ],
      },
    },
  ],

  // ---------- B1 ----------
  b1: [
    {
      grammar: [
        [
          "I've never ___ sushi before. This is my first time!",
          ["eaten", "ate", "eat"],
          "b1-present-perfect",
          "Con «have» va el participio: eat, ate, eaten.",
        ],
        [
          "We ___ to Rome in 2022.",
          ["went", "have gone", "have been"],
          "b1-present-perfect",
          "Con una fecha terminada se usa el pasado simple.",
        ],
        [
          "If I ___ more time, I would learn to cook.",
          ["had", "have", "would have"],
          "b1-futuro-condicionales",
          "Situación imaginaria: «if» + pasado, y «would» en la otra parte.",
        ],
        [
          "He isn't answering his phone. He ___ be asleep.",
          ["might", "can", "has"],
          "b1-modales",
          "«Might» expresa que es posible.",
        ],
        [
          "You ___ bring any food. There will be plenty.",
          ["don't have to", "must", "have"],
          "b1-modales",
          "No hace falta: «don't have to».",
        ],
        [
          "This bridge ___ in 1890.",
          ["was built", "built", "has built"],
          "b1-pasiva-relativos",
          "El puente no construyó nada: voz pasiva, «was built».",
        ],
        [
          "That's the girl ___ brother plays in a band.",
          ["whose", "who", "which"],
          "b1-pasiva-relativos",
          "«Whose» indica de quién es: «cuyo hermano».",
        ],
        [
          "I'm looking forward to ___ you.",
          ["seeing", "see", "have seen"],
          "b1-verbos",
          "En «look forward to», el verbo siguiente va en -ing.",
        ],
      ],
      vocabulary: [
        [
          "Could you ___ me ten euros until Friday?",
          ["lend", "borrow", "owe"],
          "b1-elegir-palabra",
          "«Lend» es prestar; «borrow», pedir prestado; «owe», deber.",
        ],
        [
          "Hurry up or we'll ___ the train!",
          ["miss", "lose", "fail"],
          "b1-elegir-palabra",
          "Perder un tren es «miss»; perder un objeto, «lose».",
        ],
        [
          "I've worked here ___ three years.",
          ["for", "since", "during"],
          "b1-completar-huecos",
          "«For» va con la duración; «since», con el momento en que empezó.",
        ],
        [
          "The film was ___ good that I watched it twice.",
          ["so", "such", "too"],
          "b1-completar-huecos",
          "«So» + adjetivo + «that»: «tan buena que».",
        ],
      ],
      reading: {
        title: "The Repair Café",
        text: [
          "When Nora's toaster stopped working, she didn't buy a new one. Instead, she took it to a repair café, a place where volunteers help people to fix broken things for free. Nora expected to leave the toaster there and pick it up later, but that isn't how it works. A retired engineer sat down with her, gave her a screwdriver and showed her what to do. Twenty minutes later, the toaster was working again.",
          "There are many of these cafés around the world. Visitors only pay for new parts, although many leave a small amount of money for coffee and cake. The organisers say that the aim is not just to save money or to reduce waste. They want people to feel more confident about repairing things themselves. Nora has already been back twice, but not with anything broken: she now teaches other people how to sew.",
        ],
        questions: [
          {
            en: "What was different from what Nora expected?",
            options: ["She did the repair herself", "It was very expensive", "She had to wait for several days"],
            why: "Creía que dejaría la tostadora allí, pero le dieron un destornillador y le enseñaron a hacerlo.",
          },
          {
            en: "What do visitors have to pay for?",
            options: ["New parts", "The volunteers' time", "Coffee and cake"],
            why: "«Visitors only pay for new parts». Lo del café es voluntario.",
          },
          {
            en: "What do the organisers want?",
            options: ["To give people confidence", "To sell old machines", "To find jobs for engineers"],
            why: "«They want people to feel more confident».",
          },
          {
            en: "Why does Nora go to the café now?",
            options: ["To help other people", "To repair her toaster", "To learn how to sew"],
            why: "«She now teaches other people how to sew»: enseña, no aprende.",
          },
        ],
      },
      listening: {
        slug: "prueba-b1-1",
        cast: [26, 11],
        situation: "Finn y Ariel hablan de los planes para el verano.",
        lines: [
          [0, "Have you decided what to do this summer, Ariel?", "¿Has decidido qué hacer este verano, Ariel?"],
          [
            1,
            "Nearly. I was going to work in my uncle's restaurant, but I've applied for a job at a summer camp instead.",
            "Casi. Iba a trabajar en el restaurante de mi tío, pero he solicitado un trabajo en un campamento.",
          ],
          [
            0,
            "Why did you change your mind? Doesn't the restaurant pay better?",
            "¿Por qué has cambiado de idea? ¿No pagan más en el restaurante?",
          ],
          [
            1,
            "It does, but I want to be a teacher, so working with kids will be more useful.",
            "Sí, pero quiero ser profesora, así que trabajar con niños me será más útil.",
          ],
          [0, "That makes sense. When will you know if you've got it?", "Tiene sentido. ¿Cuándo sabrás si te lo dan?"],
          [
            1,
            "They've already interviewed me. They said they'd email me before Thursday.",
            "Ya me han hecho la entrevista. Dijeron que me escribirían antes del jueves.",
          ],
          [0, "And if they say no?", "¿Y si te dicen que no?"],
          [
            1,
            "Then I'll take a first-aid course and try again next year. Most camps ask for one anyway.",
            "Entonces haré un curso de primeros auxilios y lo intentaré el año que viene. La mayoría de los campamentos lo piden.",
          ],
          [
            0,
            "I might apply as well. Do they still need people?",
            "A lo mejor yo también lo solicito. ¿Aún necesitan gente?",
          ],
          [
            1,
            "I think so, but the closing date is tomorrow, so don't leave it too late!",
            "Creo que sí, pero el plazo acaba mañana, ¡así que no lo dejes para el final!",
          ],
        ],
        questions: [
          {
            en: "Where does Ariel want to work this summer?",
            options: ["At a summer camp", "In a restaurant", "In a school"],
            why: "El restaurante era el primer plan: ahora quiere el campamento.",
          },
          {
            en: "Why does she prefer that job?",
            options: ["It will help her in the future", "It pays more", "It's closer to home"],
            why: "Quiere ser profesora, y trabajar con niños «will be more useful».",
          },
          {
            en: "What is Ariel waiting for?",
            options: ["An email", "An interview", "A phone call"],
            why: "La entrevista ya la ha hecho: «they'd email me before Thursday».",
          },
          {
            en: "What should Finn do?",
            options: ["Apply soon", "Take a course first", "Wait until next year"],
            why: "«The closing date is tomorrow»: tiene que darse prisa.",
          },
        ],
      },
    },
    {
      grammar: [
        [
          "She ___ her keys, so she can't open the door.",
          ["has lost", "lose", "was losing"],
          "b1-present-perfect",
          "Pasó antes y se nota ahora: «has lost».",
        ],
        [
          "Have you finished your homework ___?",
          ["yet", "still", "ever"],
          "b1-present-perfect",
          "En las preguntas, «yet» significa «ya».",
        ],
        [
          "If you heat ice, it ___.",
          ["melts", "melted", "would melt"],
          "b1-futuro-condicionales",
          "Lo que pasa siempre: presente en las dos partes.",
        ],
        [
          "I'll call you when I ___ home.",
          ["get", "will get", "got"],
          "b1-futuro-condicionales",
          "Después de «when», para hablar del futuro, va el presente.",
        ],
        [
          "They've just run a marathon. They ___ be exhausted.",
          ["must", "can't", "mustn't"],
          "b1-modales",
          "Una deducción muy segura: «must be».",
        ],
        [
          "English ___ in many countries.",
          ["is spoken", "speaks", "is speaking"],
          "b1-pasiva-relativos",
          "El inglés «se habla»: voz pasiva, «is spoken».",
        ],
        [
          "This is the village ___ my grandparents met.",
          ["where", "which", "who"],
          "b1-pasiva-relativos",
          "Para un lugar donde pasa algo, «where».",
        ],
        [
          "He decided ___ his job.",
          ["to leave", "leaving", "leave"],
          "b1-verbos",
          "«Decide» va seguido de «to» y el verbo.",
        ],
      ],
      vocabulary: [
        [
          "Don't ___ me of the accident. I want to forget it.",
          ["remind", "remember", "record"],
          "b1-elegir-palabra",
          "«Remind» es recordarle algo a alguien; «remember», acordarse.",
        ],
        [
          "She ___ a lot of money last year because she stopped eating out.",
          ["saved", "spent", "wasted"],
          "b1-elegir-palabra",
          "Si dejó de comer fuera, ahorró: «saved».",
        ],
        ["I'm not interested ___ politics.", ["in", "on", "about"], "b1-completar-huecos", "Siempre «interested in»."],
        [
          "The shop is closed ___ to a technical problem.",
          ["due", "because", "since"],
          "b1-avisos-mensajes",
          "«Due to» es «debido a»; «because» iría con «of».",
        ],
      ],
      reading: {
        title: "A Library of People",
        text: [
          "In some cities, you can visit a library where the “books” are people. Each “book” has a title, such as “Firefighter” or “I Moved Here at Seventy”, and readers can borrow that person for a thirty-minute conversation. The idea began in Copenhagen in 2000, and its purpose is simple: to help people to talk to someone they would probably never meet.",
          "Omar, a nurse, volunteered to be a book last spring. He was nervous because he thought nobody would choose him. In fact, six people did. Most of them asked about his work at night, but one teenager wanted to know how he deals with bad days. “It was a question my own friends had never asked me,” he says. “I left thinking that I'd learned more than my readers.”",
        ],
        questions: [
          {
            en: "What can you do at this library?",
            options: ["Talk to someone new", "Buy old books", "Learn to be a firefighter"],
            why: "Los «libros» son personas con las que se conversa media hora.",
          },
          {
            en: "What is the purpose of the idea?",
            options: ["To bring different people together", "To make people read more", "To find new nurses"],
            why: "«To help people to talk to someone they would probably never meet».",
          },
          {
            en: "How did Omar feel before he started?",
            options: ["Worried that nobody would pick him", "Sure that it would go well", "Tired after work"],
            why: "«He was nervous because he thought nobody would choose him».",
          },
          {
            en: "What did Omar think afterwards?",
            options: ["He had learned a lot", "The questions were too personal", "His friends should do it too"],
            why: "«I'd learned more than my readers».",
          },
        ],
      },
      listening: {
        slug: "prueba-b1-2",
        cast: [15, 12],
        situation: "Arwen llama a Malik por un anuncio.",
        lines: [
          [
            0,
            "Hi, I'm calling about the bike you're selling. Is it still available?",
            "Hola, llamo por la bici que vendes. ¿Sigue disponible?",
          ],
          [
            1,
            "Yes, it is. Another woman came to see it this morning, but she said it was too big for her.",
            "Sí. Esta mañana vino otra mujer a verla, pero dijo que era demasiado grande para ella.",
          ],
          [0, "Great. How old is it?", "Genial. ¿Cuánto tiempo tiene?"],
          [
            1,
            "I bought it two years ago, but I've hardly used it because I moved closer to work.",
            "La compré hace dos años, pero casi no la he usado porque me mudé más cerca del trabajo.",
          ],
          [0, "Is there anything wrong with it?", "¿Tiene algún problema?"],
          [
            1,
            "The brakes are fine, but the front light doesn't work. That's why I've reduced the price.",
            "Los frenos van bien, pero la luz delantera no funciona. Por eso he bajado el precio.",
          ],
          [0, "So it's a hundred and twenty now?", "Entonces ¿ahora son ciento veinte?"],
          [1, "That's right. It was a hundred and fifty.", "Eso es. Eran ciento cincuenta."],
          [0, "Could I come and try it this evening?", "¿Podría ir a probarla esta tarde?"],
          [
            1,
            "I'm working until nine, but tomorrow afternoon would be fine.",
            "Trabajo hasta las nueve, pero mañana por la tarde me viene bien.",
          ],
        ],
        questions: [
          {
            en: "Why didn't the other woman buy the bike?",
            options: ["It was the wrong size", "It was too expensive", "The brakes didn't work"],
            why: "«She said it was too big for her».",
          },
          {
            en: "Why hasn't Malik used it much?",
            options: ["He lives near his job now", "He has bought another one", "It's uncomfortable"],
            why: "«I moved closer to work».",
          },
          {
            en: "What needs repairing?",
            options: ["The front light", "The brakes", "The wheels"],
            why: "«The front light doesn't work»; los frenos van bien.",
          },
          {
            en: "When can Arwen try the bike?",
            options: ["Tomorrow afternoon", "This evening", "Tonight, after nine"],
            why: "Hoy él trabaja: «tomorrow afternoon would be fine».",
          },
        ],
      },
    },
  ],

  // ---------- B2 ----------
  b2: [
    {
      grammar: [
        [
          "By next June, I ___ here for ten years.",
          ["will have worked", "will work", "have worked"],
          "b2-tiempos-deducciones",
          "«By» + futuro: futuro perfecto, «will have worked».",
        ],
        [
          "The ground is wet. It ___ have rained during the night.",
          ["must", "should", "can"],
          "b2-tiempos-deducciones",
          "Deducción segura sobre el pasado: «must have» + participio.",
        ],
        [
          "If I ___ about the train strike, I would have driven.",
          ["had known", "knew", "would know"],
          "b2-condicionales-deseos",
          "Algo que ya no se puede cambiar: «if» + «had known».",
        ],
        [
          "I wish I ___ so much last night.",
          ["hadn't eaten", "didn't eat", "haven't eaten"],
          "b2-condicionales-deseos",
          "Lamentar algo pasado: «wish» + «had» + participio.",
        ],
        [
          "She asked me where ___.",
          ["I had been", "had I been", "have I been"],
          "b2-estilo-indirecto-pasivas",
          "En una pregunta indirecta, primero va el sujeto.",
        ],
        [
          "The suspect ___ to have left the country.",
          ["is believed", "believes", "is believing"],
          "b2-estilo-indirecto-pasivas",
          "«Se cree que…»: «is believed to have…».",
        ],
        [
          "Not only ___ late, but he also forgot the tickets.",
          ["did he arrive", "he arrived", "he did arrive"],
          "b2-transformar-frases",
          "Tras «Not only» al principio, el orden es el de una pregunta.",
        ],
        [
          "I'd rather you ___ anyone about this.",
          ["didn't tell", "don't tell", "not tell"],
          "b2-transformar-frases",
          "«I'd rather you» va seguido de pasado.",
        ],
      ],
      vocabulary: [
        [
          "They had to call ___ the match because of the storm.",
          ["off", "out", "up"],
          "b2-phrasal-verbs",
          "«Call off» es cancelar.",
        ],
        [
          "I can't ___ up with this noise any longer.",
          ["put", "get", "take"],
          "b2-phrasal-verbs",
          "«Put up with» es aguantar.",
        ],
        [
          "Nobody believed him: his story was completely ___.",
          ["unconvincing", "unconvinced", "convinced"],
          "b2-formar-palabras",
          "La historia no convence: «unconvincing». «Unconvinced» lo está quien la oye.",
        ],
        [
          "The new rules will ___ effect in January.",
          ["take", "make", "do"],
          "b2-elegir-palabra",
          "«Take effect» es entrar en vigor.",
        ],
      ],
      reading: {
        title: "The Case for Boredom",
        text: [
          "Few of us choose to be bored. Given five minutes in a queue, most people reach for their phones almost without noticing. Yet some psychologists argue that, by removing every empty moment, we may be losing something valuable. In one British study, volunteers who had first been asked to copy numbers from a phone book went on to suggest more uses for a pair of plastic cups than those who had not. One explanation is that a dull task leaves the mind free to wander, and a wandering mind makes unexpected connections.",
          "This doesn't mean that boredom is always good for us. Teachers know that a bored class rarely produces brilliant ideas. The difference seems to lie in how long it lasts and whether we can do anything about it. So perhaps the answer is not to seek out tedious tasks, but simply to stop running away from them. The next time your train is late, you might try looking out of the window instead.",
        ],
        questions: [
          {
            en: "What does the writer say about people in queues?",
            options: [
              "They check their phones automatically",
              "They enjoy having time to think",
              "They often complain",
            ],
            why: "«Reach for their phones almost without noticing»: sin darse cuenta.",
          },
          {
            en: "What did the volunteers who copied numbers do better?",
            options: ["Come up with ideas", "Remember the numbers", "Concentrate on dull tasks"],
            why: "Propusieron más usos para unos vasos de plástico.",
          },
          {
            en: "What does the writer admit in the second paragraph?",
            options: ["Boredom isn't always helpful", "The study was badly done", "Lessons should be duller"],
            why: "«This doesn't mean that boredom is always good for us».",
          },
          {
            en: "What does the writer suggest?",
            options: [
              "Accepting empty moments when they come",
              "Looking for boring tasks every day",
              "Travelling less by train",
            ],
            why: "«Not to seek out tedious tasks, but simply to stop running away from them».",
          },
        ],
      },
      listening: {
        slug: "prueba-b2-1",
        cast: [22, 27],
        situation: "Watson entrevista a Éowyn sobre su cambio de trabajo.",
        lines: [
          [
            0,
            "You left a well-paid job in a bank to make cheese. Did people think you'd lost your mind?",
            "Dejaste un trabajo bien pagado en un banco para hacer queso. ¿La gente pensó que te habías vuelto loca?",
          ],
          [
            1,
            "Most of them did! My father was the only one who didn't try to talk me out of it.",
            "¡La mayoría! Mi padre fue el único que no intentó quitármelo de la cabeza.",
          ],
          [0, "What made you take the decision?", "¿Qué te llevó a decidirte?"],
          [
            1,
            "It wasn't that I hated the bank. I'd simply reached a point where I could predict every single day.",
            "No es que odiara el banco. Simplemente había llegado a un punto en que podía predecir cada día.",
          ],
          [0, "And was it harder than you expected?", "¿Y fue más difícil de lo que esperabas?"],
          [
            1,
            "Making the cheese was the easy part. What nearly finished me off was the paperwork.",
            "Hacer el queso era lo fácil. Lo que casi acaba conmigo fue el papeleo.",
          ],
          [0, "You almost gave up, didn't you?", "Estuviste a punto de dejarlo, ¿verdad?"],
          [
            1,
            "In the second year, yes. If a local restaurant hadn't placed a huge order, I'd have had to close.",
            "El segundo año, sí. Si un restaurante de la zona no hubiera hecho un pedido enorme, habría tenido que cerrar.",
          ],
          [0, "Any regrets?", "¿Te arrepientes de algo?"],
          [
            1,
            "Only that I didn't do it sooner. Although I do miss having paid holidays!",
            "Solo de no haberlo hecho antes. Aunque ¡sí que echo de menos las vacaciones pagadas!",
          ],
        ],
        questions: [
          {
            en: "How did her father react?",
            options: ["He didn't try to stop her", "He thought she was crazy", "He lent her money"],
            why: "«The only one who didn't try to talk me out of it»: no intentó disuadirla.",
          },
          {
            en: "Why did she leave the bank?",
            options: ["It had become too predictable", "She hated working there", "The pay was poor"],
            why: "«I could predict every single day». No odiaba el banco y pagaban bien.",
          },
          {
            en: "What did she find hardest?",
            options: ["Dealing with paperwork", "Making the cheese", "Finding customers"],
            why: "«What nearly finished me off was the paperwork».",
          },
          {
            en: "What saved her business?",
            options: ["An order from a restaurant", "A loan from the bank", "Help from her father"],
            why: "Sin el pedido del restaurante, «I'd have had to close».",
          },
        ],
      },
    },
    {
      grammar: [
        [
          "I'm exhausted. I ___ the kitchen all day.",
          ["have been painting", "paint", "had painted"],
          "b2-tiempos-deducciones",
          "Una actividad larga cuyo efecto se nota ahora: «have been painting».",
        ],
        [
          "That can't ___ been Julia. She's in Canada.",
          ["have", "had", "has"],
          "b2-tiempos-deducciones",
          "Después de un modal, siempre «have»: «can't have been».",
        ],
        [
          "Unless you ___ early, you won't get a seat.",
          ["book", "don't book", "will book"],
          "b2-condicionales-deseos",
          "«Unless» ya significa «si no»: no lleva otra negación.",
        ],
        [
          "If only I ___ speak Japanese!",
          ["could", "can", "would"],
          "b2-condicionales-deseos",
          "Desear algo que ahora no es verdad: «if only» + pasado.",
        ],
        [
          "He denied ___ the window.",
          ["breaking", "to break", "break"],
          "b2-estilo-indirecto-pasivas",
          "«Deny» va seguido de -ing.",
        ],
        [
          "I had my hair ___ yesterday.",
          ["cut", "cutting", "to cut"],
          "b2-estilo-indirecto-pasivas",
          "Lo hizo otra persona: «have something done».",
        ],
        [
          "No sooner had we sat down ___ the lights went out.",
          ["than", "that", "as"],
          "b2-transformar-frases",
          "«No sooner… than»: «en cuanto…».",
        ],
        [
          "___ being tired, she finished the race.",
          ["Despite", "Although", "However"],
          "b2-completar-huecos",
          "«Despite» va con -ing; «although» necesitaría un sujeto y un verbo.",
        ],
      ],
      vocabulary: [
        [
          "I came ___ an old photo while I was tidying up.",
          ["across", "over", "up"],
          "b2-phrasal-verbs",
          "«Come across» es encontrar por casualidad.",
        ],
        [
          "They've put ___ the meeting until Monday.",
          ["off", "out", "away"],
          "b2-phrasal-verbs",
          "«Put off» es aplazar.",
        ],
        [
          "Her ___ to detail is impressive.",
          ["attention", "attentive", "attending"],
          "b2-formar-palabras",
          "Hace falta un sustantivo: «attention to detail».",
        ],
        [
          "You should ___ advantage of the good weather.",
          ["take", "make", "have"],
          "b2-elegir-palabra",
          "«Take advantage of» es aprovechar.",
        ],
      ],
      reading: {
        title: "Same Place, Same Table",
        text: [
          "Every August, the Harrisons drive six hours to the same village, rent the same cottage and eat at the same table in the same pub. Their friends, who post photographs from a different continent each year, find this hard to understand. “They assume we lack imagination,” says Paula Harrison, “but we've simply stopped treating holidays as a competition.”",
          "She may have a point. Planning a trip to an unfamiliar place can be thrilling, but it also demands endless decisions, and decisions are tiring. Those who return to a familiar spot skip that stage altogether. They also tend to notice what first-time visitors miss: that the baker has retired, or that the path by the river has moved.",
          "There is a price, of course. The Harrisons admit that the summer the pub closed for repairs, they felt almost lost. “It made us realise how fixed our habits had become,” Paula laughs. The following year they did something radical: they rented the cottage next door.",
        ],
        questions: [
          {
            en: "What do the Harrisons' friends think of them?",
            options: ["They aren't very imaginative", "They spend too much", "They are too competitive"],
            why: "«They assume we lack imagination»: les falta imaginación.",
          },
          {
            en: "What advantage of returning does the writer mention?",
            options: ["There are fewer decisions to make", "It costs less", "You meet more tourists"],
            why: "Quien vuelve se salta las «endless decisions».",
          },
          {
            en: "What did the Harrisons learn when the pub closed?",
            options: [
              "How much they depended on routine",
              "That the village had changed for the worse",
              "That they needed a longer holiday",
            ],
            why: "«It made us realise how fixed our habits had become».",
          },
          {
            en: "How would you describe the last sentence?",
            options: ["Humorous", "Critical", "Worried"],
            why: "Llama «radical» a alquilar la casa de al lado: es una broma.",
          },
        ],
      },
      listening: {
        slug: "prueba-b2-2",
        cast: [21, 17],
        situation: "Wendy y Ajax comentan un documental.",
        lines: [
          [0, "So, what did you make of the documentary?", "Bueno, ¿qué te ha parecido el documental?"],
          [
            1,
            "To be honest, I expected to be bored stiff, but it had me hooked from the start.",
            "Sinceramente, esperaba aburrirme como una ostra, pero me enganchó desde el principio.",
          ],
          [
            0,
            "Really? I thought it dragged a bit in the middle.",
            "¿En serio? A mí se me hizo un poco largo por la mitad.",
          ],
          [
            1,
            "You mean the interviews with the scientists? Those were the best bit!",
            "¿Las entrevistas con los científicos? ¡Eso era lo mejor!",
          ],
          [
            0,
            "I'd have preferred to see more of the whales themselves. They only appeared for about ten minutes.",
            "Yo habría preferido ver más a las ballenas. Solo salieron unos diez minutos.",
          ],
          [
            1,
            "Fair enough, but I suppose that was the point: how rare it is to see one.",
            "Es verdad, pero supongo que esa era la idea: lo raro que es ver una.",
          ],
          [
            0,
            "I hadn't thought of it like that. I must say the photography was stunning.",
            "No lo había pensado así. Hay que decir que la fotografía era impresionante.",
          ],
          [
            1,
            "Absolutely. I've no idea how they filmed those underwater scenes.",
            "Totalmente. No tengo ni idea de cómo rodaron esas escenas bajo el agua.",
          ],
          [
            0,
            "There's a talk by the director next Thursday. Shall we go?",
            "El jueves que viene hay una charla de la directora. ¿Vamos?",
          ],
          [
            1,
            "I'd love to, but I'm away on Thursday. Would you mind taking notes for me?",
            "Me encantaría, pero el jueves estoy fuera. ¿Te importaría tomar notas para mí?",
          ],
        ],
        questions: [
          {
            en: "What did Ajax expect before he saw the documentary?",
            options: ["That it would be dull", "That it would be exciting", "That it would be sad"],
            why: "«I expected to be bored stiff»: aburrirse muchísimo.",
          },
          {
            en: "What would Wendy have liked?",
            options: ["More scenes with whales", "More interviews", "A longer film"],
            why: "«I'd have preferred to see more of the whales».",
          },
          {
            en: "What do they both agree on?",
            options: ["It was beautifully filmed", "It was too slow", "The interviews were excellent"],
            why: "Ella dice que la fotografía era «stunning» y él responde «Absolutely».",
          },
          {
            en: "What does Ajax ask Wendy to do?",
            options: ["Write things down at the talk", "Buy him a ticket", "Speak to the director"],
            why: "«Would you mind taking notes for me?».",
          },
        ],
      },
    },
  ],
  // ---------- C1 (D-068) ----------
  c1: [
    {
      grammar: [
        ["Not until the lights came on ___ how late it was.", ["did we notice", "we noticed", "we did notice"], "c1-inversion", "Tras «Not until…» al principio, la segunda parte lleva inversión."],
        ["Little ___ that the shop had closed for good.", ["did they realise", "they realised", "realised they"], "c1-inversion", "«Little did they…»: inversión con «did»."],
        ["___ you require any further assistance, please contact reception.", ["Should", "Would", "Had"], "c1-inversion", "«Should you…» es un «if» formal para el futuro."],
        ["Hardly had the match begun ___ it started to pour.", ["when", "than", "that"], "c1-huecos", "«Hardly» va con «when»; «no sooner», con «than»."],
        ["___ how much she earns, she never seems satisfied.", ["No matter", "Whatever", "However"], "c1-huecos", "«No matter how much…» es «por mucho que…»."],
        ["It's high time the council ___ something about the traffic.", ["did", "does", "will do"], "c1-huecos", "Tras «It's high time», pasado."],
        ["He is bound ___ the truth sooner or later.", ["to discover", "discovering", "for discovering"], "c1-transformar", "«Be bound to» + infinitivo: «seguro que…»."],
        ["There's no point ___ him; he never listens.", ["in reminding", "to remind", "on reminding"], "c1-transformar", "«There's no point in» + -ing."],
      ],
      vocabulary: [
        ["The festival was called ___ because of the storm warning.", ["off", "out", "away"], "c1-phrasal-verbs", "«Call off» es cancelar."],
        ["The proposal came in ___ heavy criticism from residents.", ["for", "with", "to"], "c1-colocaciones", "«Come in for criticism» es recibir críticas."],
        ["The service has become increasingly ___ since the cuts.", ["unreliable", "unreliant", "relying"], "c1-formar-palabras", "«Unreliable»: poco fiable."],
        ["I am writing to ___ about the vacancy advertised on your website.", ["enquire", "wonder", "find"], "c1-registro", "En una carta formal: «I am writing to enquire…»."],
      ],
      reading: {
        title: "The Myth of Multitasking",
        text: [
          "Many of us take pride in our ability to juggle several tasks at once: answering emails during meetings, listening to podcasts while studying, scrolling through the news as we cook. Yet a growing body of research suggests that what we call multitasking is, for the most part, an illusion. Rather than doing two things simultaneously, the brain switches rapidly between them, and each switch carries a small but measurable cost in time and accuracy.",
          "Interestingly, those who consider themselves expert multitaskers tend to perform worst in laboratory tests, possibly because their confidence prevents them from noticing their own mistakes. This is not to say that combining activities is always harmful: walking while talking, or listening to music during routine chores, seems to cause little trouble. The problem arises when both tasks demand the same kind of attention. The lesson, perhaps, is not to abandon multitasking altogether, but to be more selective about when we attempt it.",
        ],
        questions: [
          {
            en: "According to the research, what actually happens when we multitask?",
            options: ["The brain moves quickly from one task to another", "The brain does both tasks at full speed", "The brain ignores one of the tasks completely"],
            why: "«The brain switches rapidly between them».",
          },
          {
            en: "What is surprising about people who think they are good at multitasking?",
            options: ["They often do it worse than others", "They are usually younger", "They make no mistakes"],
            why: "«Tend to perform worst in laboratory tests».",
          },
          {
            en: "Which combination does the writer say causes little trouble?",
            options: ["Listening to music while doing routine chores", "Writing emails during a meeting", "Studying while listening to a podcast"],
            why: "«Listening to music during routine chores, seems to cause little trouble».",
          },
          {
            en: "What is the writer's conclusion?",
            options: ["We should choose carefully when to multitask", "We should never multitask", "Multitasking is a skill worth training"],
            why: "«To be more selective about when we attempt it».",
          },
        ],
      },
      listening: {
        slug: "prueba-c1-1",
        cast: [24, 12],
        situation: "Una periodista entrevista a Malik sobre su libro de viajes en bicicleta.",
        lines: [
          [0, "Malik, you cycled from London to Istanbul on your own. What on earth possessed you?", "Malik, fuiste en bici de Londres a Estambul tú solo. ¿Qué te dio?"],
          [1, "Honestly, I'd just been made redundant, and it seemed better than feeling sorry for myself.", "Sinceramente, me acababan de despedir, y me pareció mejor que quedarme lamentándome."],
          [0, "Was there a moment when you nearly gave up?", "¿Hubo algún momento en que casi lo dejaste?"],
          [1, "In the Alps, definitely. It rained for nine days straight, and my tent was leaking.", "En los Alpes, sin duda. Llovió nueve días seguidos y la tienda tenía goteras."],
          [0, "What kept you going?", "¿Qué te hizo seguir?"],
          [1, "Strangers, mostly. A farmer let me dry everything in his barn and wouldn't accept a penny.", "Los desconocidos, sobre todo. Un granjero me dejó secarlo todo en su granero y no quiso ni un céntimo."],
          [0, "And has the experience changed you?", "¿Y te ha cambiado la experiencia?"],
          [1, "I'm far less anxious about plans going wrong. They usually turn into the best stories.", "Me preocupa mucho menos que los planes salgan mal. Suelen acabar siendo las mejores historias."],
        ],
        questions: [
          {
            en: "Why did Malik start the journey?",
            options: ["He had lost his job", "He wanted to write a book", "A friend challenged him"],
            why: "«I'd just been made redundant»: lo habían despedido.",
          },
          {
            en: "What made the Alps so difficult?",
            options: ["Constant rain and a leaking tent", "The steep roads", "A broken bike"],
            why: "«It rained for nine days straight, and my tent was leaking».",
          },
          {
            en: "What does he say about the farmer?",
            options: ["He refused to be paid", "He gave him a lift", "He sold him a new tent"],
            why: "«Wouldn't accept a penny»: no quiso cobrarle.",
          },
          {
            en: "How has the trip changed him?",
            options: ["He worries less when things go wrong", "He plans everything more carefully", "He no longer enjoys travelling"],
            why: "«I'm far less anxious about plans going wrong».",
          },
        ],
      },
    },
    {
      grammar: [
        ["Only after the meeting ___ the mistake in the figures.", ["did she spot", "she spotted", "she did spot"], "c1-inversion", "«Only after…» al principio lleva inversión."],
        ["So complex ___ the instructions that nobody followed them.", ["were", "was", "they were"], "c1-inversion", "«So + adjetivo» al principio: inversión, y «instructions» es plural."],
        ["What surprised me most ___ how calm everyone stayed.", ["was", "were", "it was"], "c1-inversion", "Las frases con «What…» van en singular."],
        ["___ it not been for the guide, we would have got lost.", ["Had", "If", "Were"], "c1-huecos", "«Had it not been for» = «de no ser por»."],
        ["The film was a success, ___ a rather long one.", ["albeit", "although", "despite"], "c1-huecos", "«Albeit» va con un nombre o adjetivo: «aunque»."],
        ["You can stay ___ long as you keep the noise down.", ["as", "so far", "how"], "c1-huecos", "«As long as» = «siempre que»."],
        ["I wish I ___ that email before checking it.", ["hadn't sent", "didn't send", "wouldn't send"], "c1-transformar", "Lamentar el pasado: «wish» + pasado perfecto."],
        ["Prices are likely ___ again next year.", ["to rise", "rising", "rise"], "c1-transformar", "«Be likely to» + infinitivo."],
      ],
      vocabulary: [
        ["I really need to brush up ___ my German before the interview.", ["on", "in", "at"], "c1-phrasal-verbs", "«Brush up on» es repasar."],
        ["There's only a ___ chance that the parcel will arrive today.", ["slim", "thin", "narrow"], "c1-colocaciones", "«A slim chance»: una posibilidad remota."],
        ["Exercise helps to ___ the immune system.", ["strengthen", "strength", "strong"], "c1-formar-palabras", "Hace falta el verbo «strengthen»."],
        ["He ___ at the screen for hours without blinking.", ["stared", "glanced", "winked"], "c1-matices", "«Stare» es mirar fijamente mucho rato."],
      ],
      reading: {
        title: "Why We Keep Things",
        text: [
          "Almost every household has a drawer full of objects nobody uses: tangled cables, keys to forgotten locks, instruction manuals for appliances long since thrown away. Psychologists have a name for our reluctance to part with such items: the endowment effect. Put simply, we tend to value things more highly once they belong to us, sometimes demanding twice as much to sell an object as we would pay to buy it.",
          "Part of the explanation lies in loss aversion, the tendency to feel losses more keenly than equivalent gains. Throwing something away feels like a small loss, even if the object is useless. Sentiment plays a role too: a chipped mug may be worthless to anyone else, yet carry memories of a particular kitchen or person. Decluttering experts therefore advise against asking whether an item might be useful one day, since the answer is almost always yes. A better question, they suggest, is whether we would buy it again today.",
        ],
        questions: [
          {
            en: "What is the endowment effect?",
            options: ["Valuing things more because they are ours", "Buying things we don't need", "Forgetting what we own"],
            why: "«We tend to value things more highly once they belong to us».",
          },
          {
            en: "How does loss aversion explain the problem?",
            options: ["Throwing things away feels like losing something", "People fear losing money in shops", "Objects become more valuable with age"],
            why: "«Throwing something away feels like a small loss».",
          },
          {
            en: "Why does the writer mention a chipped mug?",
            options: ["To show that sentimental value matters", "To show that old objects break", "To give an example of a useful object"],
            why: "No vale nada para otros, pero guarda recuerdos.",
          },
          {
            en: "Why do experts reject the question «Might it be useful one day?»",
            options: ["The answer is nearly always yes", "Nobody can predict the future", "It makes people buy more"],
            why: "«Since the answer is almost always yes».",
          },
        ],
      },
      listening: {
        slug: "prueba-c1-2",
        cast: [9, 22],
        situation: "Amira y Watson comentan una charla sobre la semana laboral de cuatro días.",
        lines: [
          [0, "So, did the talk convince you? A four-day week for everyone?", "¿Y qué, te convenció la charla? ¿Semana de cuatro días para todos?"],
          [1, "Partly. The figures on productivity were impressive, I'll grant you that.", "En parte. Las cifras de productividad eran impresionantes, eso te lo reconozco."],
          [0, "But?", "¿Pero?"],
          [1, "Most of the companies in the trial were office-based. I can't see how it would work in a hospital.", "La mayoría de las empresas de la prueba eran de oficina. No veo cómo funcionaría en un hospital."],
          [0, "They did mention that. Staggered shifts, apparently, so nobody's left short-staffed.", "Eso lo comentaron. Turnos escalonados, al parecer, para que no falte personal."],
          [1, "Which would mean hiring more people, and someone has to pay for that.", "Lo que supondría contratar a más gente, y eso alguien tiene que pagarlo."],
          [0, "True. Still, I'd rather have that debate than pretend nothing needs to change.", "Cierto. Aun así, prefiero tener ese debate que fingir que no hay que cambiar nada."],
          [1, "On that, at least, we agree.", "En eso, al menos, estamos de acuerdo."],
        ],
        questions: [
          {
            en: "What part of the talk impressed Watson?",
            options: ["The productivity figures", "The speaker's style", "The cost of the trial"],
            why: "«The figures on productivity were impressive, I'll grant you that».",
          },
          {
            en: "What is his main doubt?",
            options: ["Whether it would suit jobs like nursing", "Whether workers would want it", "Whether the trial was long enough"],
            why: "Las empresas eran de oficina y no ve cómo funcionaría en un hospital.",
          },
          {
            en: "What problem does he see with staggered shifts?",
            options: ["They would require extra staff", "They would confuse patients", "They would be too tiring"],
            why: "«Which would mean hiring more people, and someone has to pay for that».",
          },
          {
            en: "What do they agree on at the end?",
            options: ["That the issue is worth discussing", "That the idea is unrealistic", "That hospitals should try it first"],
            why: "Ella prefiere debatirlo a no cambiar nada, y él está de acuerdo en eso.",
          },
        ],
      },
    },
  ],
};
