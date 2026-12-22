import "server-only";

import type { Ficha } from "./ficha";
import { FICHAS_C1 } from "./fichas-c1";
import { FICHAS_C2 } from "./fichas-c2";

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
  "sec-experiencias": {
    intro: "Contar lo que has hecho alguna vez, lo que acabas de hacer y desde cuándo.",
    words: [
      ["ever", "alguna vez", "Have you ever seen a whale?", "¿Has visto alguna vez una ballena?"],
      ["never", "nunca", "I've never tried snails.", "Nunca he probado los caracoles."],
      ["already", "ya", "They've already had lunch.", "Ya han comido."],
      ["yet", "todavía, ya (en preguntas)", "Has the parcel arrived yet?", "¿Ha llegado ya el paquete?"],
      ["just", "acabar de", "Mum has just called.", "Mamá acaba de llamar."],
      ["for", "desde hace (cantidad de tiempo)", "We've had this dog for two years.", "Tenemos este perro desde hace dos años."],
      ["since", "desde (un momento)", "I've known Leo since primary school.", "Conozco a Leo desde Primaria."],
      ["been / gone", "estado (y vuelto) / ido (y sigue allí)", "Sara has gone to Paris; she's back on Friday.", "Sara se ha ido a París; vuelve el viernes."],
    ],
    points: [
      {
        title: "Present perfect: have + participio",
        text: "Para experiencias sin decir cuándo, y para cosas que acaban de pasar. Con un momento concreto del pasado (yesterday, last year) se usa el pasado simple.",
        examples: [
          ["I've visited Rome twice.", "He visitado Roma dos veces."],
          ["I visited Rome in 2023.", "Visité Roma en 2023."],
        ],
      },
      {
        title: "For y since",
        text: "For va con una cantidad de tiempo (for a week) y since, con el momento en que empezó (since June).",
        examples: [
          ["She's played the piano for six years.", "Toca el piano desde hace seis años."],
          ["We've been friends since 2020.", "Somos amigos desde 2020."],
        ],
      },
    ],
    tip: "A «Have you ever…?» se contesta corto: Yes, I have o No, I haven't.",
  },
  "sec-viajes": {
    intro: "Aeropuertos, estaciones y hoteles: lo que hace falta para viajar.",
    words: [
      ["check in", "facturar, registrarse", "We checked in two hours early.", "Facturamos dos horas antes."],
      ["boarding pass", "tarjeta de embarque", "Show your boarding pass at the gate.", "Enseña la tarjeta de embarque en la puerta."],
      ["miss", "perder (un transporte)", "I missed the last train.", "Perdí el último tren."],
      ["luggage", "equipaje (incontable)", "Is this all your luggage?", "¿Es todo tu equipaje?"],
      ["book", "reservar", "Dad booked a table for four.", "Papá reservó una mesa para cuatro."],
      ["delayed / cancelled", "con retraso / cancelado", "Our bus was cancelled because of the snow.", "Cancelaron nuestro autobús por la nieve."],
      ["platform", "andén", "The train to Valencia is on platform 6.", "El tren a Valencia está en el andén 6."],
      ["return ticket", "billete de ida y vuelta", "A return ticket to Seville, please.", "Un billete de ida y vuelta a Sevilla, por favor."],
    ],
    points: [
      {
        title: "Miss o lose",
        text: "Miss es perder un transporte o una oportunidad; lose, perder un objeto o un partido.",
        examples: [
          ["Run or you'll miss the ferry!", "¡Corre o perderás el ferri!"],
          ["I lost my sunglasses at the beach.", "Perdí las gafas de sol en la playa."],
        ],
      },
      {
        title: "Palabras que no se cuentan",
        text: "Luggage, baggage e information no llevan -s ni van con a. Para contar se usa otra palabra: two bags, a piece of information.",
        examples: [
          ["We've got a lot of luggage.", "Llevamos mucho equipaje."],
          ["I need some information about trains.", "Necesito información sobre los trenes."],
        ],
      },
    ],
    tip: "Book también es un verbo: book a room, book tickets.",
  },
  "sec-tareas": {
    intro: "Las tareas de casa, quién hace qué y a quién le toca.",
    words: [
      ["make the bed", "hacer la cama", "I make the bed before breakfast.", "Hago la cama antes de desayunar."],
      ["do the washing-up", "fregar los platos", "Who's doing the washing-up tonight?", "¿Quién friega los platos esta noche?"],
      ["tidy", "ordenar", "Your desk is very tidy!", "¡Tu mesa está muy ordenada!"],
      ["take out the rubbish", "sacar la basura", "Can you take out the rubbish after dinner?", "¿Puedes sacar la basura después de cenar?"],
      ["hoover", "pasar la aspiradora", "I hoover the living room on Fridays.", "Paso la aspiradora por el salón los viernes."],
      ["set / clear the table", "poner / quitar la mesa", "Please set the table for five.", "Pon la mesa para cinco, por favor."],
      ["feed", "dar de comer", "My sister feeds the fish.", "Mi hermana da de comer a los peces."],
      ["It's your turn", "te toca", "It's your turn to walk the dog.", "Te toca sacar al perro."],
    ],
    points: [
      {
        title: "Make o do",
        text: "No hay una regla fija: hay que aprenderlas juntas. Make the bed, make dinner, make a mess; do homework, do the ironing, do the shopping.",
        examples: [
          ["I'll make dinner tonight.", "Esta noche hago yo la cena."],
          ["We do the shopping on Saturdays.", "Hacemos la compra los sábados."],
        ],
      },
      {
        title: "Make y let + persona + verbo",
        text: "Make someone do es obligar; let someone do, dejar. El verbo va sin to.",
        examples: [
          ["Our teacher makes us read every day.", "Nuestra profe nos hace leer todos los días."],
          ["My parents let me choose the film.", "Mis padres me dejan elegir la película."],
        ],
      },
    ],
    tip: "A mess es un desorden: What a mess! (¡Qué desastre!).",
  },
  "sec-compras": {
    intro: "Comprar ropa y otras cosas: tallas, precios, pagar y devolver.",
    words: [
      ["size", "talla", "Do you have a smaller size?", "¿Tiene una talla más pequeña?"],
      ["try on", "probarse", "Can I try on this jumper?", "¿Me puedo probar este jersey?"],
      ["fit", "quedar bien (de talla)", "These boots fit perfectly.", "Estas botas me quedan perfectas."],
      ["changing room", "probador", "The changing rooms are at the back.", "Los probadores están al fondo."],
      ["receipt", "tique, recibo", "Keep the receipt, just in case.", "Guarda el tique, por si acaso."],
      ["refund", "devolución del dinero", "They gave me a refund.", "Me devolvieron el dinero."],
      ["in cash / by card", "en efectivo / con tarjeta", "I always pay in cash.", "Siempre pago en efectivo."],
      ["sold out", "agotado", "The blue ones are sold out.", "Las azules están agotadas."],
    ],
    points: [
      {
        title: "Too y enough",
        text: "Too va delante del adjetivo y significa «demasiado». Enough va detrás del adjetivo y delante del nombre.",
        examples: [
          ["This shirt is too tight.", "Esta camisa me queda demasiado estrecha."],
          ["Is the jacket warm enough?", "¿Abriga lo suficiente la chaqueta?"],
        ],
      },
      {
        title: "Frases de tienda",
        text: "El dependiente pregunta Can I help you? y tú puedes decir que solo miras o pedir algo concreto.",
        examples: [
          ["Have you got this in green?", "¿Lo tienen en verde?"],
          ["How much are these socks?", "¿Cuánto cuestan estos calcetines?"],
        ],
      },
    ],
    tip: "Fit es la talla; suit es que te sienta bien el estilo o el color: Red suits you.",
  },
  "sec-profesiones": {
    intro: "Hablar de trabajos: qué hace cada uno y qué te gustaría ser.",
    words: [
      ["nurse", "enfermero, enfermera", "The nurse took my temperature.", "El enfermero me tomó la temperatura."],
      ["firefighter", "bombero, bombera", "Firefighters work very long shifts.", "Los bomberos hacen turnos muy largos."],
      ["vet", "veterinario, veterinaria", "We took the cat to the vet.", "Llevamos el gato al veterinario."],
      ["engineer", "ingeniero, ingeniera", "My aunt is an engineer.", "Mi tía es ingeniera."],
      ["job", "trabajo, empleo", "He's got a new job in Madrid.", "Tiene un trabajo nuevo en Madrid."],
      ["earn", "ganar (dinero)", "She earns money babysitting.", "Gana dinero cuidando niños."],
      ["skill", "habilidad", "Teamwork is an important skill.", "Trabajar en equipo es una habilidad importante."],
      ["grow up", "hacerse mayor", "My brother wants to be a pilot when he grows up.", "Mi hermano quiere ser piloto de mayor."],
    ],
    points: [
      {
        title: "A o an delante de la profesión",
        text: "En inglés, la profesión lleva a o an, aunque en español no lleve nada.",
        examples: [
          ["My dad is a cook.", "Mi padre es cocinero."],
          ["She wants to be an artist.", "Quiere ser artista."],
        ],
      },
      {
        title: "Who, which y where",
        text: "Para unir dos frases: who para personas, which para cosas y where para lugares.",
        examples: [
          ["A pilot is a person who flies planes.", "Un piloto es una persona que pilota aviones."],
          ["A hospital is a place where doctors work.", "Un hospital es un lugar donde trabajan los médicos."],
        ],
      },
    ],
    tip: "Para preguntar por el trabajo: What do you do? Para lo que está haciendo ahora: What are you doing?",
  },
  "sec-deportes": {
    intro: "Los deportes, los partidos y cómo hablar de lo que te gusta hacer.",
    words: [
      ["match", "partido", "The match starts at six.", "El partido empieza a las seis."],
      ["win / lose", "ganar / perder", "We lost the final, but we played well.", "Perdimos la final, pero jugamos bien."],
      ["draw", "empate", "The game ended in a draw.", "El partido terminó en empate."],
      ["score", "marcar", "Who scored the first goal?", "¿Quién marcó el primer gol?"],
      ["team", "equipo", "I'm in the school volleyball team.", "Estoy en el equipo de voleibol del colegio."],
      ["coach", "entrenador, entrenadora", "Our coach is very patient.", "Nuestra entrenadora es muy paciente."],
      ["referee", "árbitro, árbitra", "The referee blew the whistle.", "El árbitro pitó."],
      ["train", "entrenar", "They train three times a week.", "Entrenan tres veces por semana."],
    ],
    points: [
      {
        title: "Play, go y do",
        text: "Play con los deportes de pelota (play tennis), go con los que acaban en -ing (go skiing) y do con las artes marciales y otros (do judo, do gymnastics).",
        examples: [
          ["We go cycling on Sundays.", "Los domingos vamos en bici."],
          ["My cousin does taekwondo.", "Mi primo hace taekwondo."],
        ],
      },
      {
        title: "Love, like y hate + -ing",
        text: "Detrás de los verbos de gustos se suele poner el verbo en -ing.",
        examples: [
          ["I enjoy watching tennis.", "Me gusta ver el tenis."],
          ["She hates losing.", "Odia perder."],
        ],
      },
    ],
    tip: "Mustn't es «está prohibido»; don't have to es «no hace falta».",
  },
  "sec-restaurante": {
    intro: "Pedir en un restaurante, avisar de una alergia y pagar.",
    words: [
      ["menu", "carta", "Can we see the menu, please?", "¿Nos trae la carta, por favor?"],
      ["starter / main course", "primer plato / segundo plato", "For the main course I'd like fish.", "De segundo quiero pescado."],
      ["dessert", "postre", "The chocolate dessert is delicious.", "El postre de chocolate está buenísimo."],
      ["order", "pedir (en un restaurante)", "We ordered two pizzas.", "Pedimos dos pizzas."],
      ["the bill", "la cuenta", "Let's ask for the bill.", "Pidamos la cuenta."],
      ["tip", "propina", "We left a small tip.", "Dejamos una pequeña propina."],
      ["allergic to", "alérgico a", "My friend is allergic to eggs.", "Mi amigo es alérgico al huevo."],
      ["still / sparkling", "sin gas / con gas", "A bottle of sparkling water, please.", "Una botella de agua con gas, por favor."],
    ],
    points: [
      {
        title: "Pedir con educación",
        text: "Para pedir se usa I'd like… o I'll have…, y Could I have…? para preguntar. Please al final suena más amable.",
        examples: [
          ["I'd like the vegetable soup, please.", "Quiero la sopa de verduras, por favor."],
          ["Could I have some more bread?", "¿Me pone un poco más de pan?"],
        ],
      },
      {
        title: "Much, many y a lot of",
        text: "Much con lo que no se cuenta (much salt), many con lo que se cuenta (many tables) y a lot of con los dos.",
        examples: [
          ["There isn't much rice left.", "No queda mucho arroz."],
          ["How many people are coming?", "¿Cuántas personas vienen?"],
        ],
      },
    ],
    tip: "Para ofrecer algo se usa some, aunque sea una pregunta: Would you like some juice?",
  },
  "sec-ciudad": {
    intro: "Moverse por la ciudad: dónde están las cosas y cómo llegar.",
    words: [
      ["between", "entre (dos)", "The pharmacy is between the bakery and the bank.", "La farmacia está entre la panadería y el banco."],
      ["opposite", "enfrente de", "There's a bus stop opposite my school.", "Hay una parada enfrente de mi colegio."],
      ["next to", "al lado de", "The library is next to the town hall.", "La biblioteca está al lado del ayuntamiento."],
      ["turn left / right", "girar a la izquierda / derecha", "Turn right at the traffic lights.", "Gira a la derecha en el semáforo."],
      ["go straight on", "seguir recto", "Go straight on until you see the river.", "Sigue recto hasta que veas el río."],
      ["corner", "esquina", "The café is on the corner.", "La cafetería está en la esquina."],
      ["get on / get off", "subir / bajar (bus, tren)", "Get on the number 12.", "Súbete al 12."],
      ["neighbourhood", "barrio", "My neighbourhood is quiet.", "Mi barrio es tranquilo."],
    ],
    points: [
      {
        title: "There is y there are",
        text: "There is con una cosa y there are con varias. En negativa y en preguntas, any con los plurales.",
        examples: [
          ["There are two parks near my house.", "Hay dos parques cerca de mi casa."],
          ["Is there a cinema in your town?", "¿Hay un cine en tu pueblo?"],
        ],
      },
      {
        title: "El superlativo",
        text: "Para decir «el más…»: the + adjetivo con -est en los cortos y the most en los largos.",
        examples: [
          ["It's the oldest bridge in the city.", "Es el puente más antiguo de la ciudad."],
          ["This is the most beautiful square.", "Esta es la plaza más bonita."],
        ],
      },
    ],
    tip: "Coche y taxi: get in y get out. Autobús, tren y avión: get on y get off.",
  },
  "sec-sentimientos": {
    intro: "Decir cómo te sientes y por qué, sin confundir -ed y -ing.",
    words: [
      ["worried", "preocupado", "Dad looks worried today.", "Papá parece preocupado hoy."],
      ["excited", "emocionado, con ganas", "We're excited about the concert.", "Tenemos muchas ganas del concierto."],
      ["nervous", "nervioso", "I always get nervous before a match.", "Siempre me pongo nervioso antes de un partido."],
      ["upset", "disgustado", "She was upset because she lost her bracelet.", "Estaba disgustada porque perdió su pulsera."],
      ["proud", "orgulloso", "Grandma is proud of her garden.", "La abuela está orgullosa de su jardín."],
      ["fed up", "harto", "I'm fed up with this cold.", "Estoy harto de este resfriado."],
      ["embarrassed", "avergonzado", "He went red because he was embarrassed.", "Se puso rojo porque le dio vergüenza."],
      ["scared of", "con miedo de", "My cat is scared of thunder.", "A mi gato le dan miedo los truenos."],
    ],
    points: [
      {
        title: "-ed o -ing",
        text: "Con -ed se dice cómo te sientes; con -ing, cómo es lo que provoca ese sentimiento.",
        examples: [
          ["I was tired after the trip.", "Estaba cansado después del viaje."],
          ["The trip was tiring.", "El viaje fue cansado."],
        ],
      },
      {
        title: "Preposiciones que van con cada adjetivo",
        text: "Cada adjetivo lleva su preposición: afraid of, proud of, worried about, excited about, interested in.",
        examples: [
          ["Are you interested in history?", "¿Te interesa la historia?"],
          ["She's worried about her grandad.", "Está preocupada por su abuelo."],
        ],
      },
    ],
    tip: "Embarrassed no es «embarazada»: eso es pregnant.",
  },
  "sec-preguntas": {
    intro: "Hacer todo tipo de preguntas: cuánto, cada cuánto, de quién, cuál.",
    words: [
      ["How often…?", "¿Cada cuánto…?", "How often do you see your cousins?", "¿Cada cuánto ves a tus primos?"],
      ["How long…?", "¿Cuánto tiempo…?", "How long does it take to get there?", "¿Cuánto se tarda en llegar?"],
      ["How far…?", "¿A qué distancia…?", "How far is the beach?", "¿A qué distancia está la playa?"],
      ["Whose…?", "¿De quién…?", "Whose jacket is on the chair?", "¿De quién es la chaqueta de la silla?"],
      ["Which…?", "¿Cuál…?, ¿qué… (de unos pocos)?", "Which team won?", "¿Qué equipo ganó?"],
      ["What… like?", "¿Cómo es…?", "What's your new school like?", "¿Cómo es tu colegio nuevo?"],
      ["Why…?", "¿Por qué…?", "Why are you laughing?", "¿Por qué te ríes?"],
      ["How many…?", "¿Cuántos…?", "How many languages do you speak?", "¿Cuántos idiomas hablas?"],
    ],
    points: [
      {
        title: "Preguntas con do, does y did",
        text: "En presente y en pasado simple, la pregunta lleva do, does o did y el verbo tal cual.",
        examples: [
          ["What time does the film start?", "¿A qué hora empieza la película?"],
          ["Did you enjoy the party?", "¿Te lo pasaste bien en la fiesta?"],
        ],
      },
      {
        title: "Cuando who o what es el sujeto",
        text: "Si la pregunta es sobre quién o qué hace la acción, no se usa do ni did.",
        examples: [
          ["Who ate my sandwich?", "¿Quién se ha comido mi bocadillo?"],
          ["What happened at school?", "¿Qué pasó en el colegio?"],
        ],
      },
    ],
    tip: "What's she like? pregunta cómo es; What does she like? pregunta qué le gusta.",
  },
  "b1-viajes": {
    intro: "El vocabulario de los viajes del B1: trayectos, alojamiento y avisos.",
    words: [
      ["journey", "viaje, trayecto", "The journey to the island takes an hour by ferry.", "El trayecto a la isla dura una hora en ferri."],
      ["trip", "escapada, excursión", "We went on a day trip to Toledo.", "Hicimos una excursión de un día a Toledo."],
      ["accommodation", "alojamiento (incontable)", "Accommodation in the city centre is expensive.", "El alojamiento en el centro es caro."],
      ["abroad", "al / en el extranjero", "Have you ever studied abroad?", "¿Has estudiado alguna vez en el extranjero?"],
      ["go sightseeing", "hacer turismo", "Let's go sightseeing after lunch.", "Vamos a hacer turismo después de comer."],
      ["departure / arrival", "salida / llegada", "Check the departure board.", "Mira el panel de salidas."],
      ["coach", "autocar", "The coach to the airport leaves every hour.", "El autocar al aeropuerto sale cada hora."],
      ["instead", "en su lugar", "There was no bus, so we walked instead.", "No había autobús, así que fuimos andando."],
    ],
    points: [
      {
        title: "Journey, trip y travel",
        text: "Journey es el trayecto de un sitio a otro; trip, una salida con vuelta; travel, viajar en general (verbo o idea).",
        examples: [
          ["How was your trip to Paris?", "¿Qué tal tu viaje a París?"],
          ["I love travelling by train.", "Me encanta viajar en tren."],
        ],
      },
      {
        title: "Palabras sin plural",
        text: "Accommodation, luggage, information y advice no llevan -s ni a. Para contar, se usa otra palabra: a piece of advice, a room.",
        examples: [
          ["The information on the website is wrong.", "La información de la web está mal."],
          ["We found a room in a small hotel.", "Encontramos una habitación en un hotel pequeño."],
        ],
      },
    ],
    tip: "Abroad nunca lleva preposición: go abroad, live abroad.",
  },
  "b1-trabajo-estudios": {
    intro: "Buscar trabajo, estudiar y hablar de exámenes.",
    words: [
      ["apply for", "solicitar, presentarse a", "He applied for three jobs last week.", "Se presentó a tres trabajos la semana pasada."],
      ["part-time / full-time", "a media jornada / a jornada completa", "My mum works full-time.", "Mi madre trabaja a jornada completa."],
      ["pass / fail", "aprobar / suspender", "Did you fail any subjects?", "¿Suspendiste alguna asignatura?"],
      ["colleague", "compañero de trabajo", "I had lunch with a colleague.", "Comí con un compañero de trabajo."],
      ["salary", "sueldo", "The salary isn't very high.", "El sueldo no es muy alto."],
      ["experience", "experiencia", "She has a lot of experience with children.", "Tiene mucha experiencia con niños."],
      ["strengths", "puntos fuertes", "Patience is one of his strengths.", "La paciencia es uno de sus puntos fuertes."],
      ["take an exam", "hacer un examen", "I'm taking my English exam in June.", "Me presento al examen de inglés en junio."],
    ],
    points: [
      {
        title: "Falsos amigos de clase",
        text: "Approve no es aprobar un examen (eso es pass): es dar el visto bueno. Y «hacer un examen» es take an exam, no make.",
        examples: [
          ["My parents approved of the plan.", "A mis padres les pareció bien el plan."],
          ["We're taking a test on Friday.", "El viernes tenemos un examen."],
        ],
      },
      {
        title: "Verbo + to o + -ing",
        text: "Decide, want, hope y plan llevan to + verbo; enjoy, finish, mind y practise llevan -ing.",
        examples: [
          ["I hope to work in a hospital.", "Espero trabajar en un hospital."],
          ["I don't mind working at weekends.", "No me importa trabajar los fines de semana."],
        ],
      },
    ],
    tip: "Make someone do (obligar) va sin to: They made me repeat it.",
  },
  "b1-salud": {
    intro: "Lesiones, médicos y hábitos sanos, con algunos falsos amigos.",
    words: [
      ["sprain", "torcerse", "I sprained my wrist playing volleyball.", "Me torcí la muñeca jugando al voleibol."],
      ["injury", "lesión", "He missed the season because of an injury.", "Se perdió la temporada por una lesión."],
      ["prescription", "receta médica", "Take this prescription to the chemist's.", "Lleva esta receta a la farmacia."],
      ["recover", "recuperarse", "She's recovering well after the accident.", "Se está recuperando bien después del accidente."],
      ["cut down on", "reducir", "Dad is cutting down on salt.", "Papá está tomando menos sal."],
      ["get fit", "ponerse en forma", "I want to get fit before the summer.", "Quiero ponerme en forma antes del verano."],
      ["a temperature", "fiebre", "The baby has got a temperature.", "El bebé tiene fiebre."],
      ["cough", "tos", "That cough sounds bad.", "Esa tos suena mal."],
    ],
    points: [
      {
        title: "Dar consejos",
        text: "Should, ought to y la fórmula If I were you, I'd… sirven para aconsejar.",
        examples: [
          ["You should drink more water.", "Deberías beber más agua."],
          ["If I were you, I wouldn't run today.", "Yo que tú hoy no correría."],
        ],
      },
      {
        title: "Lo que empezó antes y sigue",
        text: "El present perfect continuous (have been + -ing) cuenta algo que empezó en el pasado y sigue ahora.",
        examples: [
          ["I've been feeling sick since lunch.", "Me encuentro mal desde la comida."],
          ["She's been swimming for years.", "Lleva años nadando."],
        ],
      },
    ],
    tip: "Recipe es una receta de cocina; la del médico es prescription.",
  },
  "b1-medio-ambiente": {
    intro: "Hablar del planeta: contaminación, energía y qué podemos hacer.",
    words: [
      ["pollution", "contaminación", "Pollution makes the air hard to breathe.", "La contaminación hace que cueste respirar."],
      ["global warming", "calentamiento global", "Global warming is melting the ice.", "El calentamiento global está derritiendo el hielo."],
      ["renewable energy", "energía renovable", "Our school uses solar power.", "Nuestro colegio usa energía solar."],
      ["endangered", "en peligro de extinción", "Some whales are still endangered.", "Algunas ballenas siguen en peligro de extinción."],
      ["waste", "residuos; desperdiciar", "Don't waste electricity.", "No desperdicies electricidad."],
      ["save", "ahorrar", "LED bulbs save a lot of energy.", "Las bombillas LED ahorran mucha energía."],
      ["bin", "contenedor, papelera", "The paper goes in the blue bin.", "El papel va al contenedor azul."],
      ["instead of", "en vez de", "I take the bus instead of the car.", "Cojo el autobús en vez del coche."],
    ],
    points: [
      {
        title: "Primer condicional",
        text: "If + presente, will + verbo: para consecuencias probables.",
        examples: [
          ["If we recycle more, there will be less rubbish.", "Si reciclamos más, habrá menos basura."],
          ["The ice will melt if temperatures keep rising.", "El hielo se derretirá si las temperaturas siguen subiendo."],
        ],
      },
      {
        title: "Proponer soluciones",
        text: "We could…, Why don't we…? y instead of + -ing sirven para proponer.",
        examples: [
          ["Why don't we plant some trees?", "¿Por qué no plantamos árboles?"],
          ["We could share a car instead of driving alone.", "Podríamos compartir coche en vez de ir solos."],
        ],
      },
    ],
    tip: "Dangerous es peligroso; endangered, en peligro.",
  },
  "b1-tecnologia": {
    intro: "Móviles, apps y redes: cómo hablar de ellos y usarlos con cabeza.",
    words: [
      ["run out", "acabarse", "My data ran out on holiday.", "Se me acabaron los datos en las vacaciones."],
      ["charger", "cargador", "I left my charger at home.", "Me dejé el cargador en casa."],
      ["post", "publicar; publicación", "Think before you post.", "Piensa antes de publicar."],
      ["download", "descargar", "You can download the app for free.", "Puedes descargar la app gratis."],
      ["screen time", "tiempo de pantalla", "I try to limit my screen time.", "Intento limitar mi tiempo de pantalla."],
      ["reliable", "fiable", "Is this information reliable?", "¿Es fiable esta información?"],
      ["at least", "como mínimo", "Charge it for at least an hour.", "Cárgalo al menos una hora."],
      ["tap", "tocar (la pantalla)", "Tap the icon to open it.", "Toca el icono para abrirlo."],
    ],
    points: [
      {
        title: "La pasiva",
        text: "Be + participio, cuando importa lo que pasa más que quién lo hace. Con by se dice quién.",
        examples: [
          ["The first smartphone was sold in 1994.", "El primer smartphone se vendió en 1994."],
          ["This game was made by two students.", "Este juego lo hicieron dos estudiantes."],
        ],
      },
      {
        title: "On the phone, on the internet",
        text: "Con el teléfono, el ordenador, internet y las redes se usa on.",
        examples: [
          ["I saw it on social media.", "Lo vi en las redes sociales."],
          ["He's playing on the computer.", "Está jugando en el ordenador."],
        ],
      },
    ],
    tip: "Easy es adjetivo (it's easy) y easily, adverbio (you can do it easily).",
  },
  "b1-relaciones": {
    intro: "Amistades, familia y carácter: llevarse bien, enfadarse y hacer las paces.",
    words: [
      ["get on with", "llevarse bien con", "I get on well with my cousins.", "Me llevo bien con mis primos."],
      ["fall out with", "enfadarse con", "She fell out with her sister over a jumper.", "Se enfadó con su hermana por un jersey."],
      ["make up", "hacer las paces", "They argued, but they made up the next day.", "Discutieron, pero hicieron las paces al día siguiente."],
      ["rely on", "contar con", "You can rely on me.", "Puedes contar conmigo."],
      ["let someone down", "fallar a alguien", "I promised to help, and I won't let you down.", "Prometí ayudarte y no te fallaré."],
      ["generous / mean", "generoso / tacaño", "My uncle is very generous at Christmas.", "Mi tío es muy generoso en Navidad."],
      ["sensible", "sensato", "It's sensible to wear a helmet.", "Es sensato llevar casco."],
      ["upset", "disgustado; disgustar", "The news upset everyone.", "La noticia disgustó a todos."],
    ],
    points: [
      {
        title: "Each other y -selves",
        text: "Each other es «el uno al otro»; myself, yourself, ourselves… es «uno mismo».",
        examples: [
          ["We help each other with homework.", "Nos ayudamos con los deberes."],
          ["She taught herself to play the guitar.", "Aprendió a tocar la guitarra ella sola."],
        ],
      },
      {
        title: "Who, which y whose",
        text: "Who para personas, which para cosas y whose para decir de quién es algo (cuyo).",
        examples: [
          ["He's the boy whose brother plays for Betis.", "Es el chico cuyo hermano juega en el Betis."],
          ["That's the teacher who helped me.", "Esa es la profe que me ayudó."],
        ],
      },
    ],
    tip: "Sensible es sensato; sensible en español es sensitive.",
  },
  "b1-estilo-indirecto": {
    intro: "Contar lo que ha dicho o preguntado otra persona.",
    words: [
      ["say", "decir (algo)", "She said she was busy.", "Dijo que estaba ocupada."],
      ["tell", "decir (a alguien)", "He told us he was moving.", "Nos dijo que se mudaba."],
      ["ask", "preguntar, pedir", "They asked what my name was.", "Me preguntaron cómo me llamaba."],
      ["explain", "explicar", "Can you explain it to me?", "¿Me lo explicas?"],
      ["the next day", "al día siguiente", "He said he would call the next day.", "Dijo que llamaría al día siguiente."],
      ["the day before", "el día anterior", "She said she had seen him the day before.", "Dijo que lo había visto el día anterior."],
      ["whether", "si (en preguntas)", "I asked whether it was free.", "Pregunté si era gratis."],
      ["promise", "prometer", "She promised she would be careful.", "Prometió que tendría cuidado."],
    ],
    points: [
      {
        title: "Un paso atrás en el tiempo",
        text: "Al contarlo después, el presente pasa a pasado, will pasa a would y can, a could.",
        examples: [
          ["«I can swim» → He said he could swim.", "«Sé nadar» → Dijo que sabía nadar."],
          ["«We're leaving» → They said they were leaving.", "«Nos vamos» → Dijeron que se iban."],
        ],
      },
      {
        title: "Preguntas y órdenes",
        text: "Las preguntas van con orden normal (sin do ni did) y con if si son de sí o no. Las órdenes, con tell someone (not) to.",
        examples: [
          ["She asked me where I was going.", "Me preguntó adónde iba."],
          ["The coach told us to warm up.", "El entrenador nos dijo que calentáramos."],
        ],
      },
    ],
    tip: "Tell siempre lleva a quién: tell me, tell them. Say, no: say something.",
  },
  "b1-comparar-cuantificar": {
    intro: "Comparar con matices y decir cuánto hay de algo.",
    words: [
      ["not as… as", "no tan… como", "This test wasn't as hard as the last one.", "Este examen no fue tan difícil como el anterior."],
      ["far / much bigger", "mucho más…", "The new library is much bigger.", "La biblioteca nueva es mucho más grande."],
      ["a bit slower", "un poco más…", "Can you speak a bit slower?", "¿Puedes hablar un poco más despacio?"],
      ["the more…, the…", "cuanto más…, más…", "The more you read, the more you learn.", "Cuanto más lees, más aprendes."],
      ["few / little", "pocos / poco", "Few students knew the answer.", "Pocos alumnos sabían la respuesta."],
      ["hardly any", "casi ningún, casi nada", "There's hardly any bread left.", "Casi no queda pan."],
      ["plenty of", "de sobra", "We've got plenty of time.", "Tenemos tiempo de sobra."],
      ["too / enough", "demasiado / suficiente", "This coffee is too strong.", "Este café está demasiado cargado."],
    ],
    points: [
      {
        title: "Few y little, a few y a little",
        text: "Few con lo que se cuenta y little con lo que no. Sin a suenan negativos (poco); con a, positivos (algo de).",
        examples: [
          ["I've got a few friends in Madrid.", "Tengo algunos amigos en Madrid."],
          ["There's little hope now.", "Ahora hay poca esperanza."],
        ],
      },
      {
        title: "Too y enough",
        text: "Too va delante del adjetivo; enough, detrás del adjetivo y delante del nombre.",
        examples: [
          ["He isn't old enough to drive.", "No tiene edad para conducir."],
          ["We haven't got enough chairs.", "No tenemos sillas suficientes."],
        ],
      },
    ],
    tip: "Los adjetivos en -y cambian a -ier y -iest: easy, easier, the easiest.",
  },
  "b1-conectores": {
    intro: "Palabras para unir ideas: aunque, sin embargo, para, a menos que…",
    words: [
      ["although", "aunque", "Although he's young, he's very wise.", "Aunque es joven, es muy sensato."],
      ["despite", "a pesar de", "Despite the noise, I slept well.", "A pesar del ruido, dormí bien."],
      ["however", "sin embargo", "It's cheap. However, it isn't very good.", "Es barato. Sin embargo, no es muy bueno."],
      ["in order to", "para", "I got up early in order to study.", "Me levanté pronto para estudiar."],
      ["unless", "a menos que", "I won't go unless you come too.", "No iré a menos que vengas tú también."],
      ["apart from", "aparte de", "Apart from tennis, I play chess.", "Aparte del tenis, juego al ajedrez."],
      ["so", "así que", "The shop was closed, so we went home.", "La tienda estaba cerrada, así que nos fuimos a casa."],
      ["as well as", "además de", "She speaks French as well as English.", "Habla francés además de inglés."],
    ],
    points: [
      {
        title: "Although o despite",
        text: "Although va con una frase completa; despite, con un nombre o con -ing.",
        examples: [
          ["Although it was late, we kept playing.", "Aunque era tarde, seguimos jugando."],
          ["Despite feeling tired, she won.", "A pesar de estar cansada, ganó."],
        ],
      },
      {
        title: "However va entre dos frases",
        text: "However empieza una frase nueva y lleva coma detrás. But une dos ideas dentro de la misma frase.",
        examples: [
          ["I studied a lot. However, I failed.", "Estudié mucho. Sin embargo, suspendí."],
          ["I studied a lot, but I failed.", "Estudié mucho, pero suspendí."],
        ],
      },
    ],
    tip: "Unless ya es negativo: unless you hurry, no unless you don't hurry.",
  },
  "b1-preguntas-cortas": {
    intro: "Question tags, «yo también» y «yo tampoco», y preguntas educadas.",
    words: [
      ["…, isn't it?", "…, ¿verdad?", "The museum is free, isn't it?", "El museo es gratis, ¿verdad?"],
      ["…, did you?", "…, ¿verdad? (tras negativa)", "You didn't tell anyone, did you?", "No se lo dijiste a nadie, ¿verdad?"],
      ["So do I", "Yo también", "I like jazz. So do I.", "Me gusta el jazz. A mí también."],
      ["Neither do I", "Yo tampoco", "I don't eat meat. Neither do I.", "No como carne. Yo tampoco."],
      ["Could you tell me…?", "¿Me podría decir…?", "Could you tell me how much it costs?", "¿Me podría decir cuánto cuesta?"],
      ["Do you know…?", "¿Sabes…?", "Do you know where the toilets are?", "¿Sabes dónde están los servicios?"],
      ["I wonder…", "Me pregunto…", "I wonder why she left.", "Me pregunto por qué se fue."],
      ["…, shall we?", "…, ¿vale?", "Let's start, shall we?", "Empezamos, ¿vale?"],
    ],
    points: [
      {
        title: "Question tags",
        text: "Se repite el auxiliar al revés: si la frase es afirmativa, la tag es negativa, y al revés. Sin auxiliar, se usa do, does o did.",
        examples: [
          ["She plays the piano, doesn't she?", "Toca el piano, ¿no?"],
          ["They won't mind, will they?", "No les importará, ¿verdad?"],
        ],
      },
      {
        title: "Preguntas indirectas",
        text: "Detrás de Could you tell me…?, Do you know…? o I wonder… el orden es el de una frase normal, sin do ni did.",
        examples: [
          ["Do you know when the film ends?", "¿Sabes cuándo acaba la peli?"],
          ["Could you tell me where she works?", "¿Me podría decir dónde trabaja?"],
        ],
      },
    ],
    tip: "So y neither llevan el mismo auxiliar que la frase: I'm late. So am I. I haven't been. Neither have I.",
  },
  "b2-trabajo-dinero": {
    intro: "Hablar de trabajo, sueldos y gastos con el vocabulario del B2.",
    words: [
      ["afford", "permitirse (pagar)", "I can't afford a holiday this year.", "Este año no me puedo permitir unas vacaciones."],
      ["pay rise", "subida de sueldo", "She asked her boss for a pay rise.", "Le pidió a su jefa una subida de sueldo."],
      ["be laid off", "ser despedido (por recortes)", "Two hundred workers were laid off.", "Despidieron a doscientos trabajadores."],
      ["mortgage", "hipoteca", "They took out a mortgage to buy the flat.", "Pidieron una hipoteca para comprar el piso."],
      ["make ends meet", "llegar a fin de mes", "Many families struggle to make ends meet.", "Muchas familias tienen problemas para llegar a fin de mes."],
      ["cut costs", "recortar gastos", "The hotel cut costs by closing the gym.", "El hotel recortó gastos cerrando el gimnasio."],
      ["save up", "ahorrar (para algo)", "He's saving up for a motorbike.", "Está ahorrando para una moto."],
      ["self-employed", "autónomo", "My dad has been self-employed for years.", "Mi padre lleva años de autónomo."],
    ],
    points: [
      {
        title: "Phrasal verbs del dinero",
        text: "Pay off es terminar de pagar una deuda; pay back, devolver dinero prestado; save up, ahorrar para algo concreto.",
        examples: [
          ["I'll pay you back on Friday.", "Te lo devuelvo el viernes."],
          ["We finally paid off the loan.", "Por fin terminamos de pagar el préstamo."],
        ],
      },
      {
        title: "Present perfect con since y for",
        text: "Para algo que empezó en el pasado y sigue ahora: have been + since (desde un momento) o for (durante un tiempo).",
        examples: [
          ["She has worked here since 2019.", "Trabaja aquí desde 2019."],
          ["I've been unemployed for three months.", "Llevo tres meses en el paro."],
        ],
      },
    ],
    tip: "Afford va con can o could y casi siempre en negativa o pregunta: Can we afford it?",
  },
  "b2-viajes-cultura": {
    intro: "Viajar más allá del turismo: desconectar, otras culturas y consejos.",
    words: [
      ["get away from it all", "desconectar de todo", "We went to a tiny island to get away from it all.", "Fuimos a una isla pequeñita para desconectar de todo."],
      ["jet lag", "desfase horario", "It took me a week to get over the jet lag.", "Tardé una semana en recuperarme del desfase horario."],
      ["off the beaten track", "lejos de las rutas turísticas", "We stayed in a village off the beaten track.", "Nos alojamos en un pueblo apartado de las rutas turísticas."],
      ["culture shock", "choque cultural", "The food was the biggest culture shock.", "La comida fue el mayor choque cultural."],
      ["crowded", "abarrotado", "The beach gets very crowded in August.", "La playa se llena muchísimo en agosto."],
      ["local", "de la zona; un vecino del lugar", "Ask a local for the best restaurant.", "Pregúntale a alguien de allí por el mejor restaurante."],
      ["itinerary", "ruta, itinerario", "Our itinerary includes three cities.", "Nuestra ruta incluye tres ciudades."],
      ["breathtaking", "impresionante", "The view from the top was breathtaking.", "La vista desde arriba era impresionante."],
    ],
    points: [
      {
        title: "Would rather y it's worth",
        text: "Would rather va con el infinitivo sin to; it's worth, con -ing. Las dos sirven para dar preferencias y consejos.",
        examples: [
          ["I'd rather stay in a hostel.", "Prefiero quedarme en un albergue."],
          ["It's worth booking in advance.", "Merece la pena reservar con antelación."],
        ],
      },
      {
        title: "Pasado perfecto",
        text: "Had + participio cuenta lo que ya había pasado antes de otro momento del pasado.",
        examples: [
          ["When we arrived, the train had left.", "Cuando llegamos, el tren ya se había ido."],
          ["I had never seen snow before that trip.", "Nunca había visto la nieve antes de aquel viaje."],
        ],
      },
    ],
    tip: "Make sure sirve para dar consejos: Make sure you have travel insurance.",
  },
  "b2-medios-noticias": {
    intro: "Noticias, redes y cómo saber si algo es verdad.",
    words: [
      ["headline", "titular", "The headline was completely misleading.", "El titular era totalmente engañoso."],
      ["biased", "parcial, tendencioso", "I think that channel is biased.", "Creo que ese canal es tendencioso."],
      ["go viral", "hacerse viral", "Her dance video went viral overnight.", "Su vídeo bailando se hizo viral de la noche a la mañana."],
      ["fake news", "bulos, noticias falsas", "Fake news spreads faster than the truth.", "Los bulos se difunden más rápido que la verdad."],
      ["source", "fuente", "Journalists must protect their sources.", "Los periodistas deben proteger a sus fuentes."],
      ["coverage", "cobertura (informativa)", "The match had live coverage on TV.", "El partido tuvo cobertura en directo en la tele."],
      ["claim", "afirmar; afirmación", "He claims he's never met her.", "Afirma que no la ha visto nunca."],
      ["according to", "según", "According to the forecast, it'll snow.", "Según el pronóstico, va a nevar."],
    ],
    points: [
      {
        title: "Contar lo que dicen otros",
        text: "Claim, report y suggest van con that o con to + infinitivo. Según es according to, sin otra preposición.",
        examples: [
          ["The article claims that sugar is addictive.", "El artículo afirma que el azúcar crea adicción."],
          ["According to the police, nobody was hurt.", "Según la policía, no hubo heridos."],
        ],
      },
      {
        title: "Preposiciones que siempre acompañan",
        text: "Comment on, report on y focus on llevan on. Es una de las cosas que más se fijan en los exámenes.",
        examples: [
          ["She reported on the floods.", "Informó sobre las inundaciones."],
          ["The film focuses on two sisters.", "La película se centra en dos hermanas."],
        ],
      },
    ],
    tip: "Biased es el adjetivo; bias es el sustantivo: a biased article, political bias.",
  },
  "b2-ciencia-tecnologia": {
    intro: "Descubrimientos, investigación y tecnología, con pasivas y condicionales.",
    words: [
      ["carry out", "llevar a cabo", "They carried out a survey of 2,000 people.", "Hicieron una encuesta a 2.000 personas."],
      ["breakthrough", "gran avance", "It was a breakthrough in battery technology.", "Fue un gran avance en la tecnología de las baterías."],
      ["cutting-edge", "de vanguardia", "The lab has cutting-edge equipment.", "El laboratorio tiene equipos de vanguardia."],
      ["research", "investigación (incontable)", "She does research on climate.", "Investiga sobre el clima."],
      ["launch", "lanzar (un producto)", "The game will be launched in May.", "El juego saldrá a la venta en mayo."],
      ["device", "aparato, dispositivo", "Switch off all electronic devices.", "Apagad todos los aparatos electrónicos."],
      ["outdated", "anticuado", "This software is completely outdated.", "Este programa está totalmente anticuado."],
      ["findings", "resultados (de un estudio)", "The findings were published last week.", "Los resultados se publicaron la semana pasada."],
    ],
    points: [
      {
        title: "La pasiva en los textos científicos",
        text: "Cuando importa más lo que se hace que quién lo hace, se usa la pasiva, también en continuo: is being used, are being tested.",
        examples: [
          ["The samples are being analysed.", "Se están analizando las muestras."],
          ["The results will be shared next year.", "Los resultados se compartirán el año que viene."],
        ],
      },
      {
        title: "Tercer condicional",
        text: "If + had + participio, would have + participio: para imaginar un pasado distinto.",
        examples: [
          ["If she hadn't checked, she wouldn't have found the error.", "Si no lo hubiera comprobado, no habría encontrado el error."],
          ["We would have won if we had trained more.", "Habríamos ganado si hubiéramos entrenado más."],
        ],
      },
    ],
    tip: "Research no lleva -s ni a: some research, a piece of research.",
  },
  "b2-bienestar": {
    intro: "El estrés, el descanso y cómo cuidarse, con phrasal verbs y consejos.",
    words: [
      ["burn out", "quemarse, agotarse", "Nurses often burn out after years of night shifts.", "Las enfermeras acaban agotadas tras años de turnos de noche."],
      ["cope with", "sobrellevar, poder con", "How do you cope with so much pressure?", "¿Cómo llevas tanta presión?"],
      ["get over", "superar (algo malo)", "He never got over losing that final.", "Nunca superó perder aquella final."],
      ["work-life balance", "equilibrio entre trabajo y vida personal", "This job offers a good work-life balance.", "Este trabajo permite equilibrar bien el trabajo y la vida personal."],
      ["cut down on", "reducir (el consumo de)", "I'm cutting down on coffee.", "Estoy tomando menos café."],
      ["exhausted", "agotado", "I was exhausted after the move.", "Acabé agotado después de la mudanza."],
      ["unwind", "relajarse, desconectar", "Reading helps me unwind.", "Leer me ayuda a desconectar."],
      ["take a break", "tomarse un descanso", "Let's take a five-minute break.", "Tomémonos un descanso de cinco minutos."],
    ],
    points: [
      {
        title: "Should have para lamentar",
        text: "Should have + participio dice lo que habría sido mejor hacer; shouldn't have, lo que no tendrías que haber hecho.",
        examples: [
          ["I should have gone to bed earlier.", "Tendría que haberme acostado antes."],
          ["We shouldn't have eaten so much.", "No tendríamos que haber comido tanto."],
        ],
      },
      {
        title: "Is said to…",
        text: "Una pasiva para contar lo que se dice de algo sin decir quién lo dice: is said / thought / believed + to + infinitivo.",
        examples: [
          ["Green tea is believed to help concentration.", "Se cree que el té verde ayuda a concentrarse."],
          ["She is thought to be the best in her class.", "Se piensa que es la mejor de su clase."],
        ],
      },
    ],
    tip: "Para dar un consejo amable: Why don't you…? o It might help to…",
  },
  "b2-medio-ambiente": {
    intro: "El planeta con más detalle: causas, consecuencias y soluciones.",
    words: [
      ["carbon footprint", "huella de carbono", "Eating local food reduces your carbon footprint.", "Comer productos locales reduce tu huella de carbono."],
      ["phase out", "eliminar poco a poco", "Plastic bags are being phased out.", "Las bolsas de plástico se están eliminando poco a poco."],
      ["deforestation", "deforestación", "Deforestation leads to floods.", "La deforestación provoca inundaciones."],
      ["take action", "actuar, tomar medidas", "Governments must take action now.", "Los gobiernos deben tomar medidas ya."],
      ["sustainable", "sostenible", "We need a sustainable fishing industry.", "Necesitamos una pesca sostenible."],
      ["landfill", "vertedero", "Most of this plastic ends up in landfill.", "La mayor parte de este plástico acaba en el vertedero."],
      ["renewable", "renovable", "Solar power is a renewable energy.", "La energía solar es renovable."],
      ["habitat", "hábitat", "The bears are losing their habitat.", "Los osos están perdiendo su hábitat."],
    ],
    points: [
      {
        title: "The more…, the more…",
        text: "Dos comparativos seguidos dicen que una cosa crece con la otra. Con incontables se usa less; con plurales, fewer.",
        examples: [
          ["The more trees we plant, the cleaner the air.", "Cuantos más árboles plantemos, más limpio estará el aire."],
          ["The less we drive, the fewer accidents there are.", "Cuanto menos conducimos, menos accidentes hay."],
        ],
      },
      {
        title: "Unless y la inversión con had",
        text: "Unless es «a menos que» y ya es negativo. En registro formal, had al principio sustituye a if en el tercer condicional.",
        examples: [
          ["Unless it rains, the fields will dry up.", "A menos que llueva, los campos se secarán."],
          ["Had they known, they would have helped.", "Si lo hubieran sabido, habrían ayudado."],
        ],
      },
    ],
    tip: "Sustainable es «que se puede mantener»; sustained es «continuado»: sustained growth.",
  },
  "b2-colocaciones": {
    intro: "Palabras que van juntas en inglés, aunque en español usemos otro verbo.",
    words: [
      ["raise awareness", "concienciar", "The campaign raised awareness of the problem.", "La campaña concienció sobre el problema."],
      ["take advantage of", "aprovechar", "Take advantage of the sales.", "Aprovecha las rebajas."],
      ["pay attention", "prestar atención", "Pay attention to the road.", "Presta atención a la carretera."],
      ["make an impression", "causar una impresión", "She made a great impression on everyone.", "Causó una gran impresión a todo el mundo."],
      ["make a complaint", "poner una reclamación", "I made a complaint at reception.", "Puse una reclamación en recepción."],
      ["heavy rain", "lluvia fuerte", "Heavy rain is expected tonight.", "Se espera lluvia fuerte esta noche."],
      ["slight chance", "una pequeña posibilidad", "There's a slight chance we'll be late.", "Hay una pequeña posibilidad de que lleguemos tarde."],
      ["make up your mind", "decidirse", "Make up your mind, we're leaving!", "¡Decídete, que nos vamos!"],
    ],
    points: [
      {
        title: "Make o do",
        text: "Make suele ir con lo que se crea o produce (a mistake, a decision, a noise); do, con tareas y actividades (homework, the shopping, a favour).",
        examples: [
          ["Could you do me a favour?", "¿Me haces un favor?"],
          ["Try not to make any noise.", "Intenta no hacer ruido."],
        ],
      },
      {
        title: "Adjetivos que van con cada palabra",
        text: "El tráfico y la lluvia son heavy, el viento es strong y un error puede ser serious o big. Se aprenden por parejas.",
        examples: [
          ["There was heavy traffic on the way.", "Había mucho tráfico por el camino."],
          ["A strong wind blew the tent away.", "Un viento fuerte se llevó la tienda."],
        ],
      },
    ],
    tip: "Raise lleva objeto (raise your hand); rise, no (prices rise).",
  },
  "b2-modales-pasado": {
    intro: "Deducir, lamentar y criticar lo que pasó con modal + have + participio.",
    words: [
      ["must have", "seguro que (pasó)", "She must have forgotten.", "Seguro que se le ha olvidado."],
      ["can't have", "es imposible que (pasara)", "He can't have finished already.", "Es imposible que ya haya terminado."],
      ["might have", "puede que (pasara)", "They might have got lost.", "Puede que se hayan perdido."],
      ["could have", "podría haber", "You could have hurt yourself!", "¡Te podrías haber hecho daño!"],
      ["should have", "tendría que haber", "I should have listened to you.", "Tendría que haberte hecho caso."],
      ["needn't have", "no hacía falta (y se hizo)", "You needn't have waited for me.", "No hacía falta que me esperaras."],
      ["didn't need to", "no hacía falta (y no se hizo)", "I didn't need to pay, so I didn't.", "No tuve que pagar, así que no pagué."],
      ["blame", "echar la culpa", "Don't blame me, it wasn't my idea.", "No me eches la culpa, no fue idea mía."],
    ],
    points: [
      {
        title: "Deducciones sobre el pasado",
        text: "Must have es casi seguro que sí; can't have, casi seguro que no; might o could have, quizá.",
        examples: [
          ["The lights are off. They must have gone out.", "Las luces están apagadas. Seguro que han salido."],
          ["She can't have seen us, she didn't wave.", "No nos ha podido ver, no ha saludado."],
        ],
      },
      {
        title: "Needn't have o didn't need to",
        text: "Needn't have + participio: lo hiciste y no hacía falta. Didn't need to + infinitivo: no hacía falta, y normalmente no lo hiciste.",
        examples: [
          ["You needn't have cooked, I've already eaten.", "No hacía falta que cocinaras, ya he comido."],
          ["I didn't need to set an alarm. It was Sunday.", "No necesité poner alarma. Era domingo."],
        ],
      },
    ],
    tip: "Mustn't have no sirve para deducir: para decir que es imposible se usa can't have.",
  },
  "b2-causativa-relativos": {
    intro: "Mandar hacer algo (have something done) y unir frases con relativos.",
    words: [
      ["have something done", "hacer que te hagan algo", "We're having the kitchen painted.", "Nos están pintando la cocina."],
      ["get something done", "lo mismo, más informal", "I need to get my bike fixed.", "Tengo que llevar la bici a arreglar."],
      ["renew", "renovar", "I have to renew my ID card.", "Tengo que renovar el carné."],
      ["expire", "caducar", "My passport expires in June.", "Mi pasaporte caduca en junio."],
      ["who / which", "que (personas / cosas)", "The man who called is my uncle.", "El hombre que ha llamado es mi tío."],
      ["whose", "cuyo, de quien", "That's the girl whose dog bit me.", "Esa es la chica cuyo perro me mordió."],
      ["where", "donde", "This is the café where we met.", "Esta es la cafetería donde nos conocimos."],
      ["at the hairdresser's", "en la peluquería", "She's at the hairdresser's.", "Está en la peluquería."],
    ],
    points: [
      {
        title: "Have o get + objeto + participio",
        text: "Para algo que otra persona hace por ti, normalmente pagando: have your hair cut, get the car washed.",
        examples: [
          ["I had my eyes tested last week.", "Me revisaron la vista la semana pasada."],
          ["You should get that tooth checked.", "Deberías ir a que te miren esa muela."],
        ],
      },
      {
        title: "Relativas con comas",
        text: "Si la información es extra, va entre comas y no se puede usar that. Which puede referirse a toda la frase anterior.",
        examples: [
          ["My brother, who lives in Bilbao, is coming.", "Mi hermano, que vive en Bilbao, viene."],
          ["It rained all week, which ruined our plans.", "Llovió toda la semana, lo que nos fastidió los planes."],
        ],
      },
    ],
    tip: "What no sirve como relativo detrás de un nombre: the book which I read, no «the book what».",
  },
  "b2-conectores-formales": {
    intro: "Conectores para escribir redacciones y correos formales.",
    words: [
      ["nevertheless", "sin embargo, aun así", "It was risky. Nevertheless, they tried.", "Era arriesgado. Aun así, lo intentaron."],
      ["whereas", "mientras que", "I like tea, whereas my sister likes coffee.", "A mí me gusta el té, mientras que a mi hermana le gusta el café."],
      ["owing to", "debido a", "The flight was delayed owing to fog.", "El vuelo se retrasó debido a la niebla."],
      ["in spite of", "a pesar de", "In spite of the cold, we swam.", "A pesar del frío, nos bañamos."],
      ["furthermore", "además", "Furthermore, the rooms were clean.", "Además, las habitaciones estaban limpias."],
      ["provided that", "siempre que, con tal de que", "You can go provided that you're back by ten.", "Puedes ir siempre que vuelvas antes de las diez."],
      ["otherwise", "si no, de lo contrario", "Hurry up, otherwise we'll miss it.", "Date prisa, si no lo perderemos."],
      ["as a result", "como resultado", "He didn't study. As a result, he failed.", "No estudió. Como resultado, suspendió."],
    ],
    points: [
      {
        title: "Despite / in spite of o although",
        text: "Despite e in spite of van con un nombre o con -ing; although y even though, con una frase completa.",
        examples: [
          ["Despite the noise, I slept well.", "A pesar del ruido, dormí bien."],
          ["Although it was noisy, I slept well.", "Aunque había ruido, dormí bien."],
        ],
      },
      {
        title: "Conectores al principio de frase",
        text: "However, nevertheless, furthermore y as a result suelen abrir la frase y llevan coma detrás.",
        examples: [
          ["The film was long. However, it was never boring.", "La película era larga. Sin embargo, nunca aburría."],
          ["Prices rose. As a result, sales fell.", "Subieron los precios. Como resultado, bajaron las ventas."],
        ],
      },
    ],
    tip: "Due to y owing to van con un nombre: due to the rain, no «due to it rained».",
  },
  "b1-elegir-palabra": {
    intro: "Parejas de palabras que en español se parecen o se dicen igual y en inglés no.",
    words: [
      ["lend / borrow", "prestar / pedir prestado", "Could I borrow your bike?", "¿Me prestas la bici?"],
      ["miss", "perder (un transporte), echar de menos", "I miss my old friends.", "Echo de menos a mis viejos amigos."],
      ["lose", "perder (algo que tenías)", "Don't lose your keys again!", "¡No pierdas otra vez las llaves!"],
      ["boring / bored", "aburrido (que aburre / que se aburre)", "I'm bored. Let's go out.", "Me aburro. Vamos a salir."],
      ["advice", "consejo(s), incontable", "Can I give you a piece of advice?", "¿Te puedo dar un consejo?"],
      ["view", "vista (lo que se ve)", "My room has a view of the park.", "Mi habitación da al parque."],
      ["remind", "recordarle algo a alguien", "Remind me to call Grandma.", "Recuérdame que llame a la abuela."],
      ["call off", "suspender, cancelar", "They called off the concert.", "Suspendieron el concierto."],
    ],
    points: [
      {
        title: "Prestar: lend o borrow",
        text: "Lend es dar algo prestado (lend something to someone); borrow, cogerlo prestado (borrow something from someone).",
        examples: [
          ["My sister lent me her jacket.", "Mi hermana me prestó su chaqueta."],
          ["I borrowed some money from my dad.", "Le pedí dinero prestado a mi padre."],
        ],
      },
      {
        title: "Adjetivos en -ed y en -ing",
        text: "Con -ing se describe lo que provoca el sentimiento; con -ed, cómo se siente la persona: interesting / interested, tiring / tired.",
        examples: [
          ["The trip was tiring.", "El viaje fue agotador."],
          ["We were tired after the trip.", "Estábamos cansados después del viaje."],
        ],
      },
    ],
    tip: "Make y do también se eligen así: take a photo, make a mistake, do homework.",
  },
  "b1-completar-huecos": {
    intro: "Las palabras pequeñas que más se preguntan en el examen: preposiciones, cuantificadores y conectores.",
    words: [
      ["interested in", "interesado en", "Are you interested in art?", "¿Te interesa el arte?"],
      ["any / some", "algo de, ningún", "Have you got any brothers?", "¿Tienes hermanos?"],
      ["so / such", "tan / tan (con nombre)", "It's such a nice day!", "¡Qué día tan bonito!"],
      ["too", "demasiado", "The coffee is too hot.", "El café está demasiado caliente."],
      ["since / for", "desde / durante", "I've known her for ages.", "La conozco desde hace mucho."],
      ["although", "aunque", "Although it was late, we stayed.", "Aunque era tarde, nos quedamos."],
      ["neither… nor", "ni… ni", "Neither my mum nor my dad drives.", "Ni mi madre ni mi padre conducen."],
      ["as long as", "mientras, siempre que", "You can play as long as you're careful.", "Puedes jugar siempre que tengas cuidado."],
    ],
    points: [
      {
        title: "So o such",
        text: "So va con adjetivos o adverbios (so cold); such, con un nombre (such a cold day). Detrás puede ir that para el resultado.",
        examples: [
          ["The music was so loud that we left.", "La música estaba tan alta que nos fuimos."],
          ["It was such a long film!", "¡Fue una película larguísima!"],
        ],
      },
      {
        title: "Since o for",
        text: "Since va con un momento (since Monday, since 2020); for, con un tiempo (for two days, for a year).",
        examples: [
          ["She's been here since nine o'clock.", "Está aquí desde las nueve."],
          ["We waited for an hour.", "Esperamos una hora."],
        ],
      },
    ],
    tip: "Para el superlativo largo, the most: the most beautiful, the most difficult.",
  },
  "b1-avisos-mensajes": {
    intro: "Carteles, notas y mensajes cortos: entender qué te piden y qué cambia.",
    words: [
      ["out of order", "no funciona, averiado", "The ticket machine is out of order.", "La máquina de billetes no funciona."],
      ["refund", "devolución (del dinero)", "Can I have a refund?", "¿Me pueden devolver el dinero?"],
      ["receipt", "tique, recibo", "Keep your receipt.", "Guarda el tique."],
      ["due", "previsto; que hay que entregar", "The homework is due on Monday.", "Los deberes son para el lunes."],
      ["hardly", "casi no", "I hardly know him.", "Casi no lo conozco."],
      ["staff only", "solo personal", "This door is for staff only.", "Esta puerta es solo para el personal."],
      ["until", "hasta", "The shop is closed until Tuesday.", "La tienda está cerrada hasta el martes."],
      ["must / mustn't", "hay que / está prohibido", "Visitors must sign in.", "Los visitantes tienen que registrarse."],
    ],
    points: [
      {
        title: "Lee la idea, no solo las palabras",
        text: "La respuesta correcta suele decir lo mismo con otras palabras. Desconfía de la opción que repite palabras del cartel.",
        examples: [
          ["No entry after 10 p.m. → You can't go in late at night.", "Prohibido entrar después de las 22 h → No puedes entrar tarde."],
          ["Tickets available online only. → You can't buy them at the door.", "Entradas solo por internet → No se venden en la puerta."],
        ],
      },
      {
        title: "Cuidado con las horas y los cambios",
        text: "Muchos mensajes cambian un plan: una hora, un lugar o un día. Haz la cuenta antes de elegir.",
        examples: [
          ["The bus leaves at 9, not 9.30.", "El autobús sale a las 9, no a las 9 y media."],
          ["The meeting is in the library this week only.", "La reunión es en la biblioteca solo esta semana."],
        ],
      },
    ],
    tip: "Las notas omiten palabras: «Back in 5 min» es «I'll be back in five minutes».",
  },
  "b1-present-perfect": {
    intro: "Cuándo decir I have done y cuándo I did.",
    words: [
      ["ever", "alguna vez (en preguntas)", "Have you ever been to Rome?", "¿Has estado alguna vez en Roma?"],
      ["never", "nunca", "I've never tried skiing.", "Nunca he probado a esquiar."],
      ["already", "ya", "We've already eaten.", "Ya hemos comido."],
      ["yet", "ya (pregunta), todavía (negativa)", "Has the bus arrived yet?", "¿Ha llegado ya el autobús?"],
      ["just", "acabar de", "He's just left.", "Se acaba de ir."],
      ["been / gone", "ido y vuelto / ido (y sigue allí)", "They've been to the beach.", "Han ido a la playa (y ya han vuelto)."],
      ["how long", "cuánto tiempo", "How long have you lived here?", "¿Cuánto tiempo llevas viviendo aquí?"],
      ["ago", "hace (tiempo), con pasado", "I met her three years ago.", "La conocí hace tres años."],
    ],
    points: [
      {
        title: "Present perfect o pasado simple",
        text: "Si dices cuándo (yesterday, last week, in 2020, ago), va en pasado simple. Si no importa cuándo o sigue ahora, present perfect.",
        examples: [
          ["I've lost my phone.", "He perdido el móvil."],
          ["I lost my phone on Saturday.", "Perdí el móvil el sábado."],
        ],
      },
      {
        title: "Lo que empezó y sigue",
        text: "Con how long, for y since se usa el present perfect, no el presente: I've known her, no «I know her for».",
        examples: [
          ["We've had this car for ten years.", "Tenemos este coche desde hace diez años."],
          ["She's been ill since Monday.", "Está enferma desde el lunes."],
        ],
      },
    ],
    tip: "Already va en medio de la frase; yet, al final.",
  },
  "b1-futuro-condicionales": {
    intro: "Will, going to y los condicionales: hablar de planes, predicciones y posibilidades.",
    words: [
      ["will", "decisión del momento, predicción", "It's cold. I'll close the window.", "Hace frío. Cierro la ventana."],
      ["be going to", "plan o algo que se ve venir", "We're going to paint the kitchen.", "Vamos a pintar la cocina."],
      ["if", "si", "If you're hungry, eat something.", "Si tienes hambre, come algo."],
      ["unless", "a menos que", "I won't go unless it's sunny.", "No iré a menos que haga sol."],
      ["when", "cuando", "Text me when you arrive.", "Mándame un mensaje cuando llegues."],
      ["as soon as", "en cuanto", "I'll tell you as soon as I know.", "Te lo digo en cuanto lo sepa."],
      ["I'd", "yo + would", "I'd buy a boat.", "Me compraría un barco."],
      ["probably", "probablemente", "She'll probably be late.", "Seguramente llegará tarde."],
    ],
    points: [
      {
        title: "Primer y segundo condicional",
        text: "If + presente, will: algo posible. If + pasado, would: algo imaginado o poco probable. Detrás de if no va will ni would.",
        examples: [
          ["If you study, you'll pass.", "Si estudias, aprobarás."],
          ["If I had a dog, I'd call it Max.", "Si tuviera un perro, lo llamaría Max."],
        ],
      },
      {
        title: "When y as soon as con futuro",
        text: "Hablando del futuro, detrás de when, as soon as o before va el presente, no will.",
        examples: [
          ["We'll have dinner when Dad gets back.", "Cenaremos cuando vuelva papá."],
          ["Call me before you leave.", "Llámame antes de irte."],
        ],
      },
    ],
    tip: "Con verdades generales (el agua hierve a 100 grados), if + presente, presente.",
  },
  "b1-modales": {
    intro: "Obligación, consejo, posibilidad y deducción con los verbos modales.",
    words: [
      ["must", "tener que (norma u obligación)", "Passengers must show their tickets.", "Los pasajeros tienen que enseñar el billete."],
      ["mustn't", "estar prohibido", "You mustn't run by the pool.", "No se puede correr junto a la piscina."],
      ["don't have to", "no hace falta", "You don't have to come if you're busy.", "No hace falta que vengas si estás ocupado."],
      ["should", "deberías (consejo)", "You should drink more water.", "Deberías beber más agua."],
      ["could", "podía, sabía (pasado)", "I could read when I was five.", "Sabía leer con cinco años."],
      ["may", "poder (permiso formal), quizá", "May I sit here?", "¿Me puedo sentar aquí?"],
      ["can't", "es imposible que", "That can't be true!", "¡No puede ser verdad!"],
      ["be allowed to", "tener permiso para", "We aren't allowed to use phones in class.", "No nos dejan usar el móvil en clase."],
    ],
    points: [
      {
        title: "Mustn't o don't have to",
        text: "Mustn't prohíbe; don't have to dice que no es necesario, pero puedes hacerlo si quieres.",
        examples: [
          ["You mustn't touch the paintings.", "Está prohibido tocar los cuadros."],
          ["You don't have to pay. It's free.", "No hace falta pagar. Es gratis."],
        ],
      },
      {
        title: "Deducir: must y can't",
        text: "Must es «seguro que sí»; can't, «seguro que no». Para deducir no se usa mustn't.",
        examples: [
          ["He must be tired. He's been running all day.", "Seguro que está cansado. Lleva todo el día corriendo."],
          ["It can't be midnight already!", "¡No puede ser ya medianoche!"],
        ],
      },
    ],
    tip: "Detrás de un modal, el verbo va sin to: should go, no «should to go».",
  },
  "b1-pasiva-relativos": {
    intro: "La pasiva para lo que se hace o se hizo, y los relativos para unir frases.",
    words: [
      ["is made", "se hace, está hecho", "Paper is made from wood.", "El papel se hace con madera."],
      ["was built", "se construyó", "The castle was built in the 12th century.", "El castillo se construyó en el siglo XII."],
      ["has been stolen", "ha sido robado", "Her purse has been stolen.", "Le han robado el monedero."],
      ["by", "por (quién lo hizo)", "The song was written by two friends.", "La canción la escribieron dos amigos."],
      ["who", "que (personas)", "I've got a friend who speaks Chinese.", "Tengo un amigo que habla chino."],
      ["which / that", "que (cosas)", "Is this the bus that goes to the station?", "¿Es este el autobús que va a la estación?"],
      ["whose", "cuyo, de quien", "I met a man whose dog can dance.", "Conocí a un hombre cuyo perro baila."],
      ["where", "donde", "That's the hospital where I was born.", "Ese es el hospital donde nací."],
    ],
    points: [
      {
        title: "Cómo se forma la pasiva",
        text: "Be en el tiempo que toque + participio. Se usa cuando importa más lo que pasa que quién lo hace.",
        examples: [
          ["The rooms are cleaned every day.", "Las habitaciones se limpian todos los días."],
          ["The match was cancelled.", "Se suspendió el partido."],
        ],
      },
      {
        title: "Who, which, whose y where",
        text: "Who para personas, which para cosas (that sirve para las dos), whose para lo que es de alguien y where para lugares. El relativo sustituye a it o him: no se repiten.",
        examples: [
          ["The jacket which I wanted was sold out.", "La chaqueta que quería estaba agotada."],
          ["She's the teacher whose class I love.", "Es la profe cuya clase me encanta."],
        ],
      },
    ],
    tip: "Who's es who is; whose es «cuyo». Suenan igual.",
  },
  "b1-verbos": {
    intro: "Qué va detrás de cada verbo: -ing o to + infinitivo, y otras estructuras del B1.",
    words: [
      ["enjoy doing", "disfrutar de", "I enjoy cooking for my friends.", "Me gusta cocinar para mis amigos."],
      ["decide to do", "decidir", "They decided to move to Valencia.", "Decidieron mudarse a Valencia."],
      ["used to", "solía", "I used to have long hair.", "Antes tenía el pelo largo."],
      ["was / were doing", "estaba haciendo", "We were having dinner when you called.", "Estábamos cenando cuando llamaste."],
      ["thank you for doing", "gracias por", "Thank you for waiting.", "Gracias por esperar."],
      ["tell someone (not) to", "decirle a alguien que (no) haga algo", "Mum told me to tidy my room.", "Mi madre me dijo que ordenara mi cuarto."],
      ["stop doing", "dejar de", "Stop talking, please.", "Dejad de hablar, por favor."],
      ["want to do", "querer", "I want to learn the guitar.", "Quiero aprender a tocar la guitarra."],
    ],
    points: [
      {
        title: "-ing o to",
        text: "Enjoy, finish, mind y stop van con -ing; want, decide, hope y plan, con to. Detrás de una preposición siempre va -ing.",
        examples: [
          ["Have you finished reading the book?", "¿Has terminado de leer el libro?"],
          ["She hopes to win a medal.", "Espera ganar una medalla."],
        ],
      },
      {
        title: "Used to y el pasado continuo",
        text: "Used to cuenta costumbres del pasado que ya no se tienen. Was + -ing cuenta lo que estaba pasando cuando ocurrió otra cosa.",
        examples: [
          ["We used to go camping every summer.", "Íbamos de acampada todos los veranos."],
          ["It was snowing when we left.", "Estaba nevando cuando salimos."],
        ],
      },
    ],
    tip: "En el estilo indirecto, el tiempo da un paso atrás: «I'm tired» → she said she was tired.",
  },
  "b2-elegir-palabra": {
    intro: "Colocaciones, palabras parecidas y conectores: lo más difícil de la Parte 1 del B2 First.",
    words: [
      ["take effect", "entrar en vigor", "The new rules take effect today.", "Las normas nuevas entran en vigor hoy."],
      ["sense of humour", "sentido del humor", "He's got a great sense of humour.", "Tiene muy buen sentido del humor."],
      ["sharply", "bruscamente, mucho", "Temperatures dropped sharply at night.", "Las temperaturas bajaron mucho por la noche."],
      ["sensitive / sensible", "sensible / sensato", "Be sensible and wear a helmet.", "Sé sensato y ponte el casco."],
      ["draw attention to", "llamar la atención sobre", "The report draws attention to the problem.", "El informe llama la atención sobre el problema."],
      ["in case", "por si", "Bring a jumper in case it gets cold.", "Trae un jersey por si hace frío."],
      ["make a decision", "tomar una decisión", "It was a hard decision to make.", "Fue una decisión difícil."],
      ["despite", "a pesar de", "Despite his injury, he played.", "A pesar de la lesión, jugó."],
    ],
    points: [
      {
        title: "Falsos amigos frecuentes",
        text: "Sensible es sensato; sensitive, sensible. Actual es real; actually, en realidad. Eventually es al final.",
        examples: [
          ["She's very sensitive to criticism.", "Es muy sensible a las críticas."],
          ["Eventually, we found the hotel.", "Al final encontramos el hotel."],
        ],
      },
      {
        title: "In case, unless y as long as",
        text: "In case es «por si acaso»; unless, «a menos que»; as long as, «siempre que». No se pueden cambiar entre sí.",
        examples: [
          ["Write it down in case you forget.", "Apúntalo por si se te olvida."],
          ["We'll go unless it snows.", "Iremos a menos que nieve."],
        ],
      },
    ],
    tip: "Despite va con un nombre o -ing; although, con una frase entera.",
  },
  "b2-completar-huecos": {
    intro: "La Parte 2 del B2 First: una palabra en cada hueco, casi siempre gramatical.",
    words: [
      ["as if", "como si", "He acts as if he owned the place.", "Se comporta como si fuera el dueño."],
      ["be worth doing", "merecer la pena", "The museum is worth visiting.", "Merece la pena visitar el museo."],
      ["far / much more", "mucho más", "This one is much cheaper.", "Este es mucho más barato."],
      ["would rather", "preferiría", "I'd rather walk.", "Prefiero ir andando."],
      ["not only… but also", "no solo… sino también", "She not only sings but also dances.", "No solo canta, sino que también baila."],
      ["look forward to", "tener ganas de", "We're looking forward to the holidays.", "Tenemos ganas de que lleguen las vacaciones."],
      ["it's high time", "ya va siendo hora de", "It's high time you got a job.", "Ya va siendo hora de que te busques trabajo."],
      ["who / which", "que (en relativas con comas)", "Madrid, which is the capital, is huge.", "Madrid, que es la capital, es enorme."],
    ],
    points: [
      {
        title: "Not only con inversión",
        text: "Si la frase empieza por not only, el auxiliar va antes del sujeto, como en una pregunta.",
        examples: [
          ["Not only did she win, but she also broke the record.", "No solo ganó, sino que además batió el récord."],
          ["Not only is it cheap, but it's also fast.", "No solo es barato, sino que también es rápido."],
        ],
      },
      {
        title: "To + -ing",
        text: "En look forward to, be used to y object to, to es preposición: detrás va -ing.",
        examples: [
          ["I look forward to hearing from you.", "Quedo a la espera de su respuesta."],
          ["She's used to working at night.", "Está acostumbrada a trabajar de noche."],
        ],
      },
    ],
    tip: "It's high time va con pasado aunque hable del presente: it's time we left.",
  },
  "b2-formar-palabras": {
    intro: "La Parte 3 del B2 First: formar la palabra que falta a partir de otra.",
    words: [
      ["kindness", "amabilidad (kind + -ness)", "Thank you for your kindness.", "Gracias por tu amabilidad."],
      ["careless", "descuidado (care + -less)", "It was a careless mistake.", "Fue un error por descuido."],
      ["information", "información (inform + -ation)", "We need more information.", "Necesitamos más información."],
      ["ability", "capacidad (able + -ity)", "She has the ability to lead.", "Tiene capacidad de liderazgo."],
      ["impossible", "imposible (im- + possible)", "Nothing is impossible.", "Nada es imposible."],
      ["length", "longitud (long + -th)", "What's the length of the pool?", "¿Cuánto mide de largo la piscina?"],
      ["quickly", "rápidamente (quick + -ly)", "She quickly closed the door.", "Cerró la puerta rápidamente."],
      ["historic / historical", "histórico (importante / del pasado)", "It was a historic win.", "Fue una victoria histórica."],
    ],
    points: [
      {
        title: "Mira qué tipo de palabra falta",
        text: "Detrás de the o a suele ir un nombre; detrás de be o antes de un nombre, un adjetivo; con un verbo, un adverbio. Fíjate también en si la frase pide algo negativo o plural.",
        examples: [
          ["She showed great patience.", "Mostró mucha paciencia."],
          ["The instructions were unclear.", "Las instrucciones no estaban claras."],
        ],
      },
      {
        title: "Prefijos negativos",
        text: "Im- va delante de p y m (impolite), ir- delante de r (irregular), il- delante de l (illegal). Dis- y un- son los más comunes.",
        examples: [
          ["It's illegal to park here.", "Es ilegal aparcar aquí."],
          ["He was dishonest with us.", "No fue sincero con nosotros."],
        ],
      },
    ],
    tip: "Revisa la ortografía: happy pierde la y (happiness) y argue pierde la e (argument).",
  },
  "b2-transformar-frases": {
    intro: "La Parte 4 del B2 First: decir lo mismo con otra estructura y la palabra que te dan.",
    words: [
      ["have been doing", "llevar haciendo", "I've been waiting for twenty minutes.", "Llevo veinte minutos esperando."],
      ["needn't", "no hace falta", "You needn't bring anything.", "No hace falta que traigas nada."],
      ["(not) enough", "(no) lo bastante", "He isn't old enough to drive.", "No tiene edad para conducir."],
      ["regret doing", "arrepentirse de", "I regret not going to the party.", "Me arrepiento de no haber ido a la fiesta."],
      ["accuse someone of", "acusar a alguien de", "They accused him of cheating.", "Le acusaron de hacer trampa."],
      ["such a", "tan (con nombre)", "It was such a funny joke.", "Fue un chiste tan gracioso…"],
      ["have something done", "que te hagan algo", "We had the windows cleaned.", "Nos limpiaron las ventanas."],
      ["if… had done", "tercer condicional", "If we had left earlier, we'd have caught it.", "Si hubiéramos salido antes, lo habríamos cogido."],
    ],
    points: [
      {
        title: "Cómo resolverlas",
        text: "Busca qué estructura pide la palabra (regret → -ing, accuse → of + -ing) y mantén el significado. Son de 2 a 5 palabras y la palabra dada no se cambia.",
        examples: [
          ["It's a pity I didn't study. → I regret not studying.", "Qué pena no haber estudiado → Me arrepiento de no haber estudiado."],
          ["The film was too long for me. → The film wasn't short enough for me.", "La peli era demasiado larga para mí → La peli no era lo bastante corta para mí."],
        ],
      },
      {
        title: "Too y enough",
        text: "Too va antes del adjetivo; enough, después. Si cambias uno por otro, el adjetivo pasa a ser el contrario.",
        examples: [
          ["The water was too cold to swim.", "El agua estaba demasiado fría para bañarse."],
          ["The water wasn't warm enough to swim.", "El agua no estaba lo bastante caliente para bañarse."],
        ],
      },
    ],
    tip: "Las contracciones cuentan como dos palabras: wasn't son was not.",
  },
  "b2-phrasal-verbs": {
    intro: "Los phrasal verbs más frecuentes del B2: verbo + partícula con un significado nuevo.",
    words: [
      ["run out of", "quedarse sin", "We've run out of bread.", "Nos hemos quedado sin pan."],
      ["give up", "dejar (un hábito), rendirse", "Don't give up now!", "¡No te rindas ahora!"],
      ["put up with", "aguantar", "I won't put up with this any more.", "No pienso aguantar esto más."],
      ["put off", "aplazar", "Stop putting off your homework.", "Deja de aplazar los deberes."],
      ["take after", "parecerse a (un familiar)", "He takes after his dad.", "Se parece a su padre."],
      ["look after", "cuidar de", "Who looks after your grandma?", "¿Quién cuida de tu abuela?"],
      ["turn down", "rechazar; bajar (el volumen)", "Turn the music down, please.", "Baja la música, por favor."],
      ["come across", "encontrarse con (por casualidad)", "I came across a great café.", "Me encontré con una cafetería genial."],
    ],
    points: [
      {
        title: "Separables o no",
        text: "Muchos se pueden separar con el objeto en medio (turn it down, put it off). Si el objeto es un pronombre, va en medio obligatoriamente. Otros, como look after, no se separan nunca.",
        examples: [
          ["They put the match off.", "Aplazaron el partido."],
          ["She looks after them well.", "Los cuida bien."],
        ],
      },
      {
        title: "Con tres palabras",
        text: "Run out of, put up with y look forward to llevan dos partículas y no se separan.",
        examples: [
          ["My phone has run out of battery.", "Al móvil se le ha acabado la batería."],
          ["How do you put up with him?", "¿Cómo lo aguantas?"],
        ],
      },
    ],
    tip: "Aprende cada phrasal verb con una frase de ejemplo, no suelto.",
  },
  "b2-condicionales-deseos": {
    intro: "Tercer condicional, condicionales mixtos, wish e if only.",
    words: [
      ["if… had done", "si hubiera…", "If I had seen you, I'd have said hello.", "Si te hubiera visto, te habría saludado."],
      ["would have done", "habría…", "We would have helped you.", "Te habríamos ayudado."],
      ["I wish I did", "ojalá (presente)", "I wish I lived by the sea.", "Ojalá viviera junto al mar."],
      ["I wish I had done", "ojalá (pasado)", "I wish I had brought a coat.", "Ojalá me hubiera traído un abrigo."],
      ["I wish you would", "ojalá (queja)", "I wish it would stop raining.", "Ojalá dejara de llover."],
      ["if only", "ojalá (más fuerte)", "If only I knew the answer!", "¡Ojalá supiera la respuesta!"],
      ["provided that", "siempre que", "I'll come provided that you drive.", "Vendré siempre que conduzcas tú."],
      ["should have", "tendría que haber", "You should have asked me.", "Me lo tendrías que haber preguntado."],
    ],
    points: [
      {
        title: "Condicionales mixtos",
        text: "Mezclan tiempos: un pasado que cambia el presente (If I had saved, I would be rich now) o un presente que cambia el pasado.",
        examples: [
          ["If I had gone to bed earlier, I wouldn't be so tired now.", "Si me hubiera acostado antes, ahora no estaría tan cansado."],
          ["If she were braver, she would have said something.", "Si fuera más valiente, habría dicho algo."],
        ],
      },
      {
        title: "Wish: un paso atrás",
        text: "Para el presente, wish + pasado; para el pasado, wish + had + participio; para quejarte de lo que hace otro, wish + would.",
        examples: [
          ["I wish I had a bigger room.", "Ojalá tuviera una habitación más grande."],
          ["I wish he would listen.", "Ojalá escuchara."],
        ],
      },
    ],
    tip: "Con I y wish en presente se puede usar were: I wish I were taller.",
  },
  "b2-estilo-indirecto-pasivas": {
    intro: "Contar lo que dijo alguien y las pasivas más avanzadas del B2.",
    words: [
      ["ask if / whether", "preguntar si", "He asked whether the shop was open.", "Preguntó si la tienda estaba abierta."],
      ["suggest doing", "proponer", "She suggested meeting at six.", "Propuso quedar a las seis."],
      ["deny doing", "negar", "He denied breaking the vase.", "Negó haber roto el jarrón."],
      ["refuse to do", "negarse a", "She refused to answer.", "Se negó a contestar."],
      ["is being done", "se está…", "The road is being repaired.", "Están arreglando la carretera."],
      ["is said to", "se dice que", "The hotel is said to be haunted.", "Se dice que el hotel está encantado."],
      ["give out", "repartir", "They're giving out free samples.", "Están repartiendo muestras gratis."],
      ["have something done", "que te hagan algo", "I had my bike stolen.", "Me robaron la bici."],
    ],
    points: [
      {
        title: "Preguntas indirectas",
        text: "En estilo indirecto, la pregunta pierde el orden de pregunta y el do. Sin palabra interrogativa, se usa if o whether.",
        examples: [
          ["“What time is it?” → She asked what time it was.", "«¿Qué hora es?» → Preguntó qué hora era."],
          ["“Are you OK?” → He asked if I was OK.", "«¿Estás bien?» → Me preguntó si estaba bien."],
        ],
      },
      {
        title: "Verbos para contar",
        text: "En vez de say, el B2 usa verbos que resumen: suggest, deny, admit y recommend llevan -ing; refuse, agree y promise, to.",
        examples: [
          ["He admitted eating the last biscuit.", "Admitió haberse comido la última galleta."],
          ["They promised to call.", "Prometieron llamar."],
        ],
      },
    ],
    tip: "Suggest no va con to: suggest going, o suggest that we go.",
  },
  "b2-tiempos-deducciones": {
    intro: "Los tiempos verbales del B2 y cómo deducir lo que pasó.",
    words: [
      ["had done", "había…", "The shop had closed when we arrived.", "La tienda ya había cerrado cuando llegamos."],
      ["will have done", "habrá…", "By Friday I'll have finished.", "Para el viernes habré terminado."],
      ["will be doing", "estará haciendo", "At ten I'll be sleeping.", "A las diez estaré durmiendo."],
      ["have been doing", "llevar haciendo", "Have you been crying?", "¿Has estado llorando?"],
      ["must have", "seguro que", "They must have left early.", "Seguro que se fueron pronto."],
      ["can't have", "es imposible que", "She can't have heard me.", "Es imposible que me haya oído."],
      ["might have", "puede que", "I might have left it on the bus.", "Puede que me lo haya dejado en el autobús."],
      ["be used to doing", "estar acostumbrado a", "I'm used to getting up early.", "Estoy acostumbrado a madrugar."],
    ],
    points: [
      {
        title: "Futuros del B2",
        text: "Will be + -ing es lo que estará pasando en un momento; will have + participio, lo que ya habrá terminado para entonces (by…).",
        examples: [
          ["Don't call at nine. We'll be having dinner.", "No llames a las nueve. Estaremos cenando."],
          ["By 2030, they will have built the new line.", "Para 2030 habrán construido la línea nueva."],
        ],
      },
      {
        title: "Present perfect continuo",
        text: "Have been + -ing cuenta una actividad que acaba de terminar y deja huella, o que sigue hasta ahora.",
        examples: [
          ["Your eyes are red. Have you been swimming?", "Tienes los ojos rojos. ¿Has estado nadando?"],
          ["We've been walking for hours.", "Llevamos horas andando."],
        ],
      },
    ],
    tip: "Used to + infinitivo es «solía»; be used to + -ing, «estar acostumbrado a».",
  },
  "pri-numeros": {
    intro: "Contar hasta cien, decir en qué orden van las cosas y dar un número de teléfono.",
    words: [
      ["thirteen / thirty", "trece / treinta", "I've got thirteen marbles.", "Tengo trece canicas."],
      ["forty", "cuarenta", "There are forty chairs.", "Hay cuarenta sillas."],
      ["a hundred", "cien", "A hundred is a big number.", "Cien es un número grande."],
      ["first", "primero", "Monday is the first day of the week.", "El lunes es el primer día de la semana."],
      ["second", "segundo", "My house is the second on the left.", "Mi casa es la segunda a la izquierda."],
      ["third", "tercero", "It's my third try!", "¡Es mi tercer intento!"],
      ["plus / minus", "más / menos", "Ten minus two is eight.", "Diez menos dos son ocho."],
      ["how many", "cuántos", "How many pens are there?", "¿Cuántos bolis hay?"],
    ],
    points: [
      {
        title: "-teen y -ty",
        text: "Del 13 al 19 acaban en -teen y suenan fuerte al final. Las decenas acaban en -ty y suenan fuerte al principio.",
        examples: [
          ["fourteen, fifteen, sixteen", "catorce, quince, dieciséis"],
          ["sixty, seventy, eighty", "sesenta, setenta, ochenta"],
        ],
      },
      {
        title: "Números con guion",
        text: "Del 21 al 99, la decena y la unidad van unidas con un guion.",
        examples: [
          ["Grandad is eighty-one.", "El abuelo tiene ochenta y uno."],
          ["There are thirty-six pages.", "Hay treinta y seis páginas."],
        ],
      },
    ],
    tip: "En los teléfonos, el cero se dice «oh»: oh-nine-one.",
  },
  "pri-acciones": {
    intro: "Verbos para moverse, jugar y dar órdenes.",
    words: [
      ["jump", "saltar", "Kangaroos jump very far.", "Los canguros saltan muy lejos."],
      ["run", "correr", "I can run fast.", "Sé correr rápido."],
      ["clap", "dar palmas", "Clap with me!", "¡Da palmas conmigo!"],
      ["throw", "lanzar", "Throw me the ball!", "¡Lánzame la pelota!"],
      ["catch", "coger (al vuelo)", "Can you catch it?", "¿La puedes coger?"],
      ["climb", "trepar", "Monkeys climb trees.", "Los monos trepan a los árboles."],
      ["turn around", "darse la vuelta", "Turn around and smile!", "¡Date la vuelta y sonríe!"],
      ["stop", "parar", "Stop at the line.", "Para en la raya."],
    ],
    points: [
      {
        title: "Órdenes",
        text: "Para dar una orden se usa el verbo tal cual. Para prohibir, don't delante.",
        examples: [
          ["Stand up and touch your toes.", "Ponte de pie y tócate los pies."],
          ["Don't shout, please.", "No grites, por favor."],
        ],
      },
      {
        title: "Lo que pasa ahora",
        text: "Am, is o are + el verbo con -ing cuenta lo que está pasando en este momento.",
        examples: [
          ["Look! The dog is swimming.", "¡Mira! El perro está nadando."],
          ["We're playing tag.", "Estamos jugando al pilla-pilla."],
        ],
      },
    ],
    tip: "Algunos verbos doblan la última letra con -ing: run → running, swim → swimming.",
  },
  "pri-juguetes": {
    intro: "Juguetes, juegos y lo que se dice al jugar con otros.",
    words: [
      ["toy", "juguete", "Put your toys in the box.", "Mete los juguetes en la caja."],
      ["doll", "muñeca", "My doll has got a red dress.", "Mi muñeca tiene un vestido rojo."],
      ["kite", "cometa", "The kite is in the sky.", "La cometa está en el cielo."],
      ["teddy", "peluche", "I sleep with my teddy.", "Duermo con mi peluche."],
      ["board game", "juego de mesa", "We play board games on Sundays.", "Jugamos a juegos de mesa los domingos."],
      ["turn", "turno", "Wait for your turn.", "Espera tu turno."],
      ["win / lose", "ganar / perder", "Who won the game?", "¿Quién ganó la partida?"],
      ["share", "compartir", "Let's share the crayons.", "Compartamos las ceras."],
    ],
    points: [
      {
        title: "This, these, that y those",
        text: "This y these son para lo que está cerca (uno o varios); that y those, para lo que está lejos.",
        examples: [
          ["This is my robot.", "Este es mi robot."],
          ["Those are Ana's cards.", "Esas son las cartas de Ana."],
        ],
      },
      {
        title: "¿De quién es?",
        text: "Whose pregunta de quién es algo. Se contesta con el nombre y 's.",
        examples: [
          ["Whose kite is this?", "¿De quién es esta cometa?"],
          ["It's Leo's.", "Es de Leo."],
        ],
      },
    ],
    tip: "Para jugar con alguien se dice play with: play with me.",
  },
  "pri-profesiones": {
    intro: "Trabajos, dónde se hacen y qué quieres ser de mayor.",
    words: [
      ["teacher", "profesor, profesora", "Our teacher is funny.", "Nuestra profe es divertida."],
      ["doctor", "médico, médica", "The doctor is very kind.", "El médico es muy amable."],
      ["nurse", "enfermero, enfermera", "The nurse gives me a plaster.", "La enfermera me pone una tirita."],
      ["firefighter", "bombero, bombera", "Firefighters are very brave.", "Los bomberos son muy valientes."],
      ["vet", "veterinario, veterinaria", "We take our cat to the vet.", "Llevamos al gato al veterinario."],
      ["farmer", "granjero, granjera", "The farmer has got six cows.", "El granjero tiene seis vacas."],
      ["chef", "cocinero, cocinera", "The chef makes great pizza.", "El cocinero hace unas pizzas buenísimas."],
      ["astronaut", "astronauta", "Astronauts go to space.", "Los astronautas van al espacio."],
    ],
    points: [
      {
        title: "A o an con los trabajos",
        text: "En inglés, la profesión lleva a o an. An va delante de vocal.",
        examples: [
          ["My mum is a pilot.", "Mi madre es piloto."],
          ["He's an artist.", "Es artista."],
        ],
      },
      {
        title: "Qué hace cada uno",
        text: "Con una persona (he, she, a nurse), el verbo lleva -s.",
        examples: [
          ["A farmer grows vegetables.", "Un granjero cultiva verduras."],
          ["The pilot flies the plane.", "El piloto pilota el avión."],
        ],
      },
    ],
    tip: "Para preguntar por un trabajo se dice What do you do?, no «What is your work?».",
  },
  "pri-naturaleza": {
    intro: "El campo, el bosque y lo que ves en una excursión.",
    words: [
      ["tree", "árbol", "That tree is very old.", "Ese árbol es muy viejo."],
      ["flower", "flor", "Bees love flowers.", "A las abejas les encantan las flores."],
      ["river", "río", "Ducks swim in the river.", "Los patos nadan en el río."],
      ["mountain", "montaña", "There's snow on the mountain.", "Hay nieve en la montaña."],
      ["forest", "bosque", "We walked in the forest.", "Paseamos por el bosque."],
      ["butterfly", "mariposa", "The butterfly is yellow.", "La mariposa es amarilla."],
      ["grass", "hierba, césped", "The grass is wet.", "La hierba está mojada."],
      ["picnic", "pícnic, comida en el campo", "Let's have a picnic here.", "Comamos aquí en el campo."],
    ],
    points: [
      {
        title: "There is y there are",
        text: "There is para una cosa; there are, para varias.",
        examples: [
          ["There is a frog on the rock.", "Hay una rana en la roca."],
          ["There are ducks on the lake.", "Hay patos en el lago."],
        ],
      },
      {
        title: "Dónde está",
        text: "In es dentro; on, encima; under, debajo; next to, al lado.",
        examples: [
          ["The rabbit is next to the tree.", "El conejo está al lado del árbol."],
          ["The ball is under the bench.", "La pelota está debajo del banco."],
        ],
      },
    ],
    tip: "El plural casi siempre lleva -s, pero un ratón son mice y un pie, feet.",
  },
  "pri-playa": {
    intro: "Un día de playa: el mar, la arena y lo que te llevas.",
    words: [
      ["beach", "playa", "The beach is full today.", "Hoy la playa está llena."],
      ["sea", "mar", "The sea is blue and green.", "El mar es azul y verde."],
      ["sand", "arena", "The sand is very hot.", "La arena quema mucho."],
      ["shell", "concha", "I've got a box of shells.", "Tengo una caja de conchas."],
      ["wave", "ola", "Jump over the waves!", "¡Salta las olas!"],
      ["towel", "toalla", "My towel has got stripes.", "Mi toalla es de rayas."],
      ["bucket and spade", "cubo y pala", "Bring your bucket and spade.", "Trae el cubo y la pala."],
      ["sun cream", "crema solar", "Sun cream protects your skin.", "La crema solar protege la piel."],
    ],
    points: [
      {
        title: "Ayer: el pasado",
        text: "Para contar lo que hiciste se usa el pasado. Muchos verbos acaban en -ed; otros cambian: go → went, swim → swam.",
        examples: [
          ["We played in the sand.", "Jugamos en la arena."],
          ["I swam with my dad.", "Nadé con mi padre."],
        ],
      },
      {
        title: "Pedir permiso",
        text: "Can I…? sirve para pedir permiso con educación. Añade please.",
        examples: [
          ["Can I build a sandcastle, please?", "¿Puedo hacer un castillo de arena, por favor?"],
          ["Can I have some water?", "¿Me das agua?"],
        ],
      },
    ],
    tip: "Gafas de sol siempre va en plural: sunglasses.",
  },
  "pri-musica": {
    intro: "Instrumentos, canciones y bailar.",
    words: [
      ["guitar", "guitarra", "My cousin has got a guitar.", "Mi prima tiene una guitarra."],
      ["piano", "piano", "The piano is in the living room.", "El piano está en el salón."],
      ["drums", "batería, tambores", "The drums are very loud.", "La batería suena muy fuerte."],
      ["violin", "violín", "She practises the violin every day.", "Practica el violín todos los días."],
      ["sing", "cantar", "Let's sing together!", "¡Cantemos juntos!"],
      ["dance", "bailar", "I dance in my bedroom.", "Bailo en mi habitación."],
      ["song", "canción", "This song is my favourite.", "Esta canción es mi favorita."],
      ["loud / quiet", "fuerte / bajito", "Please be quiet.", "Por favor, haced silencio."],
    ],
    points: [
      {
        title: "Play the piano, play football",
        text: "Con los instrumentos, play lleva the; con los deportes, no.",
        examples: [
          ["Can you play the flute?", "¿Sabes tocar la flauta?"],
          ["We play basketball at school.", "Jugamos al baloncesto en el cole."],
        ],
      },
      {
        title: "Cómo se hace algo",
        text: "Para decir cómo haces algo se añade -ly al adjetivo: quiet → quietly, slow → slowly.",
        examples: [
          ["Sing quietly, the baby is asleep.", "Canta bajito, que el bebé duerme."],
          ["He plays slowly.", "Toca despacio."],
        ],
      },
    ],
    tip: "Detrás de like y love, el verbo suele ir con -ing: I like dancing.",
  },
  "sec-personas": {
    intro: "Describir a la gente por fuera y por dentro, y hablar de cómo te llevas con ella.",
    words: [
      ["get on (well) with", "llevarse (bien) con", "I get on well with my cousins.", "Me llevo bien con mis primos."],
      ["look like", "parecerse (físicamente)", "Do I look like my grandad?", "¿Me parezco a mi abuelo?"],
      ["curly / straight hair", "pelo rizado / liso", "My sister has got straight hair.", "Mi hermana tiene el pelo liso."],
      ["friendly", "simpático, amable", "Our neighbours are very friendly.", "Nuestros vecinos son muy simpáticos."],
      ["shy", "tímido", "He's a bit shy at first.", "Al principio es un poco tímido."],
      ["selfish / generous", "egoísta / generoso", "Don't be selfish, share it.", "No seas egoísta, compártelo."],
      ["fall out", "pelearse", "They fell out about money.", "Se pelearon por dinero."],
      ["make up", "hacer las paces", "Did you make up with Leo?", "¿Hiciste las paces con Leo?"],
    ],
    points: [
      {
        title: "What is she like? o What does she look like?",
        text: "What is she like? pregunta por el carácter; What does she look like?, por el físico.",
        examples: [
          ["What's your coach like? — He's strict but fair.", "¿Cómo es tu entrenador? — Es estricto pero justo."],
          ["What does she look like? — She's short with dark hair.", "¿Cómo es físicamente? — Es bajita y morena."],
        ],
      },
      {
        title: "Have got para el físico",
        text: "Para el pelo y los ojos se usa have got; para la altura y el carácter, be.",
        examples: [
          ["He's got blue eyes.", "Tiene los ojos azules."],
          ["She's tall and very funny.", "Es alta y muy divertida."],
        ],
      },
    ],
    tip: "Like sin look es gustar: I like her. Look like es parecerse: I look like her.",
  },
  "sec-instituto": {
    intro: "Asignaturas, horarios, exámenes y lo que se te da bien.",
    words: [
      ["subject", "asignatura", "Science is my best subject.", "Ciencias es mi mejor asignatura."],
      ["timetable", "horario", "Check the timetable for Friday.", "Mira el horario del viernes."],
      ["revise", "repasar, estudiar", "I revise with my friends.", "Repaso con mis amigos."],
      ["pass / fail", "aprobar / suspender", "I hope I pass Maths.", "Espero aprobar Mates."],
      ["mark", "nota", "What mark did you get?", "¿Qué nota has sacado?"],
      ["good at", "bueno en, que se le da bien", "She's good at Chemistry.", "Se le da bien la Química."],
      ["homework", "deberes (incontable)", "The homework is for Monday.", "Los deberes son para el lunes."],
      ["break", "recreo", "We play basketball at break.", "Jugamos al baloncesto en el recreo."],
    ],
    points: [
      {
        title: "Preposiciones de tiempo",
        text: "On con los días, at con las horas e in con los meses y las partes del día.",
        examples: [
          ["The exam is on Thursday at nine.", "El examen es el jueves a las nueve."],
          ["We've got English in the afternoon.", "Tenemos Inglés por la tarde."],
        ],
      },
      {
        title: "Have to para lo obligatorio",
        text: "Have to dice lo que tienes que hacer; don't have to, lo que no hace falta.",
        examples: [
          ["We have to wear a uniform.", "Tenemos que llevar uniforme."],
          ["You don't have to bring a calculator.", "No hace falta traer calculadora."],
        ],
      },
    ],
    tip: "Revise es un falso amigo: es repasar, no revisar. Revisar se dice check.",
  },
  "sec-planes": {
    intro: "Quedar, invitar, aceptar y decir que no con educación.",
    words: [
      ["Would you like to…?", "¿Te gustaría…?", "Would you like to join us?", "¿Te quieres apuntar?"],
      ["How about…?", "¿Qué tal si…?", "How about a film tonight?", "¿Qué tal una peli esta noche?"],
      ["Shall we…?", "¿…? (propuesta)", "Shall we meet at seven?", "¿Quedamos a las siete?"],
      ["free", "libre (sin planes)", "Are you free tomorrow?", "¿Estás libre mañana?"],
      ["I'd love to", "me encantaría", "I'd love to come!", "¡Me encantaría ir!"],
      ["busy", "ocupado", "Sorry, I'm busy on Sunday.", "Lo siento, el domingo estoy ocupado."],
      ["meet", "quedar, encontrarse", "Where shall we meet?", "¿Dónde quedamos?"],
      ["another time", "otro día, en otro momento", "Let's do it another time.", "Lo hacemos otro día."],
    ],
    points: [
      {
        title: "Proponer",
        text: "Would you like to + verbo; How about + -ing; Shall we + verbo; Let's + verbo.",
        examples: [
          ["How about going bowling?", "¿Qué tal si vamos a jugar a los bolos?"],
          ["Let's meet at the bus stop.", "Quedamos en la parada del autobús."],
        ],
      },
      {
        title: "Planes ya decididos",
        text: "Para lo que ya has organizado, con hora y sitio, se usa el presente continuo.",
        examples: [
          ["I'm seeing my cousins on Saturday.", "El sábado veo a mis primos."],
          ["We're having dinner at Grandma's.", "Cenamos en casa de la abuela."],
        ],
      },
    ],
    tip: "Para decir que no, suaviza: I'd love to, but… o Sorry, I can't.",
  },
  "sec-cocina": {
    intro: "Seguir y explicar una receta: verbos de cocina, cantidades y pasos.",
    words: [
      ["boil", "hervir, cocer", "Boil the eggs for ten minutes.", "Cuece los huevos diez minutos."],
      ["fry", "freír", "Fry the onion in a little oil.", "Fríe la cebolla en un poco de aceite."],
      ["peel", "pelar", "Peel the apples first.", "Pela primero las manzanas."],
      ["stir", "remover", "Stir the soup slowly.", "Remueve la sopa despacio."],
      ["bake", "hornear", "We baked cookies on Sunday.", "El domingo hicimos galletas al horno."],
      ["flour", "harina", "Add some flour to the bowl.", "Añade harina al bol."],
      ["a pinch of", "una pizca de", "Add a pinch of salt.", "Añade una pizca de sal."],
      ["recipe", "receta", "This is my grandma's recipe.", "Esta es la receta de mi abuela."],
    ],
    points: [
      {
        title: "Ordenar los pasos",
        text: "First, then, next, after that y finally ordenan una receta. Los pasos van con el verbo tal cual, como órdenes.",
        examples: [
          ["First, heat the oil.", "Primero, calienta el aceite."],
          ["Finally, serve it with rice.", "Por último, sírvelo con arroz."],
        ],
      },
      {
        title: "How much o how many",
        text: "How many con lo que se cuenta (tomatoes, eggs); how much con lo que no (sugar, milk).",
        examples: [
          ["How much sugar do you put in?", "¿Cuánto azúcar le echas?"],
          ["How many tomatoes are there?", "¿Cuántos tomates hay?"],
        ],
      },
    ],
    tip: "Recipe es la receta de cocina; la del médico es prescription.",
  },
  "sec-opiniones": {
    intro: "Dar tu opinión sobre películas, libros y series, y estar de acuerdo o no.",
    words: [
      ["I think…", "creo que…", "I think it's his best song.", "Creo que es su mejor canción."],
      ["in my opinion", "en mi opinión", "In my opinion, the end is perfect.", "En mi opinión, el final es perfecto."],
      ["agree / disagree", "estar de acuerdo / no estarlo", "I disagree with the critics.", "No estoy de acuerdo con la crítica."],
      ["exciting", "emocionante", "The last episode was exciting.", "El último capítulo fue emocionante."],
      ["boring", "aburrido (que aburre)", "Some parts are a bit boring.", "Algunas partes son un poco aburridas."],
      ["scary", "que da miedo", "It's too scary for my brother.", "Da demasiado miedo para mi hermano."],
      ["recommend", "recomendar", "I'd recommend it to everyone.", "Se la recomendaría a todo el mundo."],
      ["too", "demasiado", "The film is too long.", "La película es demasiado larga."],
    ],
    points: [
      {
        title: "-ing o -ed",
        text: "Con -ing se describe lo que provoca la emoción (an exciting match); con -ed, cómo se siente la persona (I was excited).",
        examples: [
          ["The ending was surprising.", "El final fue sorprendente."],
          ["I was surprised by the ending.", "Me sorprendió el final."],
        ],
      },
      {
        title: "Estar o no de acuerdo",
        text: "Para darle la razón a alguien: I agree, You're right, So do I. Para no dársela con educación: I'm not sure, I see what you mean, but…",
        examples: [
          ["You're right, the music is amazing.", "Tienes razón, la música es increíble."],
          ["I see what you mean, but I liked it.", "Entiendo lo que dices, pero a mí me gustó."],
        ],
      },
    ],
    tip: "Agree es un verbo: I agree, no «I am agree».",
  },
  "b1-compras": {
    intro: "Comprar en tiendas y por internet, cambiar cosas y pedir que te devuelvan el dinero.",
    words: [
      ["bargain", "ganga", "These boots were a bargain.", "Estas botas fueron una ganga."],
      ["refund", "devolución del dinero", "I'd like a refund, please.", "Quiero que me devuelvan el dinero, por favor."],
      ["receipt", "tique, recibo", "Don't throw away the receipt.", "No tires el tique."],
      ["try on", "probarse", "Where can I try this on?", "¿Dónde me puedo probar esto?"],
      ["exchange", "cambiar (en una tienda)", "You can exchange it within 30 days.", "Lo puedes cambiar en 30 días."],
      ["in the sales", "en las rebajas", "I bought it in the sales.", "Lo compré en las rebajas."],
      ["pay by card / in cash", "pagar con tarjeta / en efectivo", "I always pay in cash.", "Siempre pago en efectivo."],
      ["delivery", "entrega, envío", "Delivery is free.", "El envío es gratis."],
    ],
    points: [
      {
        title: "Phrasal verbs de compras",
        text: "Try on es probarse; take back, devolver a la tienda; pick up, recoger un pedido.",
        examples: [
          ["I took the jacket back because it was torn.", "Devolví la chaqueta porque estaba rota."],
          ["You can pick it up at the post office.", "Lo puedes recoger en Correos."],
        ],
      },
      {
        title: "Quejarse con educación",
        text: "Para reclamar: I'm afraid there's a problem with…, I'd like to…, Could you…?",
        examples: [
          ["I'm afraid this doesn't work.", "Me temo que esto no funciona."],
          ["Could I speak to the manager?", "¿Podría hablar con el encargado?"],
        ],
      },
    ],
    tip: "Receipt se pronuncia sin p: /rɪˈsiːt/.",
  },
  "b1-ocio": {
    intro: "Conciertos, cine, teatro y museos: reservar, opinar y proponer planes.",
    words: [
      ["book", "reservar", "Shall I book a table?", "¿Reservo mesa?"],
      ["sold out", "agotado", "The match is sold out.", "No quedan entradas para el partido."],
      ["exhibition", "exposición", "The exhibition closes on Sunday.", "La exposición cierra el domingo."],
      ["in advance", "con antelación", "Buy your tickets in advance.", "Compra las entradas con antelación."],
      ["keen on", "entusiasmado con, aficionado a", "I'm not very keen on jazz.", "No me entusiasma el jazz."],
      ["fancy", "apetecer", "Do you fancy a walk?", "¿Te apetece dar un paseo?"],
      ["based on", "basado en", "The series is based on a comic.", "La serie está basada en un cómic."],
      ["audience", "público", "The audience loved it.", "Al público le encantó."],
    ],
    points: [
      {
        title: "Do you fancy…?",
        text: "Fancy es apetecer: va con un nombre o con -ing. Es informal y muy británico.",
        examples: [
          ["Do you fancy going to the theatre?", "¿Te apetece ir al teatro?"],
          ["I don't fancy pizza tonight.", "Esta noche no me apetece pizza."],
        ],
      },
      {
        title: "Comparar con lo que esperabas",
        text: "Better than I expected, not as good as I thought: para dar una opinión matizada.",
        examples: [
          ["The show was better than I expected.", "El espectáculo fue mejor de lo que esperaba."],
          ["It wasn't as funny as the trailer.", "No era tan divertida como el tráiler."],
        ],
      },
    ],
    tip: "Exposición es exhibition; exposition es otra cosa.",
  },
  "b1-vivienda": {
    intro: "Alquilar, compartir piso y repartir las tareas.",
    words: [
      ["rent", "alquiler; alquilar", "We rent a flat near the station.", "Alquilamos un piso cerca de la estación."],
      ["landlord / landlady", "casero, casera", "The landlady fixed the window.", "La casera arregló la ventana."],
      ["flatmate", "compañero de piso", "My flatmate is from Italy.", "Mi compañero de piso es italiano."],
      ["share", "compartir", "We share the kitchen.", "Compartimos la cocina."],
      ["move in / move out", "entrar a vivir / dejar el piso", "They moved in last week.", "Se mudaron la semana pasada."],
      ["bills", "facturas (luz, agua…)", "The bills are included.", "Los gastos están incluidos."],
      ["take out the rubbish", "sacar la basura", "It's my turn to take out the rubbish.", "Me toca sacar la basura."],
      ["close to", "cerca de", "It's close to the university.", "Está cerca de la universidad."],
    ],
    points: [
      {
        title: "So y such con that",
        text: "So + adjetivo + that; such + (a) + adjetivo + nombre + that. Las dos dicen «tan… que».",
        examples: [
          ["The kitchen is so dirty that nobody cooks.", "La cocina está tan sucia que nadie cocina."],
          ["It's such a noisy street that I can't sleep.", "Es una calle tan ruidosa que no puedo dormir."],
        ],
      },
      {
        title: "Turnos y tareas",
        text: "It's my turn to + verbo: me toca. Whose turn is it? ¿A quién le toca?",
        examples: [
          ["It's your turn to clean the bathroom.", "Te toca limpiar el baño."],
          ["Whose turn is it to cook?", "¿A quién le toca cocinar?"],
        ],
      },
    ],
    tip: "Close (cerca) suena con s; close (cerrar), con z.",
  },
  "b1-comer": {
    intro: "Pedir en un restaurante, hablar de alergias y describir la comida.",
    words: [
      ["order", "pedir (en un restaurante)", "Can we order now?", "¿Podemos pedir ya?"],
      ["allergic to", "alérgico a", "My dad is allergic to shellfish.", "Mi padre es alérgico al marisco."],
      ["dish", "plato (comida)", "What's your favourite dish?", "¿Cuál es tu plato favorito?"],
      ["spicy", "picante", "Is the sauce spicy?", "¿La salsa pica?"],
      ["tasty", "sabroso, rico", "The bread was really tasty.", "El pan estaba muy rico."],
      ["the bill", "la cuenta", "Could we have the bill?", "¿Nos trae la cuenta?"],
      ["tip", "propina", "We left a tip for the waiter.", "Dejamos propina al camarero."],
      ["It's on me", "invito yo", "Coffee's on me today.", "Hoy invito yo al café."],
    ],
    points: [
      {
        title: "Pedir con educación",
        text: "I'd like…, Could I have…?, I'll have… son más educados que I want.",
        examples: [
          ["I'll have the chicken, please.", "Yo tomaré el pollo, por favor."],
          ["Could I have some water?", "¿Me trae agua?"],
        ],
      },
      {
        title: "El mejor que he probado",
        text: "Superlativo + I've ever + participio: lo mejor de tu experiencia.",
        examples: [
          ["It's the tastiest pizza I've ever eaten.", "Es la pizza más rica que he comido nunca."],
          ["That was the longest dinner I've ever had.", "Fue la cena más larga de mi vida."],
        ],
      },
    ],
    tip: "Vegetable es una verdura; la persona que no come carne es vegetarian.",
  },
  "b1-phrasal-verbs": {
    intro: "Los phrasal verbs más comunes del B1, con su significado y un ejemplo.",
    words: [
      ["look for", "buscar", "I'm looking for a present.", "Estoy buscando un regalo."],
      ["look after", "cuidar", "She looks after her little sister.", "Cuida de su hermana pequeña."],
      ["set off", "salir (de viaje)", "We set off at dawn.", "Salimos al amanecer."],
      ["find out", "enterarse, averiguar", "Did you find out his name?", "¿Averiguaste cómo se llama?"],
      ["turn up", "aparecer, presentarse", "She turned up an hour late.", "Apareció una hora tarde."],
      ["give up", "dejar, rendirse", "Never give up!", "¡No te rindas nunca!"],
      ["break down", "averiarse", "The bus broke down on the way.", "El autobús se averió por el camino."],
      ["wake up", "despertarse", "I woke up in the middle of the night.", "Me desperté en mitad de la noche."],
    ],
    points: [
      {
        title: "Una partícula, otro significado",
        text: "Con look, la partícula lo cambia todo: look at (mirar), look for (buscar), look after (cuidar), look up (buscar en un diccionario).",
        examples: [
          ["Look up the word online.", "Busca la palabra en internet."],
          ["Look at that rainbow!", "¡Mira ese arcoíris!"],
        ],
      },
      {
        title: "Con o sin objeto",
        text: "Algunos no llevan objeto (set off, wake up, break down); otros sí (look after someone, give up something).",
        examples: [
          ["Our car broke down.", "Se nos averió el coche."],
          ["He gave up chocolate for a month.", "Dejó el chocolate un mes."],
        ],
      },
    ],
    tip: "Get up es levantarse de la cama; wake up, despertarse.",
  },
  "b1-emociones": {
    intro: "Contar cómo te sientes y qué te gusta, te molesta o te preocupa.",
    words: [
      ["worried about", "preocupado por", "She's worried about her grandma.", "Está preocupada por su abuela."],
      ["scared of", "con miedo de", "Are you scared of heights?", "¿Te dan miedo las alturas?"],
      ["embarrassed", "avergonzado", "I was so embarrassed!", "¡Qué vergüenza pasé!"],
      ["disappointed", "decepcionado", "We were disappointed with the hotel.", "El hotel nos decepcionó."],
      ["proud of", "orgulloso de", "I'm proud of you.", "Estoy orgulloso de ti."],
      ["can't stand", "no soportar", "I can't stand loud music.", "No soporto la música alta."],
      ["look forward to", "tener ganas de", "We're looking forward to the trip.", "Tenemos ganas de que llegue el viaje."],
      ["get on someone's nerves", "sacar de quicio", "His jokes get on my nerves.", "Sus bromas me sacan de quicio."],
    ],
    points: [
      {
        title: "Cada adjetivo con su preposición",
        text: "Worried about, scared of, proud of, interested in, good at: se aprenden juntos.",
        examples: [
          ["He's interested in history.", "Le interesa la historia."],
          ["I'm proud of my team.", "Estoy orgulloso de mi equipo."],
        ],
      },
      {
        title: "-ed o -ing",
        text: "Con -ed, cómo te sientes (I'm bored); con -ing, lo que lo provoca (it's boring).",
        examples: [
          ["The news was shocking.", "La noticia fue impactante."],
          ["We were shocked.", "Nos quedamos impactados."],
        ],
      },
    ],
    tip: "Embarrassed es avergonzado; embarazada se dice pregnant.",
  },
  "b2-idioms": {
    intro: "Frases hechas que no se entienden palabra por palabra y que suenan muy naturales.",
    words: [
      ["a piece of cake", "pan comido", "The first level is a piece of cake.", "El primer nivel está chupado."],
      ["once in a blue moon", "muy de vez en cuando", "I eat fast food once in a blue moon.", "Como comida rápida muy de tarde en tarde."],
      ["cost an arm and a leg", "costar un ojo de la cara", "Fixing the roof cost an arm and a leg.", "Arreglar el tejado costó un ojo de la cara."],
      ["hit the books", "hincar los codos", "Time to hit the books!", "¡Toca hincar los codos!"],
      ["call it a day", "dejarlo por hoy", "We called it a day at six.", "A las seis lo dejamos por hoy."],
      ["let the cat out of the bag", "irse de la lengua", "Sorry, I let the cat out of the bag.", "Perdona, me fui de la lengua."],
      ["break a leg", "¡mucha suerte! (en el teatro)", "Break a leg on opening night!", "¡Mucha suerte en el estreno!"],
      ["lost for words", "sin palabras", "I was completely lost for words.", "Me quedé sin palabras."],
    ],
    points: [
      {
        title: "No se traducen palabra por palabra",
        text: "Muchas frases hechas tienen un equivalente en español con otras imágenes: costar un ojo de la cara es cost an arm and a leg.",
        examples: [
          ["It's raining cats and dogs.", "Está lloviendo a cántaros."],
          ["He has a heart of gold.", "Tiene un corazón de oro."],
        ],
      },
      {
        title: "Cuándo usarlas",
        text: "Son informales: van bien al hablar y en correos a amigos, pero no en una redacción formal.",
        examples: [
          ["The test was really easy. (formal)", "El examen era muy fácil. (formal)"],
          ["The test was a breeze! (informal)", "¡El examen fue coser y cantar! (informal)"],
        ],
      },
    ],
    tip: "Aprende cada frase hecha con una situación en la que la usarías.",
  },
  "b2-educacion": {
    intro: "Estudios, universidad y aprendizaje, con los falsos amigos más típicos.",
    words: [
      ["degree", "carrera, título universitario", "He's doing a degree in Law.", "Está haciendo la carrera de Derecho."],
      ["drop out", "dejar los estudios", "Fewer students drop out now.", "Ahora abandonan menos alumnos."],
      ["scholarship", "beca", "She won a scholarship to Oxford.", "Consiguió una beca para Oxford."],
      ["make an effort", "esforzarse", "Please make an effort to be on time.", "Por favor, haz un esfuerzo por ser puntual."],
      ["pass", "aprobar (un examen)", "Everyone passed the test.", "Todo el mundo aprobó el examen."],
      ["brush up on", "refrescar, repasar", "I'm brushing up on my German.", "Estoy refrescando el alemán."],
      ["tuition fees", "matrícula, tasas", "Tuition fees have gone up.", "Han subido las tasas."],
      ["encourage", "animar", "Teachers should encourage creativity.", "Los profesores deberían fomentar la creatividad."],
    ],
    points: [
      {
        title: "Falsos amigos del estudio",
        text: "Approve no es aprobar un examen (es pass); career es la trayectoria profesional, no la carrera universitaria (degree).",
        examples: [
          ["She had a long career in teaching.", "Tuvo una larga trayectoria como docente."],
          ["The board approved the new timetable.", "La dirección aprobó el nuevo horario."],
        ],
      },
      {
        title: "Encourage, allow y persuade",
        text: "Estos verbos van con persona + to + infinitivo.",
        examples: [
          ["My tutor persuaded me to retake the exam.", "Mi tutor me convenció de repetir el examen."],
          ["They allowed us to use dictionaries.", "Nos dejaron usar diccionarios."],
        ],
      },
    ],
    tip: "Asignatura es subject; carrera es degree o course.",
  },
  "b2-sociedad": {
    intro: "La ciudad, los problemas sociales y cómo debatirlos.",
    words: [
      ["commute", "trayecto diario; ir a trabajar", "I commute by bike.", "Voy a trabajar en bici."],
      ["crime rate", "índice de delincuencia", "The crime rate is low here.", "Aquí el índice de delincuencia es bajo."],
      ["homeless", "sin hogar", "The charity helps homeless people.", "La ONG ayuda a personas sin hogar."],
      ["unemployment", "paro, desempleo", "Unemployment has fallen.", "Ha bajado el paro."],
      ["council", "ayuntamiento", "The council is building a new library.", "El ayuntamiento está construyendo una biblioteca."],
      ["volunteer", "voluntario; hacer voluntariado", "I volunteer at a food bank.", "Hago voluntariado en un banco de alimentos."],
      ["neighbourhood", "barrio", "It's a quiet neighbourhood.", "Es un barrio tranquilo."],
      ["I see your point, but…", "entiendo lo que dices, pero…", "I see your point, but it's too expensive.", "Entiendo lo que dices, pero es demasiado caro."],
    ],
    points: [
      {
        title: "Cada vez más",
        text: "Comparativo + and + comparativo, o more and more: para cambios que crecen.",
        examples: [
          ["Cities are getting busier and busier.", "Las ciudades tienen cada vez más ajetreo."],
          ["More and more people work from home.", "Cada vez más gente trabaja desde casa."],
        ],
      },
      {
        title: "Debatir con educación",
        text: "Para no estar de acuerdo sin chocar: I see your point, but…; That's true, but…; Have you thought about…?",
        examples: [
          ["That's true, but it isn't the only problem.", "Es verdad, pero no es el único problema."],
          ["Have you thought about the cost?", "¿Has pensado en el coste?"],
        ],
      },
    ],
    tip: "Homesick es echar de menos tu casa; homeless, no tener casa.",
  },
  "b2-deporte": {
    intro: "Competir, ganar, perder y ponerse en forma.",
    words: [
      ["beat", "ganar a (alguien)", "Spain beat France in the semi-final.", "España ganó a Francia en la semifinal."],
      ["win", "ganar (algo)", "Who won the league?", "¿Quién ganó la liga?"],
      ["draw", "empate; empatar", "We drew one-all.", "Empatamos a uno."],
      ["referee", "árbitro (fútbol, baloncesto)", "The referee didn't see it.", "El árbitro no lo vio."],
      ["take up", "empezar (una afición)", "I've taken up yoga.", "He empezado a hacer yoga."],
      ["pull out of", "retirarse de", "He pulled out of the final.", "Se retiró de la final."],
      ["get into shape", "ponerse en forma", "I'm trying to get into shape.", "Intento ponerme en forma."],
      ["by far", "con diferencia", "She's by far the fastest.", "Es con diferencia la más rápida."],
    ],
    points: [
      {
        title: "Win o beat",
        text: "Win va con lo que se gana (a match, a prize, a medal); beat, con el rival.",
        examples: [
          ["She won a gold medal.", "Ganó una medalla de oro."],
          ["We beat the best team in the country.", "Ganamos al mejor equipo del país."],
        ],
      },
      {
        title: "Play, go y do",
        text: "Play con deportes de pelota, go con los que acaban en -ing y do con artes marciales y actividades.",
        examples: [
          ["I go cycling at weekends.", "Salgo en bici los fines de semana."],
          ["He does karate twice a week.", "Hace kárate dos veces por semana."],
        ],
      },
    ],
    tip: "En tenis el árbitro es umpire; en fútbol, referee.",
  },
  "b2-arte": {
    intro: "Hablar de libros, películas, conciertos y exposiciones como un crítico.",
    words: [
      ["plot", "argumento", "The plot is hard to follow.", "El argumento cuesta de seguir."],
      ["gripping", "que engancha", "It's a gripping read.", "Es una lectura que engancha."],
      ["be set in", "estar ambientado en", "The play is set in a hospital.", "La obra está ambientada en un hospital."],
      ["performance", "interpretación, actuación", "What a performance!", "¡Qué actuación!"],
      ["worth watching", "que merece la pena ver", "This documentary is worth watching.", "Este documental merece la pena."],
      ["let down", "decepcionar", "The sequel really let me down.", "La segunda parte me decepcionó mucho."],
      ["gig", "concierto (informal)", "We're going to a gig tonight.", "Esta noche vamos a un concierto."],
      ["review", "crítica, reseña", "It got great reviews.", "Tuvo muy buenas críticas."],
    ],
    points: [
      {
        title: "Adjetivos precisos",
        text: "En vez de good o bad: gripping, moving (emotivo), predictable (previsible), overrated (sobrevalorado), stunning (impresionante).",
        examples: [
          ["The ending was really moving.", "El final era muy emotivo."],
          ["I think the film is overrated.", "Creo que la película está sobrevalorada."],
        ],
      },
      {
        title: "Worth + -ing",
        text: "It's worth + -ing es merecer la pena. Con not, para desaconsejar.",
        examples: [
          ["It's worth reading the book first.", "Merece la pena leer antes el libro."],
          ["It isn't worth paying for.", "No merece la pena pagar por ello."],
        ],
      },
    ],
    tip: "Argument es una discusión; el argumento de una historia es plot.",
  },
  "b2-enfasis": {
    intro: "Destacar una parte de la frase: inversión, what… is, it was… who y el do enfático.",
    words: [
      ["Never have I…", "nunca he…", "Never have I felt so tired.", "Nunca me había sentido tan cansado."],
      ["Rarely do we…", "rara vez…", "Rarely do we see snow here.", "Rara vez vemos nieve aquí."],
      ["No sooner… than", "nada más… cuando", "No sooner had I left than it rained.", "Nada más salir, se puso a llover."],
      ["Under no circumstances", "bajo ningún concepto", "Under no circumstances will we give up.", "Bajo ningún concepto nos rendiremos."],
      ["What I need is…", "lo que necesito es…", "What I want is some peace.", "Lo que quiero es un poco de paz."],
      ["It was… who", "fue… quien", "It was my aunt who taught me.", "Fue mi tía quien me enseñó."],
      ["The thing that…", "lo que…", "The thing that surprised me was the price.", "Lo que me sorprendió fue el precio."],
      ["I do like…", "sí que me gusta…", "I do miss you.", "Te echo de menos de verdad."],
    ],
    points: [
      {
        title: "Inversión",
        text: "Con never, rarely, seldom, no sooner, not only o under no circumstances al principio, el auxiliar va antes del sujeto, como en una pregunta. Es formal.",
        examples: [
          ["Seldom have I heard such nonsense.", "Pocas veces he oído semejante tontería."],
          ["Not only is it cheap, but it's healthy.", "No solo es barato, sino que es sano."],
        ],
      },
      {
        title: "Frases partidas",
        text: "What… is y It is/was… that/who ponen el foco en una parte de la frase.",
        examples: [
          ["What surprised me was her answer.", "Lo que me sorprendió fue su respuesta."],
          ["It was in Lisbon that we met.", "Fue en Lisboa donde nos conocimos."],
        ],
      },
    ],
    tip: "En la inversión con never, rarely o seldom, si no hay auxiliar se añade do, does o did: Rarely did he smile.",
  },
  "b2-falsos-amigos": {
    intro: "Palabras que se parecen al español pero significan otra cosa.",
    words: [
      ["actually", "en realidad", "Actually, I'm from Cádiz.", "En realidad, soy de Cádiz."],
      ["currently", "actualmente", "She's currently in Japan.", "Ahora mismo está en Japón."],
      ["eventually", "al final", "We eventually got home at three.", "Al final llegamos a casa a las tres."],
      ["attend", "asistir a", "Did you attend the meeting?", "¿Fuiste a la reunión?"],
      ["sensible", "sensato", "It's sensible to save money.", "Es sensato ahorrar."],
      ["sympathetic", "comprensivo", "My boss was very sympathetic.", "Mi jefe fue muy comprensivo."],
      ["library", "biblioteca", "The library opens at nine.", "La biblioteca abre a las nueve."],
      ["advice", "consejo (incontable)", "That's good advice.", "Es un buen consejo."],
    ],
    points: [
      {
        title: "Los más traicioneros",
        text: "Actually no es actualmente; eventually no es eventualmente; assist no es asistir, sino ayudar; carpet no es carpeta, sino alfombra.",
        examples: [
          ["The nurse assisted the surgeon.", "La enfermera ayudó al cirujano."],
          ["We bought a new carpet.", "Compramos una alfombra nueva."],
        ],
      },
      {
        title: "Advice y advise",
        text: "Advice es el nombre (incontable: a piece of advice); advise, el verbo.",
        examples: [
          ["She gave me a useful piece of advice.", "Me dio un consejo útil."],
          ["I'd advise you to wait.", "Te aconsejaría esperar."],
        ],
      },
    ],
    tip: "Simpático es nice o friendly; sympathetic es comprensivo.",
  },
  ...FICHAS_C1,
  ...FICHAS_C2,
};

export function findFicha(slug: string | null): Ficha | null {
  return (slug && FICHAS[slug]) || null;
}
