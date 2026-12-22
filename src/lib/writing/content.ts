import type { SceneLevel } from "@/lib/scenes/content";

/**
 * Writing (D-046): tareas para escribir, con un ejemplo resuelto. El slug se
 * guarda: no se cambia. El ejemplo no se envía al navegador hasta terminar.
 */

export type WritingTask = {
  slug: string;
  level: SceneLevel;
  kind: string;
  title: string;
  titleEs: string;
  prompt: string;
  promptEs: string;
  /** Lo que tiene que aparecer en el texto: en inglés y en español. */
  include: [en: string, es: string][];
  /** Palabras recomendadas. */
  words: [min: number, max: number];
  outline: string[];
  expressions: [en: string, es: string][];
  model: string;
  modelNotes: string[];
};

export const WRITING_TASKS: WritingTask[] = [
  // ---------- Muy sencilla ----------
  {
    slug: "writing-favourite-animal",
    level: "inicial",
    kind: "Descripción",
    title: "My Favourite Animal",
    titleEs: "Mi animal favorito",
    prompt: "Write about your favourite animal.",
    promptEs: "Escribe sobre tu animal favorito.",
    include: [
      ["What animal is it?", "Qué animal es"],
      ["What is it like?", "Cómo es: grande, pequeño, de qué color…"],
      ["What does it eat or do?", "Qué come o qué hace"],
    ],
    words: [10, 30],
    outline: ["Di qué animal es.", "Di cómo es.", "Di qué come o qué sabe hacer."],
    expressions: [
      ["My favourite animal is…", "Mi animal favorito es…"],
      ["It is big and brown.", "Es grande y marrón."],
      ["It has got long ears.", "Tiene las orejas largas."],
      ["It likes… / It can…", "Le gusta… / Sabe…"],
    ],
    model:
      "My favourite animal is the rabbit. It is small and white. It has got long ears. It eats carrots and it can jump very high!",
    modelNotes: [
      "Todas las frases empiezan por mayúscula y acaban en punto.",
      "Con «it» el verbo lleva «s»: it eats, it likes.",
      "Después de «can», el verbo va sin «s»: it can jump.",
    ],
  },
  {
    slug: "writing-my-monster",
    level: "inicial",
    kind: "Descripción",
    title: "My Monster",
    titleEs: "Mi monstruo",
    prompt: "Imagine a monster. What is it like?",
    promptEs: "Imagina un monstruo. ¿Cómo es?",
    include: [
      ["What colour is it?", "De qué color es"],
      ["How many eyes and legs has it got?", "Cuántos ojos y patas tiene"],
      ["What does it like?", "Qué le gusta"],
    ],
    words: [10, 30],
    outline: ["Di cómo es y de qué color.", "Di cuántos ojos y patas tiene.", "Di qué le gusta."],
    expressions: [
      ["My monster is…", "Mi monstruo es…"],
      ["It has got three eyes.", "Tiene tres ojos."],
      ["It likes pizza.", "Le gusta la pizza."],
      ["It is funny.", "Es gracioso."],
    ],
    model:
      "My monster is big and green. It has got three eyes and six legs. It likes pizza and music. It is not bad. It is funny!",
    modelNotes: [
      "Los colores van sin «s», aunque haya muchos: green eyes.",
      "Con más de uno se añade «s»: three eyes, six legs.",
      "«And» une dos cosas: pizza and music.",
    ],
  },

  {
    slug: "writing-best-friend",
    level: "inicial",
    kind: "Descripción",
    title: "My Best Friend",
    titleEs: "Mi mejor amigo o amiga",
    prompt: "Write about your best friend.",
    promptEs: "Escribe sobre tu mejor amigo o amiga.",
    include: [
      ["What is their name?", "Cómo se llama"],
      ["What do they look like?", "Cómo es: el pelo, los ojos…"],
      ["What do you do together?", "Qué hacéis juntos"],
    ],
    words: [10, 30],
    outline: ["Di cómo se llama y cuántos años tiene.", "Di cómo es.", "Di qué os gusta hacer juntos."],
    expressions: [
      ["My best friend is…", "Mi mejor amigo o amiga es…"],
      ["He's / She's got short hair.", "Tiene el pelo corto."],
      ["We play together.", "Jugamos juntos."],
      ["He / She is very funny.", "Es muy gracioso, muy graciosa."],
    ],
    model:
      "My best friend is Leo. He is nine. He has got short black hair and brown eyes. We play football together at break. He is very funny!",
    modelNotes: [
      "«He» es él y «she», ella. Con ellos se dice «has got», no «have got».",
      "«Together» es juntos: we play together.",
      "Los nombres de personas empiezan siempre por mayúscula.",
    ],
  },
  {
    slug: "writing-birthday-card",
    level: "inicial",
    kind: "Tarjeta",
    title: "A Birthday Card",
    titleEs: "Una tarjeta de cumpleaños",
    prompt: "Write a birthday card for someone in your family.",
    promptEs: "Escribe una tarjeta de cumpleaños para alguien de tu familia.",
    include: [
      ["Who is it for?", "Para quién es"],
      ["Say happy birthday.", "Felicítale"],
      ["Say something nice.", "Dile algo bonito"],
    ],
    words: [10, 30],
    outline: ["Empieza con «Dear» y su nombre.", "Felicítale.", "Dile algo bonito y firma con tu nombre."],
    expressions: [
      ["Dear Grandma,", "Querida abuela:"],
      ["Happy birthday!", "¡Feliz cumpleaños!"],
      ["You are the best.", "Eres el mejor, la mejor."],
      ["Love, …", "Con cariño, …"],
    ],
    model:
      "Dear Grandma, Happy birthday! You are seventy today. I love your cakes and your stories. You are the best grandma in the world. Love, Sara",
    modelNotes: [
      "Las tarjetas empiezan con «Dear» y el nombre, y acaban con «Love» y tu firma.",
      "Para la edad se usa «are» o «is»: you are seventy, no «you have seventy».",
      "«The best… in the world» es «el mejor… del mundo».",
    ],
  },
  {
    slug: "writing-my-toy",
    level: "inicial",
    kind: "Descripción",
    title: "My Favourite Toy",
    titleEs: "Mi juguete favorito",
    prompt: "What is your favourite toy? Describe it.",
    promptEs: "¿Cuál es tu juguete favorito? Descríbelo.",
    include: [
      ["What is it?", "Qué es"],
      ["What colour is it?", "De qué color es"],
      ["Who do you play with?", "Con quién juegas"],
    ],
    words: [10, 30],
    outline: ["Di qué juguete es.", "Di cómo es y de qué color.", "Di con quién juegas."],
    expressions: [
      ["My favourite toy is…", "Mi juguete favorito es…"],
      ["It is…", "Es…"],
      ["It has got…", "Tiene…"],
      ["I play with…", "Juego con…"],
    ],
    model:
      "My favourite toy is my robot. It is grey and blue. It has got big red eyes. I play with my brother. We love it!",
    modelNotes: [
      "Los colores van detrás de «is»: It is grey.",
      "Si el color va con una cosa, va delante: red eyes.",
      "«We love it!» es una forma alegre de terminar.",
    ],
  },

  // ---------- A1–A2 ----------
  {
    slug: "writing-invitation",
    level: "a1_a2",
    kind: "Mensaje",
    title: "An Invitation",
    titleEs: "Una invitación",
    prompt: "You are planning something fun for Saturday. Write a message to invite a friend.",
    promptEs: "Estás preparando algo divertido para el sábado. Escribe un mensaje para invitar a un amigo o una amiga.",
    include: [
      ["Say what you are going to do.", "Qué vais a hacer"],
      ["Say where and when to meet.", "Dónde y a qué hora quedáis"],
      ["Ask your friend to bring something.", "Qué tiene que traer"],
    ],
    words: [30, 60],
    outline: [
      "Saluda y pregunta si está libre.",
      "Cuenta el plan, el sitio y la hora.",
      "Pide lo que tiene que traer y despídete.",
    ],
    expressions: [
      ["Are you free on Saturday?", "¿Estás libre el sábado?"],
      ["I'm going to…", "Voy a…"],
      ["Let's meet at…", "Quedamos a las… / en…"],
      ["Can you bring…?", "¿Puedes traer…?"],
      ["I hope you can come!", "¡Espero que puedas venir!"],
    ],
    model:
      "Hi Tom!\n\nAre you free on Saturday? I'm going to have a picnic in the park with some friends. Let's meet at one o'clock near the lake. Can you bring some fruit or juice? After lunch, we can play football.\n\nI hope you can come!\n\nLucy",
    modelNotes: [
      "Para un plan ya decidido se usa «I'm going to…».",
      "Días con «on» (on Saturday) y horas con «at» (at one o'clock).",
      "Empieza saludando y acaba despidiéndose, como un mensaje de verdad.",
    ],
  },
  {
    slug: "writing-great-day",
    level: "a1_a2",
    kind: "Relato",
    title: "A Great Day Out",
    titleEs: "Un gran día fuera de casa",
    prompt: "Write about a day out that you enjoyed. It can be real or invented.",
    promptEs: "Escribe sobre un día fuera de casa que te gustó. Puede ser real o inventado.",
    include: [
      ["Where did you go?", "Adónde fuiste"],
      ["What did you do?", "Qué hiciste"],
      ["How did you feel?", "Cómo te sentiste"],
    ],
    words: [30, 60],
    outline: [
      "Di cuándo y adónde fuiste.",
      "Cuenta dos o tres cosas que hiciste, en orden.",
      "Acaba diciendo cómo te sentiste.",
    ],
    expressions: [
      ["Last month I went to…", "El mes pasado fui a…"],
      ["It was sunny.", "Hacía sol."],
      ["In the afternoon, …", "Por la tarde, …"],
      ["I was tired but happy.", "Estaba cansado o cansada, pero contento o contenta."],
    ],
    model:
      "Last month I went to the beach with my family. It was sunny, but the water was cold! We played volleyball and had lunch near the sea. In the afternoon, I found a small crab and took a photo of it. I was tired at the end of the day, but I was very happy.",
    modelNotes: [
      "Todo va en pasado. Unos verbos llevan «-ed» (played) y otros cambian (went, had, found, took).",
      "«In the afternoon» ayuda a seguir el orden.",
      "«But» une dos ideas que contrastan.",
    ],
  },

  {
    slug: "writing-postcard",
    level: "a1_a2",
    kind: "Postal",
    title: "A Postcard",
    titleEs: "Una postal",
    prompt: "You are on holiday. Write a postcard to a friend.",
    promptEs: "Estás de vacaciones. Escribe una postal a un amigo o una amiga.",
    include: [
      ["Where are you and who are you with?", "Dónde estás y con quién"],
      ["What have you done so far?", "Qué has hecho hasta ahora"],
      ["What are you going to do next?", "Qué vas a hacer después"],
    ],
    words: [30, 60],
    outline: [
      "Saluda y di dónde estás.",
      "Cuenta dos cosas que ya has hecho.",
      "Di qué vas a hacer y despídete.",
    ],
    expressions: [
      ["Greetings from…!", "¡Saludos desde…!"],
      ["We've already visited…", "Ya hemos visitado…"],
      ["Yesterday we…", "Ayer…"],
      ["Tomorrow we're going to…", "Mañana vamos a…"],
      ["See you soon!", "¡Hasta pronto!"],
    ],
    model:
      "Dear Marta,\n\nGreetings from Lisbon! I'm here with my parents and my little brother. We've already visited the castle and we've eaten lots of delicious cakes. Yesterday we took an old yellow tram up the hill. Tomorrow we're going to go to the beach.\n\nSee you soon!\n\nLove,\nPablo",
    modelNotes: [
      "Para lo que ya has hecho sin decir cuándo: «we've already visited».",
      "Con «yesterday» se usa el pasado simple: «we took».",
      "Los planes van con «going to»: «we're going to go».",
    ],
  },
  {
    slug: "writing-dream-job",
    level: "a1_a2",
    kind: "Texto",
    title: "My Dream Job",
    titleEs: "El trabajo de mis sueños",
    prompt: "What would you like to be in the future? Write about your dream job.",
    promptEs: "¿Qué te gustaría ser en el futuro? Escribe sobre el trabajo de tus sueños.",
    include: [
      ["What job would you like to do?", "Qué trabajo te gustaría"],
      ["What does a person in this job do?", "Qué hace alguien en ese trabajo"],
      ["Why would you like it?", "Por qué te gustaría"],
    ],
    words: [30, 60],
    outline: [
      "Di qué te gustaría ser.",
      "Explica qué hace una persona en ese trabajo.",
      "Cuenta por qué te gustaría y qué se te da bien.",
    ],
    expressions: [
      ["When I grow up, I'd like to be…", "De mayor me gustaría ser…"],
      ["A … is a person who…", "Un o una … es una persona que…"],
      ["I'm good at…", "Se me da bien…"],
      ["I think it's the perfect job for me.", "Creo que es el trabajo perfecto para mí."],
    ],
    model:
      "When I grow up, I'd like to be a vet. A vet is a doctor who looks after animals. Vets help sick dogs, cats and horses, and some of them work on farms. I love animals and I'm good at science, so I think it's the perfect job for me. One day I'd like to have my own clinic.",
    modelNotes: [
      "«I'd like to be» lleva «to» antes del verbo.",
      "«Who» une dos ideas cuando se habla de personas.",
      "La profesión lleva «a» o «an»: a vet, an engineer.",
    ],
  },

  // ---------- B1 ----------
  {
    slug: "writing-email-to-sam",
    level: "b1",
    kind: "Correo",
    title: "An Email to Sam",
    titleEs: "Un correo para Sam",
    prompt:
      "Your English friend Sam writes: “My family is moving to Spain in September! What can I do to make friends? And what will I like most?” Write an email to answer.",
    promptEs:
      "Sam, de Inglaterra, te escribe: «¡Mi familia se muda a España en septiembre! ¿Qué puedo hacer para tener amigos? ¿Y qué me gustará más?». Contéstale con un correo.",
    include: [
      ["React to Sam's news.", "Tu reacción a la noticia"],
      ["Give advice about making friends.", "Un consejo para hacer amigos"],
      ["Say what Sam will like about Spain, and why.", "Qué le gustará de España y por qué"],
      ["Ask Sam a question.", "Una pregunta para Sam"],
    ],
    words: [80, 120],
    outline: [
      "Saluda y reacciona a la noticia.",
      "Un párrafo con tus consejos y sus razones.",
      "Otro sobre lo que le gustará.",
      "Haz una pregunta y despídete.",
    ],
    expressions: [
      ["What fantastic news!", "¡Qué noticia tan buena!"],
      ["If I were you, I'd…", "Yo que tú, …"],
      ["You should…", "Deberías…"],
      ["I'm sure you'll love…", "Seguro que te encantará…"],
      ["Write soon,", "Escríbeme pronto: (para despedirse)"],
    ],
    model:
      "Hi Sam,\n\nWhat fantastic news! I'm really happy that you're coming to live in Spain.\n\nIf I were you, I'd join a sports team or a music group as soon as you arrive, because it's the easiest way to meet people. You should also practise a little Spanish before you come. Don't worry about making mistakes: everybody will help you.\n\nI'm sure you'll love the food and the weather. In summer, people stay out until very late, so the streets are always full of life!\n\nWhich city are you going to live in?\n\nWrite soon,\n\nAlex",
    modelNotes: [
      "Contesta a todo lo que pregunta Sam. En un examen cuenta tanto como la gramática.",
      "Da consejos de dos formas: «If I were you, I'd…» y «You should…».",
      "Explica los porqués con «because» y «so».",
      "El tono es cercano, con contracciones (I'm, you'll), porque escribe a un amigo.",
    ],
  },
  {
    slug: "writing-message-in-a-bottle",
    level: "b1",
    kind: "Historia",
    title: "The Message in the Bottle",
    titleEs: "El mensaje de la botella",
    prompt: "Write a story. It must begin with this sentence: “When I opened the bottle, I couldn't believe my eyes.”",
    promptEs: "Escribe una historia que empiece con esta frase: «Cuando abrí la botella, no me lo podía creer».",
    include: [
      ["Begin with the sentence.", "La frase del principio, en inglés"],
      ["Explain where you found the bottle.", "Dónde encontraste la botella"],
      ["Say what was inside.", "Qué había dentro"],
      ["Give the story an ending.", "Un final"],
    ],
    words: [80, 120],
    outline: [
      "Copia la frase inicial y di qué había dentro.",
      "Vuelve atrás: dónde estabas y cómo la encontraste.",
      "Cuenta qué hiciste después.",
      "Cierra con un final.",
    ],
    expressions: [
      ["I had found it while I was…", "La había encontrado mientras…"],
      ["so I decided to…", "así que decidí…"],
      ["Three weeks later, …", "Tres semanas después, …"],
      ["In the end, …", "Al final, …"],
    ],
    model:
      "When I opened the bottle, I couldn't believe my eyes. There was a letter inside, and it was almost fifty years old!\n\nI had found it while I was walking on the beach with my dog. A boy called Peter had written it when he was on holiday with his parents. He wanted to know who would find it. There was an address at the bottom, so I decided to write to him.\n\nThree weeks later, I received an answer. Peter was now a grandfather, and he still remembered that summer. He was so excited that he invited my family to visit him.",
    modelNotes: [
      "Combina tres pasados: «I opened» (lo que pasa), «I was walking» (lo que estaba pasando) y «I had found» (lo que pasó antes).",
      "«Three weeks later» hace avanzar la historia.",
      "«So excited that…» une la emoción con su consecuencia.",
    ],
  },

  {
    slug: "writing-article-free-time",
    level: "b1",
    kind: "Artículo",
    title: "My Perfect Free Time",
    titleEs: "Mi tiempo libre ideal",
    prompt: "You see this notice in an English-language magazine: «Articles wanted! What do you do in your free time, and why is it important to you?» Write your article.",
    promptEs: "Ves este anuncio en una revista en inglés: «¡Buscamos artículos! ¿Qué haces en tu tiempo libre y por qué es importante para ti?». Escribe tu artículo.",
    include: [
      ["What do you do in your free time?", "Qué haces en tu tiempo libre"],
      ["Who do you do it with?", "Con quién lo haces"],
      ["Why is it important to you?", "Por qué es importante para ti"],
    ],
    words: [80, 120],
    outline: [
      "Empieza con un título y una pregunta para el lector.",
      "Cuenta qué haces, con quién y desde cuándo.",
      "Explica por qué te importa y acaba con una frase para animar al lector.",
    ],
    expressions: [
      ["Have you ever wondered…?", "¿Te has preguntado alguna vez…?"],
      ["I've been… for… years.", "Llevo… años…"],
      ["What I love most is…", "Lo que más me gusta es…"],
      ["It helps me to…", "Me ayuda a…"],
      ["Why don't you give it a try?", "¿Por qué no lo pruebas?"],
    ],
    model:
      "Music Saves My Week\n\nHave you ever had a really stressful week? I have, and that's why I love my free time. I've been playing the drums in a band with three friends for two years. We practise every Friday in my cousin's garage, and sometimes we play at local festivals.\n\nWhat I love most is the moment when we all play together perfectly. It helps me to forget about exams and homework. I've also made great friends.\n\nIf you're looking for a new hobby, why don't you learn an instrument? It isn't as hard as you think!",
    modelNotes: [
      "Un artículo lleva título y le habla directamente al lector: «Have you ever…?».",
      "«I've been playing… for two years» dice desde cuándo, y sigue ahora.",
      "Acaba con un consejo al lector: «Why don't you…?».",
    ],
  },
  {
    slug: "writing-story-wrong-train",
    level: "b1",
    kind: "Relato",
    title: "The Wrong Train",
    titleEs: "El tren equivocado",
    prompt: "Write a story that begins with this sentence: «As soon as the train started moving, I realised I was on the wrong one.»",
    promptEs: "Escribe un relato que empiece con esta frase: «En cuanto el tren se puso en marcha, me di cuenta de que me había equivocado de tren».",
    include: [
      ["Where were you going?", "Adónde ibas"],
      ["What did you do next?", "Qué hiciste después"],
      ["How did the story end?", "Cómo acabó la historia"],
    ],
    words: [80, 120],
    outline: [
      "Copia la primera frase y cuenta adónde ibas.",
      "Cuenta qué pasó después y qué hiciste, en orden.",
      "Acaba con un final y cómo te sentiste.",
    ],
    expressions: [
      ["As soon as…", "En cuanto…"],
      ["I was supposed to…", "Se suponía que tenía que…"],
      ["Luckily, …", "Por suerte, …"],
      ["In the end, …", "Al final, …"],
      ["I'll never forget…", "Nunca olvidaré…"],
    ],
    model:
      "As soon as the train started moving, I realised I was on the wrong one. I was supposed to be going to my grandmother's birthday lunch in Segovia, but this train was going to Valladolid!\n\nI panicked and looked for someone to help me. Luckily, the ticket inspector was very kind. She told me to get off at the next station and take a train back.\n\nIn the end, I arrived an hour late, just in time for the cake. My grandmother laughed and said it was the best excuse she had ever heard. I'll never forget that day.",
    modelNotes: [
      "Los relatos van en pasado; «was supposed to» explica el plan que salió mal.",
      "«Luckily» y «In the end» ordenan la historia.",
      "«She told me to get off» es estilo indirecto, para contar lo que te dijeron.",
    ],
  },

  {
    slug: "writing-review-restaurant",
    level: "b1",
    kind: "Reseña",
    title: "A Place to Eat",
    titleEs: "Un sitio para comer",
    prompt: "Write a review of a restaurant, café or food stall you have been to for a website for young people.",
    promptEs: "Escribe una reseña de un restaurante, una cafetería o un puesto de comida en el que hayas estado, para una web para jóvenes.",
    include: [
      ["Where is it and what kind of food does it serve?", "Dónde está y qué tipo de comida sirve"],
      ["What did you eat and what was it like?", "Qué comiste y qué tal estaba"],
      ["Would you recommend it? Why?", "Si lo recomiendas y por qué"],
    ],
    words: [80, 120],
    outline: [
      "Presenta el sitio: dónde está y qué sirve.",
      "Cuenta qué comiste y qué te pareció, con algo bueno y algo malo.",
      "Termina con tu recomendación.",
    ],
    expressions: [
      ["It's located…", "Está en…"],
      ["I ordered…", "Pedí…"],
      ["It was delicious, although…", "Estaba buenísimo, aunque…"],
      ["The best thing about it is…", "Lo mejor es…"],
      ["I'd definitely recommend it to…", "Se lo recomendaría sin duda a…"],
    ],
    model:
      "Burger Bus\n\nBurger Bus is an old red bus that has been turned into a small restaurant. It's located near the beach, and it serves burgers, chips and milkshakes.\n\nI went there with my friends last Saturday. I ordered a veggie burger with sweet potato chips. It was delicious, although we had to wait almost half an hour because it was very busy.\n\nThe best thing about it is the atmosphere: you eat upstairs on the bus with a view of the sea. It isn't the cheapest place in town, but it's worth it.\n\nI'd definitely recommend it to anyone who wants to try something different.",
    modelNotes: [
      "Una reseña lleva título y cuenta tu experiencia en pasado: I went, I ordered.",
      "«Although» y «but» equilibran lo bueno y lo malo.",
      "Acaba con una recomendación clara para el lector.",
    ],
  },

  // ---------- B2 ----------
  {
    slug: "writing-sunday-shops",
    level: "b2",
    kind: "Redacción",
    title: "Should Shops Close on Sundays?",
    titleEs: "¿Deberían cerrar las tiendas los domingos?",
    prompt: "Write an essay: “All shops should close on Sundays.” Do you agree?",
    promptEs: "Escribe una redacción de opinión: «Todas las tiendas deberían cerrar los domingos». ¿Estás de acuerdo?",
    include: [
      ["Write about shop workers.", "Las personas que trabajan en tiendas"],
      ["Write about customers.", "Los clientes"],
      ["Add an idea of your own.", "Otra idea tuya"],
      ["Give your opinion, with reasons.", "Tu opinión, con razones"],
    ],
    words: [140, 190],
    outline: [
      "Introducción: presenta el tema con tus palabras.",
      "Un párrafo a favor y otro en contra.",
      "Un párrafo con tu propia idea.",
      "Conclusión: tu opinión, sin ideas nuevas.",
    ],
    expressions: [
      ["On the one hand, … On the other hand, …", "Por un lado, … Por otro, …"],
      ["Moreover, …", "Además, …"],
      ["whereas", "mientras que"],
      ["A further point to consider is…", "Otro punto a tener en cuenta es…"],
      ["In conclusion, although…, I believe that…", "En conclusión, aunque…, creo que…"],
    ],
    model:
      "In many countries, shops are open seven days a week, while in others they close on Sundays. Is a weekly day of rest still a good idea?\n\nOn the one hand, closing on Sundays would clearly benefit shop workers. Weekends are when most families and friends can meet, and people who always work on those days often miss out on important moments.\n\nOn the other hand, many customers are too busy to go shopping during the week. For them, Sunday may be the only convenient day. Moreover, some jobs, especially those done by students, depend on weekend opening hours.\n\nA further point to consider is the effect on small businesses. Large chains can easily afford to open every day, whereas a family-run shop cannot. If everyone closed on Sundays, the competition would be fairer.\n\nIn conclusion, although Sunday opening is convenient, I believe that most shops should close. We would soon get used to planning our shopping, and we would all gain a day for something more valuable.",
    modelNotes: [
      "Cada párrafo desarrolla una sola idea y la explica con una razón o un ejemplo.",
      "El tono es formal: sin contracciones y con conectores como «moreover» y «whereas».",
      "«Would» sirve para hablar de lo que pasaría si la idea se aplicara.",
      "La conclusión da la opinión sin sacar temas nuevos.",
    ],
  },
  {
    slug: "writing-review",
    level: "b2",
    kind: "Reseña",
    title: "Worth Your Time",
    titleEs: "Merece la pena",
    prompt: "Write a review of a film, book, series or game for an English-language website. Would you recommend it?",
    promptEs:
      "Escribe una reseña de una película, un libro, una serie o un juego para una web en inglés. ¿Lo recomendarías?",
    include: [
      ["Say what it is about, without giving away the ending.", "De qué trata, sin contar el final"],
      ["Describe what works well.", "Lo que funciona bien"],
      ["Mention something that could be better.", "Algo que se podría mejorar"],
      ["Say who you would recommend it to.", "A quién se lo recomendarías"],
    ],
    words: [140, 190],
    outline: [
      "Una primera frase que enganche, con el título.",
      "De qué trata, en dos o tres frases.",
      "Lo mejor y lo que falla.",
      "A quién se lo recomiendas.",
    ],
    expressions: [
      ["What I liked most was…", "Lo que más me gustó fue…"],
      ["It is set in…", "Está ambientado en…"],
      ["It is not perfect, however.", "Sin embargo, no es perfecto."],
      ["Despite these flaws, …", "A pesar de estos fallos, …"],
      ["I would highly recommend it to…", "Se lo recomendaría sin dudar a…"],
    ],
    model:
      "If you are looking for a game that does not make your heart race, “The Clockmaker's Island” could be exactly what you need.\n\nYou play as Nora, a young engineer who arrives on a mysterious island where time has stopped. To bring it back to life, you have to repair dozens of old machines, each of which hides part of the islanders' story.\n\nWhat I liked most was the atmosphere. The hand-drawn landscapes are stunning, and the music changes gently depending on the time of day. The puzzles are also cleverly designed: they make you think without ever becoming frustrating.\n\nIt is not perfect, however. The final part feels rather rushed, as if the designers had run out of time.\n\nDespite this small flaw, I would highly recommend it to anyone who enjoys a good mystery, particularly players who prefer exploring to fighting. It takes about ten hours to finish, and you will probably wish it lasted longer.",
    modelNotes: [
      "El juego es inventado, pero la reseña sigue el orden habitual: qué es, lo mejor, lo que falla y a quién se recomienda.",
      "Usa adjetivos precisos (stunning, rushed) en vez de repetir «good» y «bad».",
      "«Each of which» une dos frases en una.",
      "«As if the designers had run out of time» compara con algo que no es real.",
    ],
  },
  {
    slug: "writing-complaint-email",
    level: "b2",
    kind: "Correo formal",
    title: "A Disappointing Course",
    titleEs: "Un curso decepcionante",
    prompt: "You paid for a two-week summer course, but it was very different from the advertisement. Write an email to the director of the school to complain.",
    promptEs: "Pagaste un curso de verano de dos semanas, pero fue muy distinto de lo que decía el anuncio. Escribe un correo a la directora de la escuela para quejarte.",
    include: [
      ["Explain why you are writing.", "Por qué escribes"],
      ["Say what the advert promised and what actually happened.", "Qué prometía el anuncio y qué pasó en realidad"],
      ["Explain how this affected you.", "Cómo te afectó"],
      ["Say what you would like the school to do.", "Qué quieres que haga la escuela"],
    ],
    words: [140, 190],
    outline: [
      "Saludo formal y el motivo del correo en una frase.",
      "Un párrafo por cada problema, comparando el anuncio con la realidad.",
      "Qué pides: un reembolso, una disculpa o un cambio.",
      "Despedida formal.",
    ],
    expressions: [
      ["I am writing to complain about…", "Le escribo para quejarme de…"],
      ["According to the advertisement, …", "Según el anuncio, …"],
      ["However, …", "Sin embargo, …"],
      ["To make matters worse, …", "Para colmo, …"],
      ["I would be grateful if you could…", "Le agradecería que…"],
    ],
    model:
      "Dear Ms Collins,\n\nI am writing to complain about the summer English course I attended at your school from 1st to 14th July.\n\nAccording to the advertisement, classes would have a maximum of eight students. However, there were fifteen people in my group, which meant that we hardly had any chance to speak. The advert also promised daily excursions, but we only went on two trips in two weeks.\n\nTo make matters worse, the accommodation was nothing like the photos on your website. My room was tiny and the Wi-Fi did not work, so I could not do the online homework.\n\nI was really looking forward to this course, and I feel that I did not get what I paid for. I would be grateful if you could refund part of the fee, or at least offer me a discount on a future course.\n\nI look forward to hearing from you.\n\nYours sincerely,\nPeter Wood",
    modelNotes: [
      "Si sabes el nombre, se empieza con «Dear Ms…» y se acaba con «Yours sincerely».",
      "Sin contracciones: «did not», «could not». Es un correo formal.",
      "Cada problema compara lo prometido («According to the advertisement») con la realidad («However»).",
      "Acaba con una petición clara y educada: «I would be grateful if you could…».",
    ],
  },
  {
    slug: "writing-report-young-people",
    level: "b2",
    kind: "Informe",
    title: "Things to Do for Young People",
    titleEs: "Qué pueden hacer los jóvenes",
    prompt: "Your town council wants to know what young people think about leisure facilities in your town. Write a report describing the current situation and suggesting improvements.",
    promptEs: "El ayuntamiento quiere saber qué opinan los jóvenes de las instalaciones de ocio del pueblo. Escribe un informe que describa la situación actual y proponga mejoras.",
    include: [
      ["Describe what is available now.", "Lo que hay ahora"],
      ["Explain what is missing or does not work well.", "Lo que falta o no funciona"],
      ["Make at least two suggestions.", "Al menos dos propuestas"],
    ],
    words: [140, 190],
    outline: [
      "Un título y un apartado de introducción con el objetivo del informe.",
      "Apartados con subtítulos: lo que hay, lo que falta, propuestas.",
      "Una conclusión breve con la propuesta más importante.",
    ],
    expressions: [
      ["The aim of this report is to…", "El objetivo de este informe es…"],
      ["Most of the people I spoke to…", "La mayoría de las personas con las que hablé…"],
      ["A common complaint is that…", "Una queja habitual es que…"],
      ["It would be a good idea to…", "Sería buena idea…"],
      ["I would strongly recommend…", "Recomendaría sin dudar…"],
    ],
    model:
      "Leisure Facilities for Young People\n\nIntroduction\nThe aim of this report is to describe the leisure facilities in our town and to suggest how they could be improved. It is based on a survey of thirty students at my school.\n\nCurrent situation\nMost of the people I spoke to are happy with the sports centre, which is modern and cheap. However, it closes at eight, and there is nowhere else to go in the evenings.\n\nWhat is missing\nA common complaint is that there is no place where teenagers can simply meet. The library is too quiet, and cafés are expensive. Several students also mentioned that the skate park has been closed for repairs for over a year.\n\nSuggestions\nIt would be a good idea to open a youth centre with games, music and free Wi-Fi. Reopening the skate park would also be popular.\n\nConclusion\nI would strongly recommend creating a youth centre, as it would give young people a safe place to spend their free time.",
    modelNotes: [
      "Un informe lleva título y apartados con subtítulos, para leerlo de un vistazo.",
      "Se basa en datos: «a survey of thirty students», «Most of the people I spoke to».",
      "Las propuestas van con «It would be a good idea to…» y «I would strongly recommend…».",
      "El tono es neutro y sin contracciones.",
    ],
  },
  {
    slug: "writing-phones-at-school",
    level: "b2",
    kind: "Redacción",
    title: "Phones at School",
    titleEs: "Móviles en el instituto",
    prompt: "Write an essay: “Mobile phones should be banned in schools.” Do you agree?",
    promptEs: "Escribe una redacción de opinión: «Habría que prohibir los móviles en los institutos». ¿Estás de acuerdo?",
    include: [
      ["Write about learning.", "El aprendizaje"],
      ["Write about safety and communication.", "La seguridad y estar comunicado"],
      ["Add an idea of your own.", "Otra idea tuya"],
    ],
    words: [140, 190],
    outline: [
      "Introducción: presenta el debate.",
      "Un párrafo con argumentos a favor de prohibirlos.",
      "Un párrafo con argumentos en contra.",
      "Conclusión con tu opinión, sin ideas nuevas.",
    ],
    expressions: [
      ["It is often argued that…", "Se suele decir que…"],
      ["There is no doubt that…", "No cabe duda de que…"],
      ["Nevertheless, …", "Sin embargo, …"],
      ["Not only… but also…", "No solo… sino también…"],
      ["All things considered, …", "Teniéndolo todo en cuenta, …"],
    ],
    model:
      "Almost every teenager owns a smartphone, and many schools are now deciding whether to ban them. Should they?\n\nIt is often argued that phones are a constant distraction. There is no doubt that a single notification can break a student's concentration, and some pupils spend break time staring at screens instead of talking to each other. Not only does this affect learning, but it may also harm friendships.\n\nNevertheless, phones can be useful tools. Students can look up information, record their homework or use language apps. Moreover, many parents feel safer knowing that their children can contact them on the way home.\n\nA further point is that young people need to learn how to use technology responsibly. A total ban would simply avoid the problem instead of teaching them self-control.\n\nAll things considered, I believe that phones should not be banned completely. Instead, schools should set clear rules, such as keeping them switched off during lessons, so that students enjoy the benefits without the distractions.",
    modelNotes: [
      "La redacción presenta los dos lados antes de dar la opinión.",
      "«Not only does this affect…» usa la inversión para dar énfasis.",
      "Conectores formales: Nevertheless, Moreover, All things considered.",
      "La conclusión propone una solución intermedia, sin ideas nuevas.",
    ],
  },
  {
    slug: "writing-c1-essay-tourism",
    level: "c1",
    kind: "Ensayo",
    title: "Tourism: Blessing or Curse?",
    titleEs: "Turismo: ¿bendición o maldición?",
    prompt: "Your class has attended a panel discussion on mass tourism. Write an essay discussing two of the effects below, explaining which is more significant and giving reasons.",
    promptEs: "Tu clase ha asistido a una mesa redonda sobre el turismo masivo. Escribe un ensayo sobre dos de estos efectos, explicando cuál es más importante y por qué.",
    include: [
      ["Discuss the effect on the local economy.", "El efecto en la economía local"],
      ["Discuss the effect on housing or the environment.", "El efecto en la vivienda o el medio ambiente"],
      ["Say which effect is more significant, and why.", "Cuál es más importante y por qué"],
    ],
    words: [220, 260],
    outline: [
      "Introducción: presenta el tema y anuncia los dos efectos.",
      "Un párrafo para cada efecto, con ejemplos.",
      "Un párrafo que compare los dos y diga cuál pesa más.",
      "Conclusión: tu postura, con una propuesta.",
    ],
    expressions: [
      ["It is widely acknowledged that…", "Se reconoce ampliamente que…"],
      ["While it is true that…, …", "Si bien es cierto que…, …"],
      ["This is not to say that…", "Esto no quiere decir que…"],
      ["Far more significant, however, is…", "Mucho más importante, sin embargo, es…"],
      ["On balance, …", "En conjunto, …"],
    ],
    model:
      "Few industries divide opinion as sharply as tourism. For some, it is a lifeline; for others, a slow invasion. This essay considers its impact on local economies and on housing, and argues that the latter deserves more attention.\n\nIt is widely acknowledged that tourism creates jobs and keeps small businesses afloat. Restaurants, guides and hotels depend on visitors, and in many coastal towns there would be little work without them. This is not to say that the benefits are evenly spread: profits often go to large international chains rather than to residents. Moreover, the money spent by visitors often funds the restoration of monuments that might otherwise fall into disrepair.\n\nFar more significant, however, is the effect on housing. When flats are converted into holiday rentals, prices rise and long-term residents are forced out. Neighbourhoods that once had schools and bakeries end up with souvenir shops and suitcases rattling along the pavement at midnight. Rents in some historic centres have doubled in less than a decade, leaving young people little choice but to move to the outskirts.\n\nWhile it is true that the economic gains are real, they cannot compensate for a city that no longer has room for the people who make it worth visiting.\n\nOn balance, I believe tourism should be managed rather than restricted. Limiting holiday rentals and investing visitor taxes in local housing would allow cities to welcome tourists without losing their soul.",
    modelNotes: [
      "La introducción anuncia la postura desde el principio.",
      "«This is not to say that…» matiza una idea sin contradecirla.",
      "«Far more significant, however, is…» invierte el orden para dar énfasis.",
      "El vocabulario es preciso: lifeline, afloat, forced out, rattling.",
      "La conclusión propone soluciones concretas.",
    ],
  },
  {
    slug: "writing-c1-proposal-library",
    level: "c1",
    kind: "Propuesta",
    title: "A Proposal for the Library",
    titleEs: "Una propuesta para la biblioteca",
    prompt: "Your town council has some money to improve the local library and has asked young people for proposals. Write a proposal describing the current situation, suggesting improvements and explaining how they would benefit the community.",
    promptEs: "Tu ayuntamiento tiene dinero para mejorar la biblioteca y ha pedido propuestas a los jóvenes. Escribe una propuesta que describa la situación actual, sugiera mejoras y explique cómo beneficiarían al barrio.",
    include: [
      ["Describe the current situation.", "La situación actual"],
      ["Suggest two or three improvements.", "Dos o tres mejoras"],
      ["Explain the benefits for the community.", "Las ventajas para el barrio"],
    ],
    words: [220, 260],
    outline: [
      "Un título y una introducción con el objetivo de la propuesta.",
      "Un apartado con la situación actual.",
      "Un apartado con las mejoras, cada una con su subtítulo.",
      "Una recomendación final, con las ventajas.",
    ],
    expressions: [
      ["The aim of this proposal is to…", "El objetivo de esta propuesta es…"],
      ["At present, …", "En la actualidad, …"],
      ["It would be advisable to…", "Sería recomendable…"],
      ["This would enable…", "Esto permitiría…"],
      ["I strongly recommend that…", "Recomiendo encarecidamente que…"],
    ],
    model:
      "Proposal: Bringing the Library Back to Life\n\nIntroduction\nThe aim of this proposal is to suggest how the council's funding could turn the library into a place that people of all ages actually want to visit.\n\nCurrent situation\nAt present, the library is used mainly by retired people in the mornings. Teenagers rarely go, as the opening hours clash with school and there is nowhere to work in groups. The computers are outdated and frequently out of order. Furthermore, the reading room is often cold in winter, which discourages visitors from staying for long.\n\nSuggested improvements\nLonger opening hours: It would be advisable to stay open until nine on weekdays, so that students could study after school.\nA group study room: Converting the unused storage area into a bookable room would enable students to work on projects together without disturbing other users.\nA makerspace: A small space with a 3D printer, sewing machines and repair tools could host workshops run by volunteers.\n\nBenefits for the community\nThese changes would attract younger users while still serving older visitors. Workshops would bring generations together, and longer hours would give students without a quiet space at home a place to study. In the long term, a busier library would also strengthen the case for keeping it open when budgets are tight.\n\nRecommendation\nI strongly recommend that the council prioritises the opening hours and the study room, as they are inexpensive and would have an immediate impact.",
    modelNotes: [
      "Una propuesta lleva título y apartados con subtítulos.",
      "El tono es formal y persuasivo, sin contracciones.",
      "Cada mejora explica para qué sirve: «would enable…».",
      "«I strongly recommend that the council prioritises…» cierra con una recomendación clara.",
    ],
  },
];

export const FREE_WRITING = "writing-libre";

const FREE_WORDS: Record<SceneLevel, WritingTask["words"]> = {
  inicial: [10, 40],
  a1_a2: [30, 80],
  b1: [60, 150],
  b2: [100, 250],
  c1: [180, 320],
};

/** Texto libre (D-048): el alumno elige de qué escribe. Sin puntos obligatorios ni ejemplo. */
export function freeWriting(level: SceneLevel): WritingTask {
  return {
    slug: FREE_WRITING,
    level,
    kind: "Texto libre",
    title: "Texto libre",
    titleEs: "Escribe sobre lo que quieras",
    prompt: "Write about anything you like.",
    promptEs: "Escribe sobre lo que quieras: algo real o inventado.",
    include: [],
    words: FREE_WORDS[level],
    outline: [
      "Lo mejor que te ha pasado esta semana.",
      "Un sitio al que volverías mañana mismo.",
      "Algo que se te da bien y cómo lo aprendiste.",
      "Un personaje inventado y un lío en el que se mete.",
      "Una cosa que cambiarías del mundo, y por qué.",
    ],
    expressions: [
      ["I want to write about…", "Quiero escribir sobre…"],
      ["First, … Then, …", "Primero, … Después, …"],
      ["I like it because…", "Me gusta porque…"],
      ["For me, the best part is…", "Para mí, lo mejor es…"],
    ],
    model: "",
    modelNotes: [],
  };
}

/** Una tarea por su slug. El texto libre se adapta al nivel de quien escribe. */
export function findWritingTask(slug: string, level: SceneLevel = "b1") {
  if (slug === FREE_WRITING) return freeWriting(level);
  return WRITING_TASKS.find((task) => task.slug === slug) ?? null;
}

export type WritingModel = Pick<WritingTask, "model" | "modelNotes">;

/** Para las tareas que piden contar algo concreto. */
export const POINTS_CHECK = "He contado todo lo que pedía la tarea.";

/** Para repasar antes de enviar. Sirve también a quien no tiene la corrección de Lemon. */
export const CHECKLIST: Record<SceneLevel, string[]> = {
  inicial: ["Cada frase empieza por mayúscula y acaba en punto.", "Cada frase tiene su verbo: is, has got, likes…"],
  a1_a2: [
    "Los verbos están en su tiempo: si hablo de ayer, en pasado.",
    "Con he, she o it, el verbo en presente lleva «s».",
    "«I» va siempre en mayúscula, y los días de la semana también.",
  ],
  b1: [
    "Está dividido en párrafos.",
    "He unido las ideas con palabras como because, so, but o when.",
    "Los tiempos de los verbos no saltan sin motivo del pasado al presente.",
    "He releído las palabras que siempre me hacen dudar.",
  ],
  b2: [
    "Doy razones o ejemplos, no solo opiniones.",
    "Cada párrafo desarrolla una sola idea.",
    "El tono es el mismo de principio a fin, formal o cercano.",
    "He usado conectores variados, sin repetir siempre «but» y «and».",
    "He cambiado algún «good», «bad» o «very» por una palabra más precisa.",
  ],
  c1: [
    "El registro encaja con la tarea: formal en un ensayo o una propuesta, sin contracciones.",
    "Cada párrafo tiene una idea principal clara y está bien enlazado con el anterior.",
    "Matizo mis opiniones: «to some extent», «while it is true that…».",
    "He usado alguna estructura de énfasis o inversión, sin abusar.",
    "He buscado la palabra exacta en vez de repetir las mismas.",
  ],
};
