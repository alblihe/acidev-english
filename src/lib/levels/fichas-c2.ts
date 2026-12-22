import "server-only";

import type { Ficha } from "./ficha";

/** Fichas de los temas de C2 (D-069), con el mismo formato que las demás. */
export const FICHAS_C2: Record<string, Ficha> = {
  "c2-ironia": {
    intro: "Decir lo contrario de lo que se piensa, o mucho menos: la ironía y el «understatement», muy típicos del inglés británico.",
    words: [
      ["Oh, brilliant", "genial (lo que faltaba)", "The train's cancelled. Oh, brilliant.", "Han cancelado el tren. Genial, lo que faltaba."],
      ["not exactly", "no precisamente", "The hotel wasn't exactly luxurious.", "El hotel no era precisamente de lujo."],
      ["a bit", "un poco (mucho)", "It's a bit cold for a swim, isn't it?", "Hace un poco de frío para bañarse, ¿no?"],
      ["I could have done without", "me sobraba", "I could have done without the traffic jam.", "El atasco me sobraba."],
      ["just what I needed", "lo que me faltaba", "A parking ticket. Just what I needed.", "Una multa. Lo que me faltaba."],
      ["Nice of you to…", "qué amable al… (con ironía)", "Nice of you to finally answer my email.", "Qué amable al contestar por fin mi correo."],
      ["It's certainly…", "desde luego es… (con duda)", "Your new haircut is certainly… bold.", "Tu nuevo corte es, desde luego… atrevido."],
      ["You don't say!", "¡no me digas! (sarcástico)", "It's hot in August? You don't say!", "¿Que hace calor en agosto? ¡No me digas!"],
    ],
    points: [
      {
        title: "La ironía depende del contexto",
        text: "Las palabras son positivas, pero la situación y el tono dicen lo contrario. Si algo sale mal y alguien dice «perfect», es ironía.",
        examples: [
          ["Lovely weather for a picnic! (bajo la lluvia)", "¡Qué tiempo tan bueno para un pícnic!"],
          ["Great job! (tras romper algo)", "¡Buen trabajo!"],
        ],
      },
      {
        title: "Understatement",
        text: "Quitar importancia a algo muy grande. Es educado y muy británico: «a bit», «rather», «not ideal».",
        examples: [
          ["The exam was not ideal.", "El examen fue un desastre."],
          ["We had a slight problem with the car.", "Tuvimos un problemón con el coche."],
        ],
      },
    ],
    tip: "El sarcasmo puede ofender. Úsalo con gente de confianza y fíjate en cómo lo usan los demás.",
  },
  "c2-dobles-sentidos": {
    intro: "Palabras corrientes con un segundo sentido menos conocido. Son la base de muchos juegos de palabras.",
    words: [
      ["fair", "justo / claro, rubio", "She has fair hair and blue eyes.", "Tiene el pelo rubio y los ojos azules."],
      ["lean", "apoyarse / delgado, escaso", "Choose lean meat for the stew.", "Elige carne magra para el guiso."],
      ["bear", "oso / soportar", "She couldn't bear the silence.", "No soportaba el silencio."],
      ["crusty", "crujiente / cascarrabias", "Our crusty neighbour hates noise.", "Nuestro vecino cascarrabias odia el ruido."],
      ["novel", "novela / original, nuevo", "They found a novel way to save energy.", "Encontraron una forma nueva de ahorrar energía."],
      ["discharge", "dar el alta / descargar", "Patients are discharged after two days.", "A los pacientes les dan el alta a los dos días."],
      ["pitch", "campo / tono / presentación", "Her voice has a very high pitch.", "Su voz es muy aguda."],
      ["pointed", "puntiagudo / con segundas", "He asked a pointed question about the budget.", "Hizo una pregunta con segundas sobre el presupuesto."],
    ],
    points: [
      {
        title: "El contexto elige el sentido",
        text: "La palabra que acompaña decide: «fair» con «hair» es rubio; con «decision», justo.",
        examples: [
          ["A fair decision", "Una decisión justa"],
          ["A fair-skinned child", "Un niño de piel clara"],
        ],
      },
      {
        title: "Juegos de palabras",
        text: "Los «puns» juegan con los dos sentidos a la vez. Para entenderlos, busca la palabra que encaja en las dos historias.",
        examples: [
          ["The baker's business is on a roll.", "Al panadero le va de maravilla (y «roll» es un bollo)."],
          ["A dentist's favourite time is tooth-hurty.", "La hora favorita del dentista es «two-thirty», que suena a «diente que duele»."],
        ],
      },
    ],
  },
  "c2-modismos": {
    intro: "Modismos de nivel muy alto, frecuentes en prensa y conversación culta.",
    words: [
      ["a storm in a teacup", "mucho ruido y pocas nueces", "The argument was a storm in a teacup.", "La discusión fue mucho ruido y pocas nueces."],
      ["a blessing in disguise", "un mal que trae un bien", "Losing that job was a blessing in disguise.", "Perder ese trabajo fue un mal que acabó trayendo un bien."],
      ["a red herring", "una pista falsa", "The missing key was a red herring.", "La llave perdida era una pista falsa."],
      ["steal someone's thunder", "robar el protagonismo", "Her brother stole her thunder at the wedding.", "Su hermano le robó el protagonismo en la boda."],
      ["take the biscuit", "ser el colmo", "His latest excuse really takes the biscuit.", "Su última excusa es el colmo."],
      ["on tenterhooks", "en ascuas", "She kept us on tenterhooks all evening.", "Nos tuvo en ascuas toda la tarde."],
      ["throw down the gauntlet", "lanzar un desafío", "The champion threw down the gauntlet.", "La campeona lanzó un desafío."],
      ["That's rich", "¡mira quién habla!", "That's rich, coming from the messiest person I know.", "Mira quién habla, la persona más desordenada que conozco."],
    ],
    points: [
      {
        title: "No se traducen palabra por palabra",
        text: "Busca el equivalente español, que a menudo usa otra imagen: «a storm in a teacup» es «mucho ruido y pocas nueces».",
        examples: [
          ["It's raining cats and dogs.", "Llueve a cántaros."],
          ["Speak of the devil!", "¡Hablando del rey de Roma!"],
        ],
      },
    ],
    tip: "Muchos modismos vienen de la historia o la literatura: el «gauntlet» era el guante de los caballeros.",
  },
  "c2-colocaciones": {
    intro: "Combinaciones cultas que distinguen un C2: verbos y adjetivos precisos en lugar de los de siempre.",
    words: [
      ["allay fears", "calmar los temores", "The doctor's words allayed our fears.", "Las palabras de la médica calmaron nuestros temores."],
      ["harbour doubts", "albergar dudas", "Many voters harbour doubts about the plan.", "Muchos votantes tienen dudas sobre el plan."],
      ["flatly refuse", "negarse en redondo", "The landlord flatly refused to lower the rent.", "El casero se negó en redondo a bajar el alquiler."],
      ["a foregone conclusion", "algo cantado", "The election result was a foregone conclusion.", "El resultado de las elecciones estaba cantado."],
      ["stem the tide", "frenar", "New rules aim to stem the tide of fake news.", "Las nuevas normas quieren frenar las noticias falsas."],
      ["a cursory glance", "un vistazo por encima", "A cursory glance at the menu was enough.", "Bastó un vistazo a la carta."],
      ["a vested interest", "un interés personal", "Banks have a vested interest in low rates.", "Los bancos tienen intereses en que los tipos estén bajos."],
      ["wield power", "ejercer el poder", "Few people wield as much influence as she does.", "Pocos tienen tanta influencia como ella."],
    ],
    points: [
      {
        title: "Registro culto",
        text: "Estas combinaciones son típicas de la prensa, los ensayos y los discursos. En una conversación informal sonarían muy formales.",
        examples: [
          ["They're worried. → They harbour concerns.", "Están preocupados. → Albergan inquietudes."],
          ["He said no. → He flatly refused.", "Dijo que no. → Se negó en redondo."],
        ],
      },
    ],
  },
  "c2-transformar": {
    intro: "Como en el C2 Proficiency: transformar una frase con expresiones fijas y cultas, usando la palabra que te dan.",
    words: [
      ["at a loss for words", "sin palabras", "The news left me at a loss for words.", "La noticia me dejó sin palabras."],
      ["no wonder", "con razón, no me extraña", "No wonder the shop is empty.", "Con razón la tienda está vacía."],
      ["the benefit of the doubt", "el beneficio de la duda", "The judge gave him the benefit of the doubt.", "El juez le concedió el beneficio de la duda."],
      ["everyone but", "todos menos", "Everyone but Tom passed the test.", "Aprobaron todos menos Tom."],
      ["at the mercy of", "a merced de", "Small boats are at the mercy of the sea.", "Los barcos pequeños están a merced del mar."],
      ["in the wake of", "a raíz de", "In the wake of the flood, many families moved.", "A raíz de la inundación, muchas familias se mudaron."],
      ["for the sake of", "por el simple hecho de / por el bien de", "Let's not change it for the sake of it.", "No lo cambiemos por cambiarlo."],
      ["on the verge of", "al borde de", "The species is on the verge of extinction.", "La especie está al borde de la extinción."],
    ],
    points: [
      {
        title: "Expresiones con preposición",
        text: "Muchas transformaciones de C2 piden una expresión fija con su preposición: at a loss, in the wake of, on the verge of. Apréndelas enteras.",
        examples: [
          ["She was close to tears. → She was on the verge of tears.", "Estaba a punto de llorar."],
          ["After the crisis… → In the wake of the crisis…", "Tras la crisis…"],
        ],
      },
    ],
  },
  "c2-matices": {
    intro: "Parejas que se confunden incluso en nivel alto: cada una con su matiz o su connotación.",
    words: [
      ["disinterested", "imparcial", "We need a disinterested judge.", "Necesitamos un juez imparcial."],
      ["infer", "deducir", "What can we infer from the data?", "¿Qué podemos deducir de los datos?"],
      ["economical", "que ahorra", "Buying in bulk is more economical.", "Comprar al por mayor sale más a cuenta."],
      ["childlike", "con inocencia de niño", "She has a childlike sense of fun.", "Tiene un sentido del humor de niña."],
      ["notorious", "de mala fama", "The road is notorious for accidents.", "La carretera tiene fama de peligrosa."],
      ["historic", "que pasa a la historia", "It was a historic day for the club.", "Fue un día histórico para el club."],
      ["frugal", "austero", "They live a frugal life in the country.", "Llevan una vida austera en el campo."],
      ["tactless", "sin tacto", "Asking her age was a little tactless.", "Preguntarle la edad fue un poco indiscreto."],
    ],
    points: [
      {
        title: "Connotación",
        text: "Dos palabras pueden significar casi lo mismo, pero una suena bien y la otra mal: frugal y miserly, childlike y childish, renowned y notorious.",
        examples: [
          ["He's frugal. / He's miserly.", "Es austero. / Es un avaro."],
          ["A childlike smile / Childish behaviour", "Una sonrisa de niño / Un comportamiento infantil"],
        ],
      },
      {
        title: "Imply o infer",
        text: "Quien habla «implies» (da a entender); quien escucha «infers» (deduce).",
        examples: [
          ["Are you implying I'm lazy?", "¿Insinúas que soy vago?"],
          ["I inferred that the meeting was cancelled.", "Deduje que se había cancelado la reunión."],
        ],
      },
    ],
  },
};
