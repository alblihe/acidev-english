import "server-only";

import type { Ficha } from "./ficha";

/**
 * Las fichas de los temas de «Retos por nivel»: las palabras y la gramática que
 * salen en sus retos, para leerlas antes o consultarlas durante la ronda (D-056).
 * Contenido fijo, preparado y revisado por una IA, como los retos (D-055).
 * Cada palabra: [inglés, español, ejemplo, ejemplo en español].
 */
export const FICHAS: Record<string, Ficha> = {
  // -------------------------------------------------------------------------
  // Primaria
  // -------------------------------------------------------------------------
  "pri-presentarse": {
    intro: "Para decir quién eres cuando conoces a alguien: tu nombre, tu edad y de dónde eres.",
    words: [
      ["name", "nombre", "My name is Carla.", "Me llamo Carla."],
      ["years old", "años (de edad)", "I'm ten years old.", "Tengo diez años."],
      ["from", "de (origen)", "We're from Mexico.", "Somos de México."],
      ["Spanish", "español, española", "My teacher is Spanish.", "Mi profe es española."],
      ["friend", "amigo, amiga", "Lucía is my best friend.", "Lucía es mi mejor amiga."],
      ["spell", "deletrear", "Can you spell «cat»? C-A-T.", "¿Sabes deletrear «cat»? C-A-T."],
      ["Nice to meet you", "Encantado de conocerte", "Hi, I'm Max. Nice to meet you.", "Hola, soy Max. Encantado de conocerte."],
      ["Good morning", "Buenos días", "Good morning, teacher!", "¡Buenos días, profe!"],
    ],
    points: [
      {
        title: "La edad va con «to be»",
        text: "En inglés no se «tienen» años: se «son». Por eso se usa am, is o are, nunca have.",
        examples: [
          ["I am nine.", "Tengo nueve años."],
          ["She is eleven.", "Ella tiene once años."],
        ],
      },
      {
        title: "His y her",
        text: "«Su» cambia según de quién sea: his si es de un chico y her si es de una chica.",
        examples: [
          ["His dog is black.", "Su perro (el de él) es negro."],
          ["Her name is Marta.", "Ella se llama Marta."],
        ],
      },
    ],
    tip: "El país y la nacionalidad son palabras distintas y las dos llevan mayúscula: Spain, Spanish; France, French.",
  },
  "pri-familia": {
    intro: "Las personas de tu familia y cómo decir de quién es algo.",
    words: [
      ["mother / mum", "madre / mamá", "My mum is a doctor.", "Mi madre es médica."],
      ["father / dad", "padre / papá", "My dad likes cooking.", "A mi padre le gusta cocinar."],
      ["brother", "hermano", "I've got a little brother.", "Tengo un hermano pequeño."],
      ["sister", "hermana", "My sister is twelve.", "Mi hermana tiene doce años."],
      ["parents", "padres (madre y padre)", "My parents work in a hospital.", "Mis padres trabajan en un hospital."],
      ["grandfather / grandmother", "abuelo / abuela", "My grandmother lives in Lugo.", "Mi abuela vive en Lugo."],
      ["aunt", "tía", "My aunt lives in London.", "Mi tía vive en Londres."],
      ["uncle", "tío", "My uncle has got a dog.", "Mi tío tiene un perro."],
      ["cousin", "primo, prima", "I play with my cousin on Sundays.", "Juego con mi primo los domingos."],
    ],
    points: [
      {
        title: "Have got: tener",
        text: "Para decir lo que tienes: I have got (I've got). Con he, she o it: has got.",
        examples: [
          ["I've got two brothers.", "Tengo dos hermanos."],
          ["Have you got any sisters?", "¿Tienes hermanas?"],
        ],
      },
      {
        title: "De quién es: 's",
        text: "Se pone 's detrás de la persona, y luego la cosa. Es al revés que en español.",
        examples: [
          ["Pablo's dog", "El perro de Pablo"],
          ["my sister's room", "La habitación de mi hermana"],
        ],
      },
    ],
    tip: "«Parents» son tu madre y tu padre, no tus parientes. Los parientes son «relatives».",
  },
  "pri-casa": {
    intro: "Las habitaciones de la casa, las cosas que hay y dónde están.",
    words: [
      ["kitchen", "cocina", "Mum is cooking in the kitchen.", "Mamá está cocinando en la cocina."],
      ["bedroom", "dormitorio", "My bedroom is blue.", "Mi dormitorio es azul."],
      ["bathroom", "cuarto de baño", "The bathroom is upstairs.", "El baño está arriba."],
      ["living room", "salón", "We watch TV in the living room.", "Vemos la tele en el salón."],
      ["garden", "jardín", "There's a garden behind the house.", "Hay un jardín detrás de la casa."],
      ["sofa", "sofá", "The dog is sleeping on the sofa.", "El perro está durmiendo en el sofá."],
      ["fridge", "nevera", "There's some cheese in the fridge.", "Hay queso en la nevera."],
      ["window", "ventana", "Close the window, please.", "Cierra la ventana, por favor."],
      ["door", "puerta", "The door is open.", "La puerta está abierta."],
    ],
    points: [
      {
        title: "There is y there are: hay",
        text: "There is con una cosa y there are con varias. En la pregunta se dan la vuelta: Is there…? Are there…?",
        examples: [
          ["There are three chairs.", "Hay tres sillas."],
          ["Is there a lamp? Yes, there is.", "¿Hay una lámpara? Sí, hay."],
        ],
      },
      {
        title: "Dónde está",
        text: "in (dentro de), on (encima de), under (debajo de), next to (al lado de), behind (detrás de).",
        examples: [
          ["My shoes are under the chair.", "Mis zapatos están debajo de la silla."],
          ["The book is on the table.", "El libro está en la mesa."],
        ],
      },
    ],
  },
  "pri-rutinas": {
    intro: "Lo que haces cada día, desde que te levantas hasta que te acuestas.",
    words: [
      ["get up", "levantarse", "We get up early on Mondays.", "Los lunes nos levantamos pronto."],
      ["have breakfast", "desayunar", "I have breakfast with my dad.", "Desayuno con mi padre."],
      ["brush my teeth", "lavarme los dientes", "I brush my teeth before bed.", "Me lavo los dientes antes de dormir."],
      ["go to school", "ir al colegio", "We go to school together.", "Vamos juntos al colegio."],
      ["have lunch", "comer", "We have lunch at two.", "Comemos a las dos."],
      ["do my homework", "hacer los deberes", "I do my homework in the kitchen.", "Hago los deberes en la cocina."],
      ["go to bed", "irse a la cama", "I go to bed at nine.", "Me voy a la cama a las nueve."],
      ["always / never", "siempre / nunca", "I always eat fruit. I never eat fish.", "Siempre como fruta. Nunca como pescado."],
      ["usually", "normalmente", "I usually walk to school.", "Normalmente voy andando al colegio."],
    ],
    points: [
      {
        title: "Con he, she o it, el verbo lleva -s",
        text: "En presente, al hablar de otra persona, el verbo termina en -s o -es.",
        examples: [
          ["I go. She goes.", "Yo voy. Ella va."],
          ["He gets up at seven.", "Él se levanta a las siete."],
        ],
      },
      {
        title: "Preguntar y negar con do",
        text: "Para preguntar se pone Do delante (Does con he, she o it). Para negar, don't o doesn't.",
        examples: [
          ["Do you play tennis?", "¿Juegas al tenis?"],
          ["She doesn't like rice.", "A ella no le gusta el arroz."],
        ],
      },
    ],
    tip: "Always, usually y never van delante del verbo: I always get up early.",
  },
  "pri-la-hora": {
    intro: "Decir la hora, los días de la semana y los meses.",
    words: [
      ["o'clock", "en punto", "It's nine o'clock.", "Son las nueve en punto."],
      ["half past", "y media", "It's half past six.", "Son las seis y media."],
      ["quarter past", "y cuarto", "It's quarter past eleven.", "Son las once y cuarto."],
      ["quarter to", "menos cuarto", "It's quarter to six.", "Son las seis menos cuarto."],
      ["Monday, Tuesday, Wednesday", "lunes, martes, miércoles", "I go swimming on Monday.", "Voy a nadar el lunes."],
      ["Thursday, Friday", "jueves, viernes", "Friday is my favourite day.", "El viernes es mi día favorito."],
      ["Saturday, Sunday", "sábado, domingo", "I play football on Saturday.", "Juego al fútbol el sábado."],
      ["July", "julio", "We go to the beach in July.", "En julio vamos a la playa."],
      ["What time is it?", "¿Qué hora es?", "Excuse me, what time is it?", "Perdona, ¿qué hora es?"],
    ],
    points: [
      {
        title: "at, on, in",
        text: "at con la hora, on con los días y in con los meses y las estaciones.",
        examples: [
          ["The party starts at five.", "La fiesta empieza a las cinco."],
          ["on Sunday, in winter", "el domingo, en invierno"],
        ],
      },
      {
        title: "Past y to",
        text: "Hasta la media se dice past (y); después, to (menos). Primero los minutos y luego la hora.",
        examples: [
          ["It's ten past two.", "Son las dos y diez."],
          ["It's twenty to nine.", "Son las nueve menos veinte."],
        ],
      },
    ],
    tip: "Los días y los meses llevan mayúscula en inglés: Monday, July.",
  },
  "pri-lugares": {
    intro: "Los sitios de la ciudad y cómo explicar dónde están o cómo llegar.",
    words: [
      ["bakery", "panadería", "The bakery opens at eight.", "La panadería abre a las ocho."],
      ["library", "biblioteca", "I read books at the library.", "Leo libros en la biblioteca."],
      ["station", "estación", "The train leaves the station at ten.", "El tren sale de la estación a las diez."],
      ["museum", "museo", "We visit a museum with our class.", "Visitamos un museo con la clase."],
      ["bank", "banco (de dinero)", "My mum works at a bank.", "Mi madre trabaja en un banco."],
      ["zoo", "zoo", "There are lions at the zoo.", "En el zoo hay leones."],
      ["corner", "esquina", "The café is on the corner.", "La cafetería está en la esquina."],
      ["traffic light", "semáforo", "Stop at the traffic light.", "Para en el semáforo."],
      ["turn left / turn right", "gira a la izquierda / a la derecha", "Turn right and go straight on.", "Gira a la derecha y sigue recto."],
    ],
    points: [
      {
        title: "Dónde está un sitio",
        text: "next to (al lado de), between (entre), behind (detrás de), in front of (delante de), opposite (enfrente de).",
        examples: [
          ["The park is between the school and the church.", "El parque está entre el colegio y la iglesia."],
          ["The bus stop is opposite the park.", "La parada está enfrente del parque."],
        ],
      },
      {
        title: "Cómo vas",
        text: "by con el transporte (by bus, by car), pero on foot si vas andando.",
        examples: [
          ["My friends walk. They go on foot.", "Mis amigos van andando."],
          ["We go by train.", "Vamos en tren."],
        ],
      },
    ],
    tip: "«Library» es biblioteca, no librería. La librería es «bookshop».",
  },
  "pri-descripciones": {
    intro: "Cómo son las personas y los animales, y qué ropa llevan.",
    words: [
      ["tall / short", "alto / bajo", "My grandad is short.", "Mi abuelo es bajo."],
      ["thin", "delgado", "The cat is very thin.", "El gato está muy delgado."],
      ["long / short hair", "pelo largo / corto", "My cousin has got short hair.", "Mi primo tiene el pelo corto."],
      ["curly hair", "pelo rizado", "Our teacher has got curly red hair.", "Nuestra profe tiene el pelo rizado y pelirrojo."],
      ["glasses", "gafas", "I read with my glasses.", "Leo con mis gafas."],
      ["kind", "amable", "Our neighbour is kind and funny.", "Nuestra vecina es amable y divertida."],
      ["big / small", "grande / pequeño", "A mouse is very small.", "Un ratón es muy pequeño."],
      ["T-shirt", "camiseta", "Your T-shirt is cool!", "¡Qué chula tu camiseta!"],
      ["shoes", "zapatos", "Put on your shoes.", "Ponte los zapatos."],
      ["tail", "cola (de animal)", "My cat has got a white tail.", "Mi gato tiene la cola blanca."],
    ],
    points: [
      {
        title: "El adjetivo va delante",
        text: "En inglés se dice primero cómo es y después la cosa. Y el adjetivo no cambia en plural.",
        examples: [
          ["a red dress", "un vestido rojo"],
          ["old books", "libros viejos"],
        ],
      },
      {
        title: "What does she look like?",
        text: "Pregunta cómo es alguien por fuera. Se responde con is (es) y has got (tiene).",
        examples: [
          ["He's short. He's got blue eyes.", "Es bajo. Tiene los ojos azules."],
          ["She's wearing a jacket.", "Lleva una chaqueta."],
        ],
      },
    ],
    tip: "«Hair» va siempre en singular: her hair is long, no «hairs».",
  },
  "pri-tiempo-libre": {
    intro: "Lo que te gusta hacer en tu tiempo libre y lo que sabes hacer.",
    words: [
      ["read comics", "leer cómics", "My brother reads comics in bed.", "Mi hermano lee cómics en la cama."],
      ["play the guitar", "tocar la guitarra", "My uncle plays the guitar.", "Mi tío toca la guitarra."],
      ["swim", "nadar", "Fish swim in the river.", "Los peces nadan en el río."],
      ["ride a bike", "montar en bici", "I ride my bike in the park.", "Monto en bici en el parque."],
      ["sport", "deporte", "Tennis is a fun sport.", "El tenis es un deporte divertido."],
      ["cinema", "cine", "The cinema is near my house.", "El cine está cerca de mi casa."],
      ["watch a film", "ver una película", "We watch a film every Friday.", "Vemos una película todos los viernes."],
      ["favourite", "favorito", "Blue is my favourite colour.", "El azul es mi color favorito."],
    ],
    points: [
      {
        title: "Like + -ing",
        text: "Después de like, love o hate, el verbo suele llevar -ing.",
        examples: [
          ["I like drawing.", "Me gusta dibujar."],
          ["She loves dancing.", "A ella le encanta bailar."],
        ],
      },
      {
        title: "Can: saber o poder",
        text: "Can va con el verbo tal cual, sin to. Se responde corto, con can o can't.",
        examples: [
          ["I can dance.", "Sé bailar."],
          ["Can you skate? No, I can't.", "¿Sabes patinar? No."],
        ],
      },
    ],
    tip: "Con los instrumentos se dice play the: play the piano. Con los deportes, sin the: play football.",
  },

  // -------------------------------------------------------------------------
  // Secundaria
  // -------------------------------------------------------------------------
  "sec-presente": {
    intro: "Los dos presentes del inglés: lo que haces normalmente y lo que está pasando ahora.",
    words: [
      ["usually", "normalmente", "My dad usually cooks on Sundays.", "Mi padre normalmente cocina los domingos."],
      ["right now / at the moment", "ahora mismo", "I'm busy right now. I'm cooking.", "Ahora mismo estoy ocupado: estoy cocinando."],
      ["this term", "este trimestre", "This term I'm doing a lot of exams.", "Este trimestre tengo muchos exámenes."],
      ["understand", "entender", "Do you understand the question?", "¿Entiendes la pregunta?"],
      ["know", "saber, conocer", "I know the answer.", "Sé la respuesta."],
      ["lose", "perder", "Don't lose your ticket.", "No pierdas la entrada."],
      ["Be quiet", "Silencio", "Be quiet, please. I'm studying.", "Silencio, por favor. Estoy estudiando."],
      ["What are you doing?", "¿Qué estás haciendo?", "What are you doing in the garden?", "¿Qué haces en el jardín?"],
    ],
    points: [
      {
        title: "Present simple: lo de siempre",
        text: "Para costumbres y cosas que son verdad. Con he, she o it, el verbo lleva -s; para negar y preguntar, do o does.",
        examples: [
          ["He plays the drums.", "Él toca la batería."],
          ["Does your brother like pizza?", "¿A tu hermano le gusta la pizza?"],
        ],
      },
      {
        title: "Present continuous: lo de ahora",
        text: "am, is o are + verbo con -ing. Para lo que pasa ahora o en esta temporada.",
        examples: [
          ["The dog is barking.", "El perro está ladrando."],
          ["They aren't working today.", "Hoy no trabajan."],
        ],
      },
    ],
    tip: "Algunos verbos casi nunca van con -ing: know, understand, like, want. Se dice «I know», no «I'm knowing».",
  },
  "sec-pasado": {
    intro: "Contar lo que pasó: el past simple, el pasado continuo y used to.",
    words: [
      ["went (go)", "fue, fui (ir)", "They went to the mountains.", "Fueron a la montaña."],
      ["saw (see)", "vio, vi (ver)", "I saw a fox in the forest.", "Vi un zorro en el bosque."],
      ["bought (buy)", "compró, compré (comprar)", "She bought a new phone.", "Se compró un móvil nuevo."],
      ["visited", "visitó, visité", "We visited Rome in 2023.", "Visitamos Roma en 2023."],
      ["was / were", "estaba, era / estaban, eran", "The film was great.", "La película estuvo genial."],
      ["last weekend / last summer", "el fin de semana pasado / el verano pasado", "Last summer we went camping.", "El verano pasado fuimos de acampada."],
      ["yesterday", "ayer", "It rained a lot yesterday.", "Ayer llovió mucho."],
      ["ago", "hace (tiempo)", "I met her three years ago.", "La conocí hace tres años."],
      ["used to", "antes solía", "My dad used to have long hair.", "Mi padre antes tenía el pelo largo."],
    ],
    points: [
      {
        title: "Past simple: did para preguntar y negar",
        text: "Los regulares añaden -ed; los irregulares cambian (go → went). Con did o didn't el verbo vuelve a su forma normal.",
        examples: [
          ["Did you call her?", "¿La llamaste?"],
          ["We didn't win the game.", "No ganamos el partido."],
        ],
      },
      {
        title: "Was watching: lo que estaba pasando",
        text: "was o were + -ing para lo que estaba en marcha cuando pasó otra cosa.",
        examples: [
          ["I was having a shower when the phone rang.", "Me estaba duchando cuando sonó el teléfono."],
          ["They were playing.", "Estaban jugando."],
        ],
      },
    ],
    tip: "«Ago» va detrás del tiempo: five minutes ago, no «ago five minutes».",
  },
  "sec-futuro": {
    intro: "Las formas de hablar del futuro: planes, predicciones y decisiones del momento.",
    words: [
      ["be going to", "ir a (hacer algo)", "She's going to study Medicine.", "Va a estudiar Medicina."],
      ["will", "(futuro) -é, -ás, -á", "Robots will do the housework.", "Los robots harán las tareas de casa."],
      ["won't", "no (futuro)", "Don't worry, it won't hurt.", "Tranquilidad, no dolerá."],
      ["I'll get it!", "¡Ya voy yo!", "Someone's at the door! I'll get it!", "¡Llaman a la puerta! ¡Ya abro yo!"],
      ["band", "grupo de música", "My cousin plays in a band.", "Mi prima toca en un grupo."],
      ["clouds", "nubes", "There are no clouds today.", "Hoy no hay nubes."],
      ["tomorrow", "mañana", "See you tomorrow!", "¡Hasta mañana!"],
      ["meet", "quedar con, conocer", "Let's meet at the station.", "Quedamos en la estación."],
    ],
    points: [
      {
        title: "Going to o will",
        text: "going to para planes y para lo que se ve venir; will para predicciones, promesas y decisiones que tomas al momento.",
        examples: [
          ["It's going to rain.", "Va a llover."],
          ["I'll help you.", "Te ayudo."],
        ],
      },
      {
        title: "If + presente, will",
        text: "Detrás de if va el presente, aunque hable del futuro. El will va en la otra parte.",
        examples: [
          ["If you hurry, you'll catch the bus.", "Si te das prisa, cogerás el autobús."],
          ["If you study, you'll pass.", "Si estudias, aprobarás."],
        ],
      },
    ],
    tip: "Para planes ya fijados con hora también se usa el presente continuo: I'm playing tennis at five.",
  },
  "sec-comparativos": {
    intro: "Comparar cosas: más que, menos que, el mejor y tan… como.",
    words: [
      ["newer", "más nuevo", "This bike is newer than that one.", "Esta bici es más nueva que esa."],
      ["hotter", "más caluroso", "Seville is hotter than Bilbao.", "En Sevilla hace más calor que en Bilbao."],
      ["more difficult", "más difícil", "Chess is more difficult than draughts.", "El ajedrez es más difícil que las damas."],
      ["the best", "el mejor", "She's the best player in the team.", "Es la mejor jugadora del equipo."],
      ["worse", "peor", "The weather is worse today.", "Hoy hace peor tiempo."],
      ["the longest", "el más largo", "It's the longest bridge in Spain.", "Es el puente más largo de España."],
      ["cheaper", "más barato", "The bus is cheaper than the train.", "El autobús es más barato que el tren."],
      ["expensive", "caro", "This watch is very expensive.", "Este reloj es muy caro."],
    ],
    points: [
      {
        title: "-er o more",
        text: "Palabras cortas: -er than y the -est. Palabras largas: more… than y the most.",
        examples: [
          ["tall → taller → the tallest", "alto → más alto → el más alto"],
          ["difficult → more difficult → the most difficult", "difícil → más difícil → el más difícil"],
        ],
      },
      {
        title: "Irregulares y as… as",
        text: "good → better → the best; bad → worse → the worst. Para «tan… como»: as… as.",
        examples: [
          ["My room isn't as big as yours.", "Mi cuarto no es tan grande como el tuyo."],
          ["It's the worst film ever.", "Es la peor película del mundo."],
        ],
      },
    ],
    tip: "Si la palabra acaba en vocal + consonante, la consonante se dobla: hot → hotter, big → bigger.",
  },
  "sec-cantidades": {
    intro: "Decir cuánto hay: mucho, poco, algo, suficiente y demasiado.",
    words: [
      ["How much…?", "¿Cuánto…? (sin contar)", "How much water do you drink?", "¿Cuánta agua bebes?"],
      ["How many…?", "¿Cuántos…? (contables)", "How many students are there?", "¿Cuántos alumnos hay?"],
      ["some", "algo de, unos", "I need some eggs for the cake.", "Necesito unos huevos para el bizcocho."],
      ["any", "nada de, ningún (negativas y preguntas)", "We haven't got any bread.", "No tenemos nada de pan."],
      ["a few", "unos pocos", "I've got a few friends in Madrid.", "Tengo unos cuantos amigos en Madrid."],
      ["enough", "suficiente", "There aren't enough chairs.", "No hay suficientes sillas."],
      ["too many / too much", "demasiados / demasiado", "You eat too many sweets.", "Comes demasiadas chucherías."],
      ["hardly any", "casi nada de", "There's hardly any time.", "Casi no hay tiempo."],
      ["a packet of", "un paquete de", "Buy a packet of rice, please.", "Compra un paquete de arroz, por favor."],
    ],
    points: [
      {
        title: "Contables e incontables",
        text: "Lo que se cuenta (apples, cars) va con many y a few. Lo que no (money, milk, juice) va con much y a little.",
        examples: [
          ["too many people", "demasiada gente"],
          ["too much sugar", "demasiado azúcar"],
        ],
      },
      {
        title: "Some y any",
        text: "some en frases afirmativas y al ofrecer algo; any en negativas y preguntas.",
        examples: [
          ["There's some bread.", "Hay pan."],
          ["Is there any milk?", "¿Hay leche?"],
        ],
      },
    ],
    tip: "«Enough» va detrás del adjetivo (old enough) pero delante del nombre (enough time).",
  },
  "sec-obligacion": {
    intro: "Lo que hay que hacer, lo que no se puede hacer y cómo pedir permiso.",
    words: [
      ["have to", "tener que", "I have to clean my room.", "Tengo que ordenar mi cuarto."],
      ["must", "deber, tener que", "You must wear a helmet.", "Debes llevar casco."],
      ["mustn't", "no se puede, está prohibido", "You mustn't feed the animals.", "No se puede dar de comer a los animales."],
      ["don't have to", "no hace falta", "You don't have to pay. It's free.", "No hace falta pagar. Es gratis."],
      ["had to", "tuve que", "We had to wait for an hour.", "Tuvimos que esperar una hora."],
      ["Can I…?", "¿Puedo…?", "Can I open the window, please?", "¿Puedo abrir la ventana, por favor?"],
      ["can't", "no se puede", "You can't park here.", "Aquí no se puede aparcar."],
      ["required", "obligatorio", "A passport is required.", "Es obligatorio el pasaporte."],
    ],
    points: [
      {
        title: "Mustn't y don't have to no son lo mismo",
        text: "mustn't es «está prohibido»; don't have to es «no es obligatorio, como quieras».",
        examples: [
          ["You mustn't run here.", "Aquí no se puede correr."],
          ["You don't have to run.", "No hace falta que corras."],
        ],
      },
      {
        title: "Have to cambia, must no",
        text: "have to lleva has con he, she o it, y en pasado es had to. Must no cambia y no tiene pasado.",
        examples: [
          ["He has to get up at six.", "Él tiene que levantarse a las seis."],
          ["Yesterday I had to study.", "Ayer tuve que estudiar."],
        ],
      },
    ],
  },
  "sec-consejos": {
    intro: "Dar consejos y hacer sugerencias de forma amable.",
    words: [
      ["should", "deberías", "You should drink more water.", "Deberías beber más agua."],
      ["shouldn't", "no deberías", "You shouldn't eat so fast.", "No deberías comer tan rápido."],
      ["Why don't you…?", "¿Por qué no…?", "Why don't you ask your brother?", "¿Por qué no se lo preguntas a tu hermano?"],
      ["How about…?", "¿Qué tal si…?", "How about having a picnic?", "¿Qué tal si hacemos un pícnic?"],
      ["If I were you…", "Yo que tú…", "If I were you, I'd buy the blue one.", "Yo que tú, compraría el azul."],
      ["You'd better", "Más vale que", "You'd better take a coat.", "Más vale que cojas un abrigo."],
      ["nervous", "nervioso", "I always feel nervous before a match.", "Siempre me pongo nervioso antes de un partido."],
      ["relax", "relajarse", "I relax by listening to music.", "Me relajo escuchando música."],
    ],
    points: [
      {
        title: "Should + verbo",
        text: "Should va con el verbo tal cual, sin to. En la pregunta se pone delante: Should I…?",
        examples: [
          ["You should study.", "Deberías estudiar."],
          ["Should I call her?", "¿Debería llamarla?"],
        ],
      },
      {
        title: "How about + -ing",
        text: "Después de How about y What about, el verbo lleva -ing. Después de Why don't you, va tal cual.",
        examples: [
          ["How about going to the park?", "¿Qué tal si vamos al parque?"],
          ["Why don't you call her?", "¿Por qué no la llamas?"],
        ],
      },
    ],
    tip: "En «If I were you» se dice were, aunque sea con I.",
  },
  "sec-salud": {
    intro: "Decir qué te pasa cuando no te encuentras bien.",
    words: [
      ["headache", "dolor de cabeza", "Loud music gives me a headache.", "La música alta me da dolor de cabeza."],
      ["cold", "resfriado", "Wear a scarf or you'll catch a cold.", "Ponte una bufanda o te resfriarás."],
      ["temperature", "fiebre", "He's got a high temperature.", "Tiene mucha fiebre."],
      ["throat", "garganta", "Drink something hot for your throat.", "Bebe algo caliente para la garganta."],
      ["hurt", "doler", "My leg hurts.", "Me duele la pierna."],
      ["cough / sneeze", "toser / estornudar", "Cover your mouth when you cough.", "Tápate la boca al toser."],
      ["broke (break)", "rompió, rompí (romper)", "He broke his leg skiing.", "Se rompió la pierna esquiando."],
      ["medicine", "medicina", "Keep medicine away from children.", "Guarda las medicinas lejos de los niños."],
      ["What's the matter?", "¿Qué te pasa?", "You look sad. What's the matter?", "Pareces triste. ¿Qué te pasa?"],
      ["Get well soon!", "¡Que te mejores!", "We wrote her a «Get well soon» card.", "Le escribimos una tarjeta de «Que te mejores»."],
    ],
    points: [
      {
        title: "I've got a…",
        text: "Las molestias se dicen con have got: I've got a cold, a stomachache, a sore throat.",
        examples: [
          ["I've got a stomachache.", "Me duele la tripa."],
          ["He's got a cold.", "Está resfriado."],
        ],
      },
      {
        title: "Mi brazo, no «el» brazo",
        text: "Con las partes del cuerpo se usa my, your, his… en lugar de «el» o «la».",
        examples: [
          ["She hurt her knee.", "Se hizo daño en la rodilla."],
          ["Wash your hands.", "Lávate las manos."],
        ],
      },
    ],
    tip: "«Sick» en inglés británico suele ser tener ganas de vomitar; en Estados Unidos, «sick» es estar enfermo.",
  },
  "sec-tecnologia": {
    intro: "Las palabras del móvil, el ordenador e internet.",
    words: [
      ["charge", "cargar", "Where can I charge my tablet?", "¿Dónde puedo cargar la tablet?"],
      ["battery", "batería", "The battery lasts all day.", "La batería dura todo el día."],
      ["turn off / turn on", "apagar / encender", "Turn off the lights when you leave.", "Apaga las luces al salir."],
      ["password", "contraseña", "Choose a long password.", "Elige una contraseña larga."],
      ["link", "enlace", "I'll send you the link.", "Te mando el enlace."],
      ["upload", "subir (a internet)", "Don't upload photos of other people.", "No subas fotos de otras personas."],
      ["log in", "iniciar sesión", "I can't log in to the app.", "No puedo entrar en la aplicación."],
      ["username", "nombre de usuario", "My username has got numbers.", "Mi nombre de usuario tiene números."],
      ["laptop", "portátil", "I do my homework on the laptop.", "Hago los deberes en el portátil."],
    ],
    points: [
      {
        title: "Verbos con dos partes",
        text: "Muchos verbos de tecnología llevan una partícula que cambia el sentido: turn on, turn off, log in, log out.",
        examples: [
          ["Turn on the computer.", "Enciende el ordenador."],
          ["Don't forget to log out.", "No te olvides de cerrar sesión."],
        ],
      },
      {
        title: "That y which: «que»",
        text: "Para unir dos ideas sobre una cosa se usa that o which.",
        examples: [
          ["The game that I play", "El juego al que juego"],
          ["An app which helps you study", "Una aplicación que te ayuda a estudiar"],
        ],
      },
    ],
    tip: "Desconfía de los mensajes que te piden la contraseña, aunque parezcan oficiales.",
  },
  "sec-naturaleza": {
    intro: "El tiempo que hace y cómo cuidar el medio ambiente.",
    words: [
      ["What's the weather like?", "¿Qué tiempo hace?", "What's the weather like in Galicia?", "¿Qué tiempo hace en Galicia?"],
      ["raining", "lloviendo", "It's raining, so we can't play outside.", "Está lloviendo, así que no podemos jugar fuera."],
      ["cloudy", "nublado", "It's cloudy but warm.", "Está nublado pero hace calor."],
      ["recycle", "reciclar", "We recycle bottles at school.", "En el colegio reciclamos las botellas."],
      ["save water", "ahorrar agua", "Short showers save water.", "Las duchas cortas ahorran agua."],
      ["rubbish", "basura", "Put the rubbish in the bin.", "Tira la basura a la papelera."],
      ["forest", "bosque", "We went for a walk in the forest.", "Dimos un paseo por el bosque."],
      ["in danger", "en peligro", "Some bees are in danger.", "Algunas abejas están en peligro."],
      ["die", "morir", "Fish die in dirty water.", "Los peces mueren en el agua sucia."],
    ],
    points: [
      {
        title: "El tiempo con it",
        text: "Para hablar del tiempo se empieza con It's: con -ing si está pasando (raining) o con un adjetivo (sunny, cloudy).",
        examples: [
          ["It's snowing.", "Está nevando."],
          ["It's sunny and hot.", "Hace sol y calor."],
        ],
      },
      {
        title: "Verdades generales",
        text: "Para lo que siempre pasa se usa el presente simple, también con if.",
        examples: [
          ["Ice melts if it gets hot.", "El hielo se derrite si hace calor."],
          ["Water boils at 100 degrees.", "El agua hierve a 100 grados."],
        ],
      },
    ],
    tip: "Para las montañas se dice in the mountains, y para el campo, in the countryside.",
  },
};

export function findFicha(slug: string | null): Ficha | null {
  return (slug && FICHAS[slug]) || null;
}
