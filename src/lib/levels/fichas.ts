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
          ["I've got a toothache.", "Me duelen las muelas."],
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
  "pri-colegio": {
    intro: "Las cosas de clase, las órdenes de la profe y cómo pedir ayuda.",
    words: [
      ["pencil case", "estuche", "My pencil case is full of pens.", "Mi estuche está lleno de bolis."],
      ["rubber", "goma de borrar", "Can I use your rubber?", "¿Puedo usar tu goma?"],
      ["ruler", "regla", "Draw a line with the ruler.", "Dibuja una línea con la regla."],
      ["board", "pizarra", "Look at the board, everyone.", "Mirad todos a la pizarra."],
      ["desk", "pupitre, mesa", "Put your bag next to your desk.", "Pon la mochila al lado de tu mesa."],
      ["subject", "asignatura", "Science is a fun subject.", "Ciencias es una asignatura divertida."],
      ["homework", "deberes", "I do my homework after lunch.", "Hago los deberes después de comer."],
      ["break", "recreo", "We play football at break.", "Jugamos al fútbol en el recreo."],
    ],
    points: [
      {
        title: "Órdenes: el verbo tal cual",
        text: "Para pedir que alguien haga algo se pone el verbo sin nada delante. Para que no lo haga, Don't.",
        examples: [
          ["Stand up and come here.", "Ponte de pie y ven aquí."],
          ["Don't talk, please.", "No habléis, por favor."],
        ],
      },
      {
        title: "Pedir ayuda en clase",
        text: "Si no entiendes o te falta algo, pregunta con educación: Can I…? o Can you…?",
        examples: [
          ["Can I go to the toilet, please?", "¿Puedo ir al baño, por favor?"],
          ["How do you say «regla» in English?", "¿Cómo se dice «regla» en inglés?"],
        ],
      },
    ],
    tip: "En inglés británico la goma es «rubber»; en Estados Unidos dicen «eraser».",
  },
  "pri-comida": {
    intro: "La comida, las tres comidas del día y cómo pedir con educación.",
    words: [
      ["breakfast", "desayuno", "I have cereal for breakfast.", "Desayuno cereales."],
      ["lunch", "comida (de mediodía)", "We have lunch at two.", "Comemos a las dos."],
      ["dinner", "cena", "Dinner is fish tonight.", "Hoy hay pescado para cenar."],
      ["hungry / thirsty", "con hambre / con sed", "After football I'm always thirsty.", "Después del fútbol siempre tengo sed."],
      ["bread", "pan", "Buy some bread, please.", "Compra pan, por favor."],
      ["cheese", "queso", "I like cheese on my pizza.", "Me gusta el queso en la pizza."],
      ["spoon / fork / knife", "cuchara / tenedor / cuchillo", "The knife is next to the plate.", "El cuchillo está al lado del plato."],
      ["vegetables", "verduras", "Grandma grows vegetables.", "La abuela cultiva verduras."],
    ],
    points: [
      {
        title: "Pedir y ofrecer",
        text: "Para pedir: Can I have…, please? Para ofrecer: Would you like…? Se contesta Yes, please o No, thank you.",
        examples: [
          ["Can I have a glass of milk, please?", "¿Me das un vaso de leche, por favor?"],
          ["Would you like some soup?", "¿Quieres sopa?"],
        ],
      },
      {
        title: "Some y any",
        text: "Some en frases normales; any en preguntas y en frases con not.",
        examples: [
          ["There's some juice in the fridge.", "Hay zumo en la nevera."],
          ["Have we got any eggs?", "¿Tenemos huevos?"],
        ],
      },
    ],
    tip: "«Dinner» es la cena, no la comida. La comida de mediodía es «lunch».",
  },
  "pri-animales": {
    intro: "Animales, sus partes y cómo compararlos.",
    words: [
      ["pet", "mascota", "A hamster is a good pet.", "Un hámster es una buena mascota."],
      ["wings", "alas", "The butterfly has got pretty wings.", "La mariposa tiene unas alas bonitas."],
      ["tail", "cola", "The monkey hangs from its tail.", "El mono se cuelga de la cola."],
      ["neck", "cuello", "Swans have got white necks.", "Los cisnes tienen el cuello blanco."],
      ["farm", "granja", "There are cows on the farm.", "En la granja hay vacas."],
      ["mouse / mice", "ratón / ratones", "A mouse lives in the barn.", "Un ratón vive en el granero."],
      ["sheep", "oveja, ovejas", "Ten sheep are eating grass.", "Diez ovejas comen hierba."],
      ["fly / swim / run", "volar / nadar / correr", "Horses run very fast.", "Los caballos corren muy rápido."],
    ],
    points: [
      {
        title: "Can y can't",
        text: "Can dice lo que un animal sabe o puede hacer; can't, lo que no. El verbo no cambia.",
        examples: [
          ["Ducks can swim and fly.", "Los patos saben nadar y volar."],
          ["A tortoise can't run.", "Una tortuga no puede correr."],
        ],
      },
      {
        title: "Comparar: -er than",
        text: "Para comparar dos se añade -er al adjetivo corto y luego than.",
        examples: [
          ["A whale is bigger than a shark.", "Una ballena es más grande que un tiburón."],
          ["My cat is older than my dog.", "Mi gato es mayor que mi perro."],
        ],
      },
    ],
    tip: "«Sheep» y «fish» no cambian en plural: one sheep, five sheep.",
  },
  "pri-ropa": {
    intro: "La ropa de cada estación, lo que llevas puesto y de quién es.",
    words: [
      ["jumper", "jersey", "This jumper is very warm.", "Este jersey abriga mucho."],
      ["trousers", "pantalones", "My trousers are dirty.", "Mis pantalones están sucios."],
      ["shoes / boots", "zapatos / botas", "Wear boots in the snow.", "Ponte botas en la nieve."],
      ["coat / jacket", "abrigo / chaqueta", "Hang your jacket here.", "Cuelga aquí tu chaqueta."],
      ["dress / skirt", "vestido / falda", "Her skirt is yellow.", "Su falda es amarilla."],
      ["cap / hat", "gorra / gorro, sombrero", "Grandpa wears a hat in summer.", "El abuelo lleva sombrero en verano."],
      ["socks", "calcetines", "I can't find my socks.", "No encuentro mis calcetines."],
      ["put on / take off", "ponerse / quitarse", "Take off your shoes at the door.", "Quítate los zapatos en la puerta."],
    ],
    points: [
      {
        title: "Lo que llevas ahora: I'm wearing",
        text: "Para la ropa que llevas puesta en este momento se usa am, is o are + wearing.",
        examples: [
          ["He's wearing a green cap.", "Lleva una gorra verde."],
          ["What are you wearing?", "¿Qué llevas puesto?"],
        ],
      },
      {
        title: "De quién es: whose, mine, yours",
        text: "Whose pregunta de quién es. Se contesta con mine (mío), yours (tuyo), his, hers o con 's.",
        examples: [
          ["Whose socks are these?", "¿De quién son estos calcetines?"],
          ["That coat is mine.", "Ese abrigo es mío."],
        ],
      },
    ],
    tip: "«Trousers», «jeans» y «shorts» son siempre plurales: my jeans are…",
  },
  "pri-tiempo": {
    intro: "Qué tiempo hace, las estaciones y qué ropa y planes van con cada una.",
    words: [
      ["sunny", "soleado", "It's sunny, let's go out.", "Hace sol, salgamos."],
      ["rainy / rain", "lluvioso / lluvia", "I don't like rainy days.", "No me gustan los días de lluvia."],
      ["windy", "con viento", "It's too windy for a picnic.", "Hace demasiado viento para un pícnic."],
      ["cloudy", "nublado", "The sky is cloudy and grey.", "El cielo está nublado y gris."],
      ["snow", "nieve, nevar", "We play in the snow.", "Jugamos en la nieve."],
      ["hot / cold", "calor / frío", "My hands are cold.", "Tengo las manos frías."],
      ["spring / summer", "primavera / verano", "We go to the beach in summer.", "En verano vamos a la playa."],
      ["autumn / winter", "otoño / invierno", "Autumn leaves are orange.", "Las hojas de otoño son naranjas."],
    ],
    points: [
      {
        title: "Qué tiempo hace",
        text: "Se pregunta What's the weather like? y se contesta con It's + adjetivo, o It's + -ing si está pasando.",
        examples: [
          ["It's cloudy but warm.", "Está nublado pero hace buen tiempo."],
          ["Is it raining in Bilbao?", "¿Está lloviendo en Bilbao?"],
        ],
      },
      {
        title: "In + estación",
        text: "Las estaciones y los meses van con in.",
        examples: [
          ["We ski in winter.", "En invierno esquiamos."],
          ["My birthday is in spring.", "Mi cumpleaños es en primavera."],
        ],
      },
    ],
    tip: "No confundas «sunny» (soleado) con «Sunday» (domingo).",
  },
  "pri-cuerpo": {
    intro: "Las partes del cuerpo, cómo describir a alguien y cómo decir qué te duele.",
    words: [
      ["head", "cabeza", "Put a hat on your head.", "Ponte un gorro en la cabeza."],
      ["eyes / ears", "ojos / orejas", "Rabbits have got long ears.", "Los conejos tienen las orejas largas."],
      ["mouth / teeth", "boca / dientes", "Brush your teeth every night.", "Lávate los dientes cada noche."],
      ["hand / fingers", "mano / dedos", "Raise your hand to speak.", "Levanta la mano para hablar."],
      ["foot / feet", "pie / pies", "My feet are wet.", "Tengo los pies mojados."],
      ["arm / leg", "brazo / pierna", "She broke her arm.", "Se rompió el brazo."],
      ["knee", "rodilla", "I've got a plaster on my knee.", "Tengo una tirita en la rodilla."],
      ["hurt", "doler", "Does it hurt?", "¿Te duele?"],
    ],
    points: [
      {
        title: "Qué te duele",
        text: "My + parte del cuerpo + hurts. O I've got a + dolor con -ache.",
        examples: [
          ["My ear hurts.", "Me duele el oído."],
          ["I've got a toothache.", "Me duelen las muelas."],
        ],
      },
      {
        title: "Describir: has got",
        text: "Para describir a alguien: He's got o She's got. El color va delante de la parte del cuerpo.",
        examples: [
          ["My cousin has got curly hair.", "Mi prima tiene el pelo rizado."],
          ["He's got big brown eyes.", "Tiene los ojos grandes y marrones."],
        ],
      },
    ],
    tip: "Plurales especiales: one foot, two feet; one tooth, two teeth.",
  },
  "pri-compras": {
    intro: "Números grandes, precios y frases para comprar en una tienda.",
    words: [
      ["shop", "tienda", "The shop opens at ten.", "La tienda abre a las diez."],
      ["money", "dinero", "I keep my money in a box.", "Guardo mi dinero en una caja."],
      ["price", "precio", "What's the price of this game?", "¿Qué precio tiene este juego?"],
      ["cheap / expensive", "barato / caro", "These sweets are cheap.", "Estas chuches son baratas."],
      ["change", "cambio, la vuelta", "Count your change.", "Cuenta la vuelta."],
      ["thirteen / thirty", "13 / 30", "There are thirty kids in the shop.", "Hay treinta niños en la tienda."],
      ["forty / fifty", "40 / 50", "The bike costs forty euros.", "La bici cuesta cuarenta euros."],
      ["buy / pay", "comprar / pagar", "I want to buy a present.", "Quiero comprar un regalo."],
    ],
    points: [
      {
        title: "Preguntar el precio",
        text: "How much is…? para una cosa; How much are…? para varias.",
        examples: [
          ["How much is the red ball?", "¿Cuánto cuesta la pelota roja?"],
          ["How much are these stickers?", "¿Cuánto valen estas pegatinas?"],
        ],
      },
      {
        title: "Pedir en la tienda",
        text: "I'd like… es más educado que I want. Al dar algo se dice Here you are.",
        examples: [
          ["I'd like a comic, please.", "Quería un cómic, por favor."],
          ["Here you are. Thanks!", "Aquí tiene. ¡Gracias!"],
        ],
      },
    ],
    tip: "Escucha el final: -teen (13 a 19) suena largo y fuerte; -ty (20, 30…) suena corto.",
  },
  "pri-transporte": {
    intro: "Los medios de transporte y cómo decir cómo vas a los sitios.",
    words: [
      ["bus / train", "autobús / tren", "The train leaves at six.", "El tren sale a las seis."],
      ["car", "coche", "Our car is old but nice.", "Nuestro coche es viejo pero bonito."],
      ["plane", "avión", "The plane lands in Paris.", "El avión aterriza en París."],
      ["boat", "barco", "We see a boat on the river.", "Vemos un barco en el río."],
      ["bike", "bici", "My bike has got a basket.", "Mi bici tiene una cesta."],
      ["station / airport", "estación / aeropuerto", "We meet at the station.", "Quedamos en la estación."],
      ["ticket", "billete", "Two tickets, please.", "Dos billetes, por favor."],
      ["early / late", "temprano / tarde", "Let's leave early.", "Salgamos temprano."],
    ],
    points: [
      {
        title: "By + transporte",
        text: "Para decir cómo vas: by bus, by car, by plane. Andando es on foot.",
        examples: [
          ["My uncle goes to work by train.", "Mi tío va a trabajar en tren."],
          ["The park is near, let's go on foot.", "El parque está cerca, vamos andando."],
        ],
      },
      {
        title: "Ride o drive",
        text: "Ride para bici, moto y caballo; drive para coche, autobús y camión.",
        examples: [
          ["Can you ride a horse?", "¿Sabes montar a caballo?"],
          ["My mum drives a van.", "Mi madre conduce una furgoneta."],
        ],
      },
    ],
    tip: "«On foot», nunca «by foot».",
  },
  "pri-emociones": {
    intro: "Cómo te sientes, por qué, y qué decir a alguien que está mal.",
    words: [
      ["happy", "contento, feliz", "The baby looks happy.", "El bebé parece contento."],
      ["sad", "triste", "The film is a bit sad.", "La peli es un poco triste."],
      ["angry", "enfadado", "Dad is angry with the dog.", "Papá está enfadado con el perro."],
      ["tired", "cansado", "We're tired after the trip.", "Estamos cansados después del viaje."],
      ["scared", "asustado", "The cat is scared of the vacuum.", "Al gato le asusta la aspiradora."],
      ["excited", "emocionado, con ganas", "I'm excited about the holidays.", "Tengo muchas ganas de vacaciones."],
      ["bored", "aburrido", "I'm bored, let's play a game.", "Me aburro, juguemos a algo."],
      ["worried", "preocupado", "Mum is worried about Grandpa.", "Mamá está preocupada por el abuelo."],
    ],
    points: [
      {
        title: "Decir cómo estás y por qué",
        text: "I'm + emoción. Para explicar el motivo se añade because.",
        examples: [
          ["I'm excited because we're going to the zoo.", "Estoy emocionado porque vamos al zoo."],
          ["She's angry because it's raining.", "Está enfadada porque llueve."],
        ],
      },
      {
        title: "Animar a alguien",
        text: "I'm sorry si le pasa algo malo; Don't worry para tranquilizar; Well done para felicitar.",
        examples: [
          ["Don't be sad, it's OK.", "No estés triste, no pasa nada."],
          ["Well done! You're great.", "¡Bien hecho! Eres genial."],
        ],
      },
    ],
    tip: "«Bored» es aburrirse; «boring» es algo que aburre: The film is boring, so I'm bored.",
  },
  "pri-fiestas": {
    intro: "Cumpleaños y fiestas: felicitar, invitar, las fechas y los números de orden.",
    words: [
      ["party", "fiesta", "The party starts at five.", "La fiesta empieza a las cinco."],
      ["present", "regalo", "I wrap the present in paper.", "Envuelvo el regalo en papel."],
      ["cake / candles", "tarta / velas", "There are eight candles on the cake.", "Hay ocho velas en la tarta."],
      ["invite", "invitar", "I invite all my class.", "Invito a toda mi clase."],
      ["balloon", "globo", "The balloons are red and blue.", "Los globos son rojos y azules."],
      ["Christmas", "Navidad", "We sing songs at Christmas.", "En Navidad cantamos canciones."],
      ["first / second / third", "primero / segundo / tercero", "This is my first party.", "Es mi primera fiesta."],
      ["celebrate", "celebrar", "We celebrate with the family.", "Lo celebramos con la familia."],
    ],
    points: [
      {
        title: "Fechas: on + día, in + mes",
        text: "Con un día concreto, on; con solo el mes, in. El día se dice con el ordinal: the fifth, the twenty-first.",
        examples: [
          ["The party is on the third of June.", "La fiesta es el tres de junio."],
          ["Christmas is in December.", "La Navidad es en diciembre."],
        ],
      },
      {
        title: "Invitar y contestar",
        text: "Para invitar: Do you want to come…? o Can you come…? Para aceptar: I'd love to. Para decir que no: Sorry, I can't.",
        examples: [
          ["Can you come to the cinema on Saturday?", "¿Puedes venir al cine el sábado?"],
          ["Sorry, I can't. I'm at my grandma's.", "Lo siento, no puedo. Estoy en casa de mi abuela."],
        ],
      },
    ],
    tip: "Los ordinales acaban casi todos en -th, menos first, second y third.",
  },
};

export function findFicha(slug: string | null): Ficha | null {
  return (slug && FICHAS[slug]) || null;
}
