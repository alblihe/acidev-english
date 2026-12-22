/**
 * Textos de la ayuda (/ayuda). Las capturas están en public/ayuda y se hacen con
 * e2e/ayuda-capturas.spec.ts, con cuentas inventadas en la base de datos local.
 */

export type HelpSection = {
  id: string;
  title: string;
  /** Qué es, en una o dos frases. */
  intro: string;
  steps: string[];
  example?: string;
  /** Captura y su texto alternativo. Alguna sección no la necesita. */
  image?: string;
  alt?: string;
  /** Tamaño de la captura. Casi todas son de la zona de contenido, sin el menú. */
  size?: [number, number];
};

export const STUDENT_HELP: HelpSection[] = [
  {
    id: "entrar",
    title: "Entrar",
    intro: "No hace falta correo: tu tutor crea tu cuenta y te da un usuario y una contraseña.",
    steps: [
      "Escribe tu usuario y tu contraseña y pulsa «Entrar».",
      "La primera vez, cambia la contraseña por una tuya.",
      "Después elige tu nivel de inglés, para qué quieres aprenderlo y cuánta ayuda en español quieres. Si no sabes tu nivel, haz el test corto.",
    ],
    example: "Usuario: alex. Las mayúsculas cuentan: «Alex» no es lo mismo que «alex».",
    image: "acceso",
    alt: "Pantalla de acceso con los campos Usuario y Contraseña y el botón Entrar.",
    size: [1280, 760],
  },
  {
    id: "ia",
    title: "La inteligencia artificial en la app",
    intro:
      "Lemon es una inteligencia artificial, no una persona. Algunas partes de la app la usan mientras practicas y otras no.",
    steps: [
      "Usan IA mientras practicas: hablar con Lemon, los retos que prepara Lemon («Practicar lo de hoy» y los de un tema), la corrección de Writing, Descifra y el micrófono, que pasa tu voz a texto. La voz natural de Lemon también está generada por ordenador.",
      "No la usan mientras practicas: las escenas, los retos por nivel, Listening, las canciones, los juegos, la prueba de nivel y el Arcade. Su contenido está preparado y revisado por una IA, y la app no lo genera ni lo cambia mientras la usas.",
      "La IA puede equivocarse. Lemon no pone notas ni sustituye a tu profesor: si algo no te cuadra, pregúntalo.",
      "Los menores de edad solo usan la IA con el permiso de su madre, padre o tutor. Sin él, Lemon da respuestas de ejemplo, marcadas como tales.",
      "Tu tutor puede leer tus conversaciones con Lemon: cada conversación lo dice.",
    ],
    example: "Si Lemon cambia «I goed» por «I went», te lo dice una IA: casi siempre acierta, pero no siempre.",
  },
  {
    id: "inicio",
    title: "Inicio",
    intro: "Lo primero que ves al entrar: tu racha, las prácticas rápidas y dónde lo dejaste.",
    steps: [
      "La racha cuenta las semanas en que llegas a tu objetivo de días. Si una semana no llegas, se pausa, pero no vuelve a cero.",
      "En «Prácticas rápidas» eliges qué hacer: el mapa, hablar con Lemon, Writing, juegos…",
      "«Continuar donde lo dejé» abre tu última conversación.",
    ],
    image: "inicio",
    alt: "Inicio con el saludo a alex, su avatar, la racha y las tarjetas de prácticas rápidas.",
  },
  {
    id: "mapa",
    title: "El mapa",
    intro: "Un camino por tu nivel con todas las actividades de la app, zona a zona hasta el castillo.",
    steps: [
      "Tu avatar espera en la siguiente parada. Pulsa una parada para hacerla.",
      "Las zonas se abren en orden: supera casi todas las paradas de una (4 de 5, 3 de 4) y se abre la siguiente. Dentro de una zona, ve en el orden que quieras.",
      "Una parada se supera con el 70 % de aciertos, o terminando el texto en las de Writing.",
      "Al terminar todas las paradas de una zona ganas una medalla. El castillo, la última zona, se conquista igual que se abre una zona, y da una copa y la prueba de nivel.",
    ],
    example: "Con 3 aciertos de 4 en una ronda de retos, la parada queda superada.",
    image: "mapa",
    alt: "Mapa del nivel A1–A2 con el camino de paradas, unas superadas y el avatar en la siguiente.",
  },
  {
    id: "repaso",
    title: "Repaso de hoy",
    intro: "Unos minutos al día para no olvidar lo aprendido.",
    steps: [
      "Entran solos los retos que fallas, las palabras de las fichas de los temas que terminas y las expresiones que guardas en tu cajón de Descifra.",
      "Cada día te tocan los que vencen, de 10 en 10. En Inicio ves cuántos tienes.",
      "Si aciertas, vuelven más tarde: al día siguiente, a los 3 días, a la semana, a las dos semanas y al mes. Si fallas, mañana.",
      "En las expresiones del cajón piensas qué significan, miras la respuesta y dices si la sabías.",
      "Una palabra o expresión cuenta como aprendida cuando la aciertas en el repaso de la semana. Las ves en Mi progreso.",
    ],
    example: "Fallas «I ___ to the park» (went): mañana vuelve. Si lo aciertas, vuelve a los 3 días, y luego a la semana.",
  },
  {
    id: "lemon",
    title: "Hablar con Lemon",
    intro: "Lemon es el tutor de la app: conversa contigo en inglés sobre lo que quieras, a tu nivel.",
    steps: [
      "En «Conversación», elige una idea o escribe tu propio tema.",
      "Escribe tu mensaje y pulsa «Enviar». Si tienes permiso, también puedes pulsar «Hablar», revisar lo que ha entendido y enviarlo.",
      "Pulsa el altavoz para oír a Lemon.",
      "Con tres mensajes tuyos, «Practicar lo de hoy» te prepara retos sobre lo que habéis hablado.",
      "Lemon tiene un número de respuestas al día. Tu tutor puede cambiarlo.",
    ],
    example:
      "Tú: «I like playing football with my friends.» Lemon te contesta y te pregunta algo para seguir hablando.",
    image: "conversacion",
    alt: "Conversación «Mis aficiones»: el mensaje de alex sobre el fútbol y la respuesta de Lemon, marcada como ejemplo.",
  },
  {
    id: "practicar",
    title: "Practicar un tema",
    intro: "Retos cortos para lo que estás viendo en clase o para preparar un examen.",
    steps: [
      "Elige un grupo de retos de tu nivel: Primaria, Secundaria, B1 o B2. Están preparados y revisados por una IA, y no gastan respuestas de Lemon.",
      "En Primaria y Secundaria, «Ficha» enseña antes las palabras clave y cómo se usan, con ejemplos para escuchar. Durante los retos, el botón «Ficha del tema» la abre sin perder lo que llevas.",
      "O escribe el tema y elige 4 u 8 retos: los prepara Lemon (necesita la IA).",
      "Al terminar ves los aciertos y por qué era cada respuesta. En «¿Qué responderías?», «Escuchar» lee la pregunta y la respuesta.",
    ],
    example: "Tema: «past simple, irregular verbs».",
    image: "practicar",
    alt: "Pantalla Practicar un tema con el cuadro para escribir el tema y los grupos de retos por nivel.",
  },
  {
    id: "expresiones",
    title: "Expresiones",
    intro: "Escenas cortas entre dos avatares, con el inglés que se usa de verdad.",
    steps: [
      "Escucha la escena entera o frase a frase. La traducción está escondida hasta que la pidas.",
      "Mira las expresiones: qué significan, cuándo se usan y ejemplos.",
      "Haz los cuatro retos.",
      "En «Interpretar», elige un personaje y di o escribe sus frases. El otro te contesta.",
    ],
    example: "«One hot chocolate, please»: pedir algo en una cafetería pequeña.",
    image: "expresiones",
    alt: "Escena One hot chocolate, please, con las frases de Kenji y Ariel y los botones para escuchar.",
  },
  {
    id: "listening",
    title: "Listening",
    intro: "Escuchar un audio y contestar cuatro preguntas.",
    steps: [
      "Lee antes las preguntas.",
      "En modo práctica puedes repetir, parar y escuchar más despacio. En modo examen suena dos veces, sin parar, como en los exámenes oficiales.",
      "Al corregir ves el texto, la traducción y dónde estaba cada respuesta.",
    ],
    image: "listening",
    alt: "Actividad de Listening con el reproductor, los modos práctica y examen y las preguntas.",
  },
  {
    id: "historias",
    title: "Historias",
    intro: "Leer y escuchar un cuento corto, con preguntas por el camino.",
    steps: [
      "Elige una historia: arriba salen las de tu nivel.",
      "Pulsa «Continuar» para ver la frase siguiente. Si quieres, se lee en voz alta y puedes ver la traducción.",
      "Cuando sale una pregunta, elige una respuesta y pulsa «Comprobar»: te dice al momento si has acertado y por qué.",
    ],
    example: "«The Lost Teddy»: Dorothy busca su osito antes de dormir.",
  },
  {
    id: "writing",
    title: "Writing",
    intro: "Escribir un texto corto y que Lemon te ayude a mejorarlo.",
    steps: [
      "Elige una tarea de tu nivel, o «Texto libre» para escribir de lo que quieras.",
      "La tarea dice qué incluir, cuántas palabras y te da un esquema y expresiones útiles.",
      "Escribe o dicta tu texto y pídele a Lemon que lo corrija.",
      "Lemon te dice lo que está bien, qué falta y unas pocas mejoras con su regla. No pone nota.",
    ],
    example: "Una invitación: «Hi Sam! I'm having a party on Saturday at 5 o'clock…»",
    image: "writing",
    alt: "Tarea de Writing de una invitación: el texto de alex en el cuadro, con el contador de palabras.",
  },
  {
    id: "descifra",
    title: "Descifra un texto",
    intro:
      "Un traductor que explica: trae unas líneas en inglés de una canción, una serie, un libro o una noticia, y Lemon te cuenta qué quieren decir.",
    steps: [
      "Elige de dónde es el texto y pégalo o díctalo (hasta 800 caracteres). No pegues una canción entera.",
      "Lemon explica el sentido y el tono, las expresiones y los falsos amigos, con ejemplos nuevos.",
      "Guarda en tu cajón las expresiones que quieras repasar.",
      "En el cajón, el modo repaso tapa los significados para que intentes recordarlos.",
    ],
    example: "«I found my feet» no habla de pies: quiere decir «me adapté, cogí confianza».",
    image: "descifra",
    alt: "Expresiones de un ejemplo en Descifra un texto, con su significado, frases de ejemplo y el botón Guardar en mi cajón.",
  },
  {
    id: "canciones",
    title: "Canciones",
    intro: "Canciones tradicionales para cantar, entender y practicar.",
    steps: [
      "Escucha la canción y sigue la letra.",
      "Mira qué significa cada verso.",
      "En «Practicar», escucha un verso y repítelo.",
    ],
    image: "canciones",
    alt: "Canción My Bonnie Lies over the Ocean con la letra y los botones para escuchar.",
  },
  {
    id: "juegos",
    title: "Juegos",
    intro: "Retos de cinco minutos: «Entiende la broma», «Ordena la frase» y «Parejas».",
    steps: ["Sin cuenta atrás: piensa con calma.", "Los rombos se ganan, nunca se pierden."],
    image: "juegos",
    alt: "Lista de juegos: Entiende la broma, Ordena la frase y Parejas.",
  },
  {
    id: "progreso",
    title: "Mi progreso y mi vitrina",
    intro: "Lo que has practicado y los premios que has ganado.",
    steps: [
      "En «Mi progreso» ves los días, el tiempo, los puntos, los aciertos y los temas para repasar, por semana o por mes.",
      "Elige tu objetivo de días por semana.",
      "Con tres actividades en un día abres el cofre del día. Cada cofre tiene un tesoro con una expresión en inglés.",
      "En «Mi vitrina» están tus tesoros, medallas y copas.",
    ],
    image: "progreso",
    alt: "Mi progreso con los días practicados, el tiempo, los puntos y el objetivo semanal.",
  },
  {
    id: "arcade",
    title: "Arcade",
    intro: "Partidas cortas en inglés como premio por practicar. Solo aparece si tu tutor lo ha activado.",
    steps: [
      "Cada actividad que terminas te da una ficha. Puedes guardar hasta tres.",
      "Entra en el Arcade, elige un juego y pulsa «Start»: gasta una ficha.",
      "Para volver a jugar, termina otra actividad.",
      "Hay siete juegos: penaltis, canasta, marcianitos, béisbol, coches, un parque con obstáculos y saltos de esquí. El «Calm mode» los hace más lentos.",
    ],
    example: "Terminas una ronda de retos → ganas una ficha → juegas una tanda de penaltis.",
    image: "arcade",
    alt: "Arcade con las fichas de alex y las tarjetas de los siete juegos.",
  },
  {
    id: "ajustes",
    title: "Ajustes",
    intro: "Para dejar la app a tu gusto.",
    steps: [
      "Cambia tu perfil de aprendizaje o repite el test.",
      "Elige tu avatar.",
      "Elige la voz inglesa que más te guste y escúchala.",
      "Elige el tema claro, el oscuro o el de tu dispositivo.",
      "Cambia tu contraseña.",
    ],
    image: "ajustes",
    alt: "Ajustes con el perfil de aprendizaje, el avatar, la voz y el aspecto.",
  },
];

export const TUTOR_HELP: HelpSection[] = [
  {
    id: "panel",
    title: "El panel de administración",
    intro: "La lista de cuentas, con lo que tienes pendiente en cada una.",
    steps: [
      "«Pendiente» avisa de permisos que faltan o con un texto anterior, del perfil inicial sin hacer y de contraseñas temporales.",
      "Arriba salen los avisos de textos que preocupan, hasta que los marques como leídos.",
    ],
    image: "admin",
    alt: "Panel de administración con la lista de cuentas de alex, sara y leo y la columna Pendiente.",
  },
  {
    id: "crear",
    title: "Crear una cuenta",
    intro: "Usuario, tramo de edad y una contraseña temporal que escribes tú.",
    steps: [
      "Para menores de 14 años, da el permiso 1 (la cuenta) al crearla. Sin él no puede entrar.",
      "Apunta la contraseña y dásela: no se vuelve a enseñar. Al entrar tendrá que cambiarla.",
    ],
    image: "admin-nueva",
    alt: "Formulario para crear una cuenta con usuario, tramo de edad y contraseña temporal.",
  },
  {
    id: "ficha",
    title: "La ficha de cada alumno",
    intro: "Su resumen, su progreso y sus resultados. Desde aquí lees sus conversaciones, sus textos y su cajón.",
    steps: [
      "En el resumen ves su límite diario, su mapa, su prueba de nivel y su Arcade.",
      "«Ver conversaciones» abre lo que ha hablado con Lemon. En cada conversación, el alumno ve un aviso de que puedes leerla.",
    ],
    image: "admin-ficha",
    alt: "Ficha de alex con su resumen y los botones para ver conversaciones, textos y cajón.",
  },
  {
    id: "permisos",
    title: "Permisos del tutor",
    intro: "Para menores de 14 años, cada uso se autoriza por separado.",
    steps: [
      "1, la cuenta (obligatorio); 2, la voz natural; 3, Lemon con IA; 4, el micrófono. Los de 14 a 17 años necesitan el 3 y el 4.",
      "«Ver texto» enseña lo que se acepta en cada uno.",
      "Puedes retirar los que quieras. Sin el 3, Lemon da respuestas de ejemplo, marcadas como tales.",
    ],
    image: "admin-permisos",
    alt: "Bloque Permisos del tutor de la ficha de alex, con cada permiso, su estado y el botón Ver texto.",
  },
  {
    id: "acciones",
    title: "Acciones de la cuenta",
    intro: "Lo que puedes cambiar de cada cuenta. Cada botón abre su formulario y pide confirmación.",
    steps: [
      "Editar datos, límite diario de respuestas de Lemon y contraseña.",
      "Activar o apagar el Arcade. Empieza apagado en todas las cuentas.",
      "Desactivar la cuenta (se conservan los datos) o borrarla del todo.",
    ],
    image: "admin-acciones",
    alt: "Acciones de la cuenta con el formulario para apagar el Arcade abierto.",
  },
  {
    id: "uso",
    title: "Uso de la IA y la voz",
    intro: "Cuánto se ha usado Lemon, la voz natural y el micrófono, y lo que cuesta.",
    steps: ["Por persona y por día, con el presupuesto del mes.", "No se guarda el contenido: solo las cifras."],
    image: "admin-uso",
    alt: "Panel de uso con las respuestas de Lemon, la voz y el coste del mes.",
  },
];
