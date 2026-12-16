import type { Scene } from "./content";

/** Escenas de situaciones prácticas: viajes y trabajo. Diálogos originales, como el resto. */
export const PRACTICAL_SCENES: Scene[] = [
  {
    slug: "checking-in",
    level: "a1_a2",
    genre: "Viajes",
    title: "Checking in",
    titleEs: "Facturar el equipaje",
    place: "En el mostrador del aeropuerto",
    cast: [22, 33],
    lines: [
      [0, "Good morning. Can I see your passport, please?", "Buenos días. ¿Me enseña su pasaporte, por favor?"],
      [1, "Of course. Here it is.", "Claro. Aquí está."],
      [0, "Are you checking in any bags?", "¿Va a facturar alguna maleta?"],
      [1, "No, just hand luggage. And my cape.", "No, solo equipaje de mano. Y mi capa."],
      [0, "Here's your boarding pass. Boarding starts at ten.", "Aquí tiene su tarjeta de embarque. El embarque empieza a las diez."],
      [1, "Thank you. Which gate is it?", "Gracias. ¿Qué puerta es?"],
    ],
    expressions: [
      {
        text: "Can I see your passport",
        meaning: "¿Me enseña su pasaporte?",
        use: "La pregunta habitual en aeropuertos y hoteles. Para responder al enseñarlo: «Here it is».",
        examples: [
          ["Can I see your passport and your ticket?", "¿Me enseña su pasaporte y su billete?"],
          ["Can I see the menu, please?", "¿Puedo ver la carta, por favor?"],
        ],
      },
      {
        text: "checking in any bags",
        meaning: "facturar alguna maleta",
        use: "«Check in» es facturar el equipaje. También es registrarse al llegar a un vuelo o a un hotel.",
        examples: [
          ["I'm checking in two bags.", "Voy a facturar dos maletas."],
          ["We can check in online.", "Podemos hacer la facturación por internet."],
        ],
      },
      {
        text: "hand luggage",
        meaning: "equipaje de mano",
        use: "Lo que llevas contigo en el avión. «Luggage» no tiene plural: no se dice «luggages».",
        examples: [
          ["Is this bag hand luggage?", "¿Esta bolsa es equipaje de mano?"],
          ["I only have hand luggage.", "Solo llevo equipaje de mano."],
        ],
      },
      {
        text: "boarding pass",
        meaning: "tarjeta de embarque",
        use: "El papel o la pantalla del móvil que enseñas para subir al avión.",
        examples: [
          ["Your boarding pass, please.", "Su tarjeta de embarque, por favor."],
          ["My boarding pass is on my phone.", "Llevo la tarjeta de embarque en el móvil."],
        ],
      },
    ],
  },
  {
    slug: "at-the-hotel",
    level: "a1_a2",
    genre: "Viajes",
    title: "A very hairy guest",
    titleEs: "Un huésped muy peludo",
    place: "En la recepción de un hotel",
    cast: [40, 25],
    lines: [
      [0, "Hello. I have a reservation for two nights.", "Hola. Tengo una reserva para dos noches."],
      [1, "Welcome! Could you fill in this form, please?", "¡Bienvenido! ¿Podría rellenar este formulario, por favor?"],
      [0, "Sure. Is breakfast included?", "Claro. ¿Está incluido el desayuno?"],
      [1, "Yes, from seven to ten.", "Sí, de siete a diez."],
      [0, "Great. What time is check-out?", "Genial. ¿A qué hora hay que dejar la habitación?"],
      [1, "At eleven. And we have extra towels for you!", "A las once. ¡Y tenemos toallas de sobra para usted!"],
    ],
    expressions: [
      {
        text: "I have a reservation",
        meaning: "Tengo una reserva",
        use: "Al llegar a un hotel o a un restaurante. Detrás puedes decir «for two nights» o «for four people».",
        examples: [
          ["I have a reservation for tonight.", "Tengo una reserva para esta noche."],
          ["Do you have a reservation?", "¿Tiene reserva?"],
        ],
      },
      {
        text: "fill in this form",
        meaning: "rellenar este formulario",
        use: "«Fill in» es completar los huecos de un papel o de una página web.",
        examples: [
          ["Please fill in your name.", "Por favor, escriba su nombre."],
          ["I filled in the form online.", "Rellené el formulario por internet."],
        ],
      },
      {
        text: "Is breakfast included?",
        meaning: "¿Está incluido el desayuno?",
        use: "Para saber si algo entra en el precio. Cambia «breakfast» por lo que necesites.",
        examples: [
          ["Is the wifi included?", "¿Está incluido el wifi?"],
          ["Breakfast is not included.", "El desayuno no está incluido."],
        ],
      },
      {
        text: "What time is check-out?",
        meaning: "¿A qué hora hay que dejar la habitación?",
        use: "«Check-out» es la salida del hotel; «check-in», la llegada.",
        examples: [
          ["Check-out is at twelve.", "Hay que dejar la habitación a las doce."],
          ["What time is dinner?", "¿A qué hora es la cena?"],
        ],
      },
    ],
  },
  {
    slug: "on-the-phone",
    level: "a1_a2",
    genre: "Teléfono",
    title: "Can I take a message?",
    titleEs: "¿Quiere dejar un mensaje?",
    place: "Por teléfono, con una agencia de viajes",
    cast: [4, 38],
    lines: [
      [0, "Hello, Star Travel. How can I help you?", "Hola, Star Travel. ¿En qué puedo ayudarle?"],
      [1, "Hello. Can I speak to Ruby, please?", "Hola. ¿Puedo hablar con Ruby, por favor?"],
      [0, "Who's calling, please?", "¿De parte de quién?"],
      [1, "This is Luke.", "Soy Luke."],
      [0, "I'm afraid she's busy. Can I take a message?", "Lo siento, está ocupada. ¿Quiere dejar un mensaje?"],
      [1, "Yes, please. Can you ask her to call me back?", "Sí, por favor. ¿Puede pedirle que me devuelva la llamada?"],
    ],
    expressions: [
      {
        text: "Can I speak to",
        meaning: "¿Puedo hablar con…?",
        use: "Para preguntar por alguien al teléfono. Más formal: «Could I speak to…?».",
        examples: [
          ["Can I speak to the manager, please?", "¿Puedo hablar con la persona encargada, por favor?"],
          ["Could I speak to Mr Lee?", "¿Podría hablar con el señor Lee?"],
        ],
      },
      {
        text: "Who's calling, please?",
        meaning: "¿De parte de quién?",
        use: "Para saber quién llama. Se contesta «This is Luke», no «I am Luke».",
        examples: [
          ["Who's calling, please? This is Anna.", "¿De parte de quién? Soy Anna."],
          ["Hello, this is Emma Brown.", "Hola, soy Emma Brown."],
        ],
      },
      {
        text: "Can I take a message?",
        meaning: "¿Quiere dejar un mensaje?",
        use: "La dice quien contesta. Quien llama dice «Can I leave a message?».",
        examples: [
          ["She's out. Can I take a message?", "Ha salido. ¿Quiere dejar un mensaje?"],
          ["Can I leave a message for Ruby?", "¿Puedo dejar un mensaje para Ruby?"],
        ],
      },
      {
        text: "call me back",
        meaning: "devolverme la llamada",
        use: "«Call back» es llamar a quien te ha llamado antes. La persona va en medio.",
        examples: [
          ["Please call me back later.", "Llámame más tarde, por favor."],
          ["I'll call you back in ten minutes.", "Te llamo en diez minutos."],
        ],
      },
    ],
  },
  {
    slug: "a-busy-monday",
    level: "b1",
    genre: "Trabajo",
    title: "A busy Monday",
    titleEs: "Un lunes de mucho trabajo",
    place: "En la oficina",
    cast: [6, 16],
    lines: [
      [0, "Kenji, have you got a minute?", "Kenji, ¿tienes un momento?"],
      [1, "Not really. I'm up to my ears in work.", "La verdad es que no. Estoy hasta arriba de trabajo."],
      [0, "Is it the sales report?", "¿Es el informe de ventas?"],
      [1, "Yes, and the deadline is five o'clock. Today!", "Sí, y el plazo acaba a las cinco. ¡De hoy!"],
      [0, "Calm down. I can give you a hand.", "Tranquilo. Puedo echarte una mano."],
      [1, "Thank you! I owe you a coffee. A big one.", "¡Gracias! Te debo un café. Uno grande."],
    ],
    expressions: [
      {
        text: "have you got a minute?",
        meaning: "¿tienes un momento?",
        use: "Para pedir un poco de atención sin molestar. No es un minuto exacto.",
        examples: [
          ["Have you got a minute? I need your advice.", "¿Tienes un momento? Necesito tu consejo."],
          ["Sorry, I haven't got a minute.", "Lo siento, no tengo ni un momento."],
        ],
      },
      {
        text: "up to my ears in work",
        meaning: "hasta arriba de trabajo",
        use: "Informal. Cambia según la persona: «up to your ears», «up to her ears».",
        examples: [
          ["She's up to her ears in work this week.", "Esta semana está hasta arriba de trabajo."],
          ["We're up to our ears in emails.", "Estamos hasta arriba de correos."],
        ],
      },
      {
        text: "deadline",
        meaning: "plazo / fecha límite",
        use: "El último momento para entregar algo. Cumplirlo es «meet the deadline».",
        examples: [
          ["The deadline is Friday.", "El plazo acaba el viernes."],
          ["We met the deadline.", "Cumplimos el plazo."],
        ],
      },
      {
        text: "give you a hand",
        meaning: "echarte una mano",
        use: "Para ofrecer o pedir ayuda. Se añade «with» delante de la tarea.",
        examples: [
          ["Can you give me a hand with these boxes?", "¿Me echas una mano con estas cajas?"],
          ["He gave us a hand with the report.", "Nos echó una mano con el informe."],
        ],
      },
    ],
  },
  {
    slug: "the-perfect-cv",
    level: "b1",
    genre: "Trabajo",
    title: "The perfect CV",
    titleEs: "El currículum perfecto",
    place: "En un taller de robots",
    cast: [42, 41],
    lines: [
      [0, "Let's check your CV. Any work experience?", "Vamos a revisar tu currículum. ¿Tienes experiencia laboral?"],
      [1, "Yes. I was in charge of a spaceship kitchen.", "Sí. Estuve a cargo de la cocina de una nave espacial."],
      [0, "Impressive! And your main strengths?", "¡Impresionante! ¿Y tus puntos fuertes?"],
      [1, "I'm fast, tidy and I never eat the food.", "Soy rápido, ordenado y nunca me como la comida."],
      [0, "Good. Keep it short and to the point.", "Bien. Que sea breve y vaya al grano."],
      [1, "Like me, then. Short!", "Entonces, como yo. ¡Pequeño!"],
    ],
    expressions: [
      {
        text: "work experience",
        meaning: "experiencia laboral",
        use: "Uno de los apartados del currículum. Aquí «experience» no lleva plural ni «a».",
        examples: [
          ["I have two years of work experience.", "Tengo dos años de experiencia laboral."],
          ["No work experience is needed.", "No hace falta experiencia laboral."],
        ],
      },
      {
        text: "in charge of",
        meaning: "a cargo de / responsable de",
        use: "Para contar de qué te ocupabas. Detrás va un nombre o un verbo en -ing.",
        examples: [
          ["She's in charge of the kitchen.", "Está a cargo de la cocina."],
          ["I was in charge of training new staff.", "Me encargaba de formar al personal nuevo."],
        ],
      },
      {
        text: "strengths",
        meaning: "puntos fuertes",
        use: "Lo que se te da bien. Lo contrario es «weaknesses».",
        examples: [
          ["One of my strengths is patience.", "Uno de mis puntos fuertes es la paciencia."],
          ["Write about your strengths and weaknesses.", "Escribe sobre tus puntos fuertes y débiles."],
        ],
      },
      {
        text: "to the point",
        meaning: "directo, al grano",
        use: "Para algo claro y sin rodeos. «Get to the point» es «ir al grano».",
        examples: [
          ["Her emails are short and to the point.", "Sus correos son breves y van al grano."],
          ["Please get to the point.", "Ve al grano, por favor."],
        ],
      },
    ],
  },
  {
    slug: "tell-me-about-yourself",
    level: "b1",
    genre: "Trabajo",
    title: "Tell me about yourself",
    titleEs: "Hábleme de usted",
    place: "En una entrevista de trabajo en el espacio",
    cast: [39, 37],
    lines: [
      [0, "Thanks for coming. Tell me about yourself.", "Gracias por venir. Hábleme de usted."],
      [1, "I'm organised, and I'm good at leading a team.", "Soy organizado y se me da bien dirigir un equipo."],
      [0, "Why did you leave your last job?", "¿Por qué dejó su último trabajo?"],
      [1, "I'm looking for a new challenge. With fewer explosions.", "Busco un nuevo reto. Con menos explosiones."],
      [0, "I see. When could you start?", "Entiendo. ¿Cuándo podría empezar?"],
      [1, "Straight away. I can even bring my own helmet.", "De inmediato. Hasta puedo traer mi propio casco."],
    ],
    expressions: [
      {
        text: "Tell me about yourself",
        meaning: "Hábleme de usted",
        use: "Suele ser la primera pregunta de una entrevista. Responde en un minuto: qué haces, qué sabes hacer y qué buscas.",
        examples: [
          ["So, tell me about yourself.", "Bueno, hábleme de usted."],
          ["Tell me about your last job.", "Hábleme de su último trabajo."],
        ],
      },
      {
        text: "good at",
        meaning: "se me da bien",
        use: "Siempre con «at», no con «in». Detrás va un nombre o un verbo en -ing.",
        examples: [
          ["I'm good at solving problems.", "Se me da bien resolver problemas."],
          ["She's very good at languages.", "Se le dan muy bien los idiomas."],
        ],
      },
      {
        text: "I'm looking for a new challenge",
        meaning: "Busco un nuevo reto",
        use: "Una forma positiva de explicar por qué quieres cambiar de trabajo.",
        examples: [
          ["After five years, I'm looking for a new challenge.", "Después de cinco años, busco un nuevo reto."],
          ["I'm looking for a part-time job.", "Busco un trabajo a media jornada."],
        ],
      },
      {
        text: "Straight away",
        meaning: "De inmediato",
        use: "Muy habitual en el Reino Unido. En Estados Unidos se dice más «right away».",
        examples: [
          ["I can start straight away.", "Puedo empezar de inmediato."],
          ["She answered straight away.", "Contestó enseguida."],
        ],
      },
    ],
  },
  {
    slug: "the-big-presentation",
    level: "b2",
    genre: "Trabajo",
    title: "The big presentation",
    titleEs: "La gran presentación",
    place: "En una sala de reuniones del bosque",
    cast: [23, 29],
    lines: [
      [0, "Good evening. Today I'd like to talk about sleeping well at night.", "Buenas tardes. Hoy me gustaría hablar de dormir bien por la noche."],
      [1, "Excuse me. I'm an owl.", "Perdone. Yo soy un búho."],
      [0, "I'll be happy to take questions at the end.", "Responderé encantado a las preguntas al final."],
      [1, "Sorry. Please, carry on.", "Perdón. Siga, por favor."],
      [0, "As you can see from this chart, most animals are asleep by eleven.", "Como pueden ver en este gráfico, la mayoría de los animales duerme ya a las once."],
      [1, "To sum up: I was not invited to the survey.", "En resumen: a mí no me invitaron a la encuesta."],
    ],
    expressions: [
      {
        text: "I'd like to talk about",
        meaning: "me gustaría hablar de",
        use: "Para presentar el tema. Es más educado que «I want to talk about».",
        examples: [
          ["Today I'd like to talk about our results.", "Hoy me gustaría hablar de nuestros resultados."],
          ["First, I'd like to talk about the budget.", "Primero, me gustaría hablar del presupuesto."],
        ],
      },
      {
        text: "take questions",
        meaning: "responder a preguntas",
        use: "En una presentación, aceptar preguntas del público. Se «toman», no se «hacen».",
        examples: [
          ["I'll take questions at the end.", "Responderé a las preguntas al final."],
          ["The speaker didn't take any questions.", "La ponente no admitió preguntas."],
        ],
      },
      {
        text: "As you can see from this chart",
        meaning: "Como pueden ver en este gráfico",
        use: "Para comentar un dato en pantalla. Fíjate en «from»; también vale «in this chart».",
        examples: [
          ["As you can see from this chart, sales are rising.", "Como pueden ver en este gráfico, las ventas suben."],
          ["As you can see from the map, it's very close.", "Como pueden ver en el mapa, está muy cerca."],
        ],
      },
      {
        text: "To sum up",
        meaning: "En resumen",
        use: "Para anunciar la conclusión, al hablar o en una redacción.",
        examples: [
          ["To sum up, we need more time.", "En resumen, necesitamos más tiempo."],
          ["Let me sum up the main points.", "Déjenme resumir los puntos principales."],
        ],
      },
    ],
  },
  {
    slug: "before-you-press-send",
    level: "b2",
    genre: "Correo electrónico",
    title: "Before you press send",
    titleEs: "Antes de pulsar «enviar»",
    place: "En la biblioteca, delante del ordenador",
    cast: [12, 24],
    lines: [
      [0, "How does this sound? I am writing to enquire about the course.", "¿Qué tal suena esto? «Le escribo para pedir información sobre el curso»."],
      [1, "Perfect. Polite and clear.", "Perfecto. Educado y claro."],
      [0, "Then: Please find attached my application form.", "Después: «Adjunto mi solicitud»."],
      [1, "Great. And did you actually attach it?", "Genial. ¿Y la has adjuntado de verdad?"],
      [0, "Oops! Done. I look forward to hearing from you. Lots of love, Malik.", "¡Uy! Ya está. «Quedo a la espera de su respuesta. Con mucho cariño, Malik»."],
      [1, "Lots of love? Try Kind regards!", "¿Con mucho cariño? ¡Prueba con «Un cordial saludo»!"],
    ],
    expressions: [
      {
        text: "I am writing to enquire about",
        meaning: "Le escribo para pedir información sobre",
        use: "Para empezar un correo formal diciendo el motivo. Sin contracciones: «I am», no «I'm».",
        examples: [
          ["I am writing to enquire about the job.", "Le escribo para pedir información sobre el puesto."],
          ["I am writing to apply for the position.", "Le escribo para solicitar el puesto."],
        ],
      },
      {
        text: "Please find attached",
        meaning: "Adjunto / le adjunto",
        use: "Para avisar de un archivo adjunto en un correo formal. En uno informal: «I've attached…».",
        examples: [
          ["Please find attached my CV.", "Le adjunto mi currículum."],
          ["I've attached the photos.", "Te he adjuntado las fotos."],
        ],
      },
      {
        text: "I look forward to hearing from you",
        meaning: "Quedo a la espera de su respuesta",
        use: "Para cerrar un correo formal. Después de «look forward to» el verbo va en -ing.",
        examples: [
          ["I look forward to hearing from you soon.", "Espero tener noticias suyas pronto."],
          ["We look forward to meeting you.", "Tenemos muchas ganas de conocerle."],
        ],
      },
      {
        text: "Kind regards",
        meaning: "Un cordial saludo",
        use: "Despedida educada que sirve casi siempre en el trabajo. «Lots of love» es solo para familia y amigos.",
        examples: [
          ["Kind regards, Alice Reed", "Un cordial saludo, Alice Reed"],
          ["Best wishes, Malik", "Saludos, Malik"],
        ],
      },
    ],
  },
];
