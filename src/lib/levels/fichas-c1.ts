import "server-only";

import type { Ficha } from "./ficha";

/** Fichas de los temas de C1 (D-068), con el mismo formato que las demás. */
export const FICHAS_C1: Record<string, Ficha> = {
  "c1-colocaciones": {
    intro: "Palabras que van juntas en un inglés cuidado: qué verbo lleva cada nombre y qué adverbio va con cada adjetivo.",
    words: [
      ["bear in mind", "tener en cuenta", "Bear in mind that prices may change.", "Ten en cuenta que los precios pueden cambiar."],
      ["draw a conclusion", "sacar una conclusión", "The report draws three conclusions.", "El informe saca tres conclusiones."],
      ["heavily dependent on", "muy dependiente de", "The region is heavily dependent on farming.", "La región depende mucho de la agricultura."],
      ["come in for criticism", "recibir críticas", "The plan came in for some criticism.", "El plan recibió algunas críticas."],
      ["a slim chance", "una posibilidad remota", "There's only a slim chance of snow.", "Hay muy pocas posibilidades de que nieve."],
      ["fierce competition", "competencia feroz", "There's fierce competition for jobs.", "Hay muchísima competencia por los puestos."],
      ["a conscious effort", "un esfuerzo deliberado", "I'm making a conscious effort to listen more.", "Me esfuerzo a conciencia por escuchar más."],
      ["in the interests of", "en aras de, por", "In the interests of time, let's move on.", "Para no perder tiempo, sigamos."],
    ],
    points: [
      {
        title: "Verbo + nombre",
        text: "Muchos nombres eligen su verbo, y no siempre coincide con el español: se «draw» una conclusión, se «pay» atención, se «raise» una pregunta.",
        examples: [
          ["She raised an important question.", "Planteó una pregunta importante."],
          ["He paid close attention.", "Prestó mucha atención."],
        ],
      },
      {
        title: "Adverbio + adjetivo",
        text: "En C1 se cambia «very» por el adverbio que suena natural: highly, deeply, bitterly, utterly…",
        examples: [
          ["I was bitterly disappointed.", "Me llevé una decepción enorme."],
          ["It's highly unlikely.", "Es muy poco probable."],
        ],
      },
    ],
    tip: "Cuando aprendas una palabra nueva, apúntala con las que suelen acompañarla, no sola.",
  },
  "c1-huecos": {
    intro: "Como en la parte 2 de Use of English del C1 Advanced: palabras cortas que unen la frase.",
    words: [
      ["only then", "solo entonces", "Only then did they apologise.", "Solo entonces se disculparon."],
      ["no matter how", "por mucho que", "No matter how early I leave, I'm late.", "Por muy pronto que salga, llego tarde."],
      ["as long as", "siempre que", "I'll help, as long as you ask nicely.", "Te ayudo, siempre que lo pidas bien."],
      ["it's high time", "ya va siendo hora", "It's high time you cleaned your room.", "Ya va siendo hora de que ordenes tu cuarto."],
      ["not only… but also", "no solo… sino también", "She not only sings but also dances.", "No solo canta, sino que también baila."],
      ["had it not been for", "de no ser por", "Had it not been for the map, we'd be lost.", "De no ser por el mapa, estaríamos perdidos."],
      ["albeit", "aunque (formal)", "It worked, albeit slowly.", "Funcionó, aunque despacio."],
      ["hardly… when", "apenas… cuando", "Hardly had we started when it rained.", "Apenas habíamos empezado cuando llovió."],
    ],
    points: [
      {
        title: "Mira antes y después del hueco",
        text: "El hueco suele ser una preposición, un auxiliar, un pronombre o un conector. Lo que va detrás dice qué falta: un -ing, un nombre, una frase completa…",
        examples: [
          ["She's interested in learning Greek.", "Le interesa aprender griego."],
          ["It depends on the weather.", "Depende del tiempo."],
        ],
      },
      {
        title: "Parejas que van juntas",
        text: "Hardly y scarcely van con when; no sooner, con than; not only, con but also.",
        examples: [
          ["No sooner had he arrived than he left.", "Nada más llegar, se fue."],
          ["Scarcely had I closed my eyes when the alarm rang.", "Apenas había cerrado los ojos cuando sonó la alarma."],
        ],
      },
    ],
  },
  "c1-formar-palabras": {
    intro: "Como en la parte 3 de Use of English: cambiar una palabra para que encaje, a menudo con prefijos y sufijos.",
    words: [
      ["reliable", "fiable", "We need a reliable car.", "Necesitamos un coche fiable."],
      ["appearance", "aparición, aspecto", "He cares a lot about his appearance.", "Le importa mucho su aspecto."],
      ["comparable", "comparable, parecido", "The two salaries are comparable.", "Los dos sueldos son parecidos."],
      ["strengthen", "fortalecer", "The bridge was strengthened last year.", "Reforzaron el puente el año pasado."],
      ["unacceptable", "inaceptable", "The delay is unacceptable.", "El retraso es inaceptable."],
      ["independence", "independencia", "Moving out gave her independence.", "Irse de casa le dio independencia."],
      ["hesitation", "duda, vacilación", "There was a moment's hesitation.", "Hubo un momento de duda."],
      ["disobedience", "desobediencia", "Civil disobedience can be peaceful.", "La desobediencia civil puede ser pacífica."],
    ],
    points: [
      {
        title: "Los prefijos negativos",
        text: "Un-, in-, im-, il-, ir-, dis- y mis- dan el sentido contrario, pero cada palabra lleva el suyo y no siempre coincide con el español.",
        examples: [
          ["That's illegal.", "Eso es ilegal."],
          ["I misunderstood you.", "Te entendí mal."],
        ],
      },
      {
        title: "De adjetivo a verbo",
        text: "Con -en, -ise o -ify se forman verbos: wide → widen, modern → modernise, simple → simplify.",
        examples: [
          ["They want to widen the road.", "Quieren ensanchar la carretera."],
          ["Let me simplify the explanation.", "Déjame simplificar la explicación."],
        ],
      },
    ],
    tip: "A veces hay que cambiar la palabra dos veces: un prefijo y un sufijo, como en un-reli-able.",
  },
  "c1-transformar": {
    intro: "Como en la parte 4 de Use of English: decir lo mismo con otra estructura, usando la palabra que te dan.",
    words: [
      ["no sooner… than", "nada más…", "No sooner had she sat down than she fell asleep.", "Nada más sentarse, se quedó dormida."],
      ["on no account", "bajo ningún concepto", "On no account should you sign it.", "No lo firmes bajo ningún concepto."],
      ["I wish I had…", "ojalá hubiera…", "I wish I had brought a coat.", "Ojalá hubiera traído un abrigo."],
      ["there's no point in", "no tiene sentido", "There's no point in arguing about it.", "No tiene sentido discutir por eso."],
      ["be bound to", "seguro que…", "It's bound to be busy on Saturday.", "Seguro que el sábado hay mucha gente."],
      ["had I known", "si hubiera sabido", "Had I known, I would have called.", "Si lo hubiera sabido, habría llamado."],
      ["be likely to", "ser probable que", "Prices are likely to fall.", "Es probable que bajen los precios."],
      ["in spite of", "a pesar de", "In spite of the noise, I slept.", "A pesar del ruido, dormí."],
    ],
    points: [
      {
        title: "La palabra que te dan no cambia",
        text: "Hay que usarla tal cual, y escribir entre tres y seis palabras. Las contracciones cuentan como dos.",
        examples: [
          ["It's possible that he forgot. → He may have forgotten.", "Es posible que se le olvidara."],
          ["She started work in 2020. → She has worked here since 2020.", "Trabaja aquí desde 2020."],
        ],
      },
    ],
  },
  "c1-registro": {
    intro: "El mismo mensaje en tono formal o informal: qué palabras elegir para una carta, un informe o un mensaje a un amigo.",
    words: [
      ["enquire", "informarse, consultar (formal)", "I'm writing to enquire about the course.", "Le escribo para informarme sobre el curso."],
      ["purchase", "comprar (formal)", "Proof of purchase is required.", "Hace falta el justificante de compra."],
      ["require", "necesitar (formal)", "Visitors require a pass.", "Los visitantes necesitan un pase."],
      ["assist", "ayudar (formal)", "Staff will assist you.", "El personal le ayudará."],
      ["inconvenience", "molestia", "Sorry for the inconvenience.", "Disculpe las molestias."],
      ["I would be grateful if…", "le agradecería que…", "I would be grateful if you could reply soon.", "Le agradecería que respondiera pronto."],
      ["Fancy…?", "¿te apetece…? (informal)", "Fancy going to the cinema?", "¿Te apetece ir al cine?"],
      ["Cheers!", "¡gracias! (informal)", "Cheers for the lift!", "¡Gracias por traerme!"],
    ],
    points: [
      {
        title: "Formal: palabras largas, sin contracciones",
        text: "En una carta formal o un informe se evitan las contracciones y los phrasal verbs, y se usan palabras de origen latino: obtain, request, indicate.",
        examples: [
          ["We regret to inform you that…", "Lamentamos comunicarle que…"],
          ["Please find attached the document.", "Le adjunto el documento."],
        ],
      },
      {
        title: "Informal: cercano y directo",
        text: "Con amigos se usan contracciones, phrasal verbs y frases cortas: get, find out, sort out.",
        examples: [
          ["Let me know when you're free.", "Avísame cuando estés libre."],
          ["We'll sort it out tomorrow.", "Mañana lo arreglamos."],
        ],
      },
    ],
    tip: "En una carta formal, si empiezas con «Dear Sir or Madam», termina con «Yours faithfully»; si usas el nombre, con «Yours sincerely».",
  },
  "c1-phrasal-verbs": {
    intro: "Phrasal verbs de nivel avanzado, muy frecuentes en noticias, trabajo y conversación.",
    words: [
      ["come up against", "toparse con", "They came up against strong opposition.", "Se toparon con una fuerte oposición."],
      ["brush up on", "repasar, refrescar", "I'll brush up on my grammar.", "Repasaré la gramática."],
      ["call off", "cancelar", "The concert was called off.", "Se canceló el concierto."],
      ["own up to", "confesar, reconocer", "Nobody owned up to the mess.", "Nadie reconoció haber montado el lío."],
      ["wear off", "pasarse (un efecto)", "The anaesthetic will wear off soon.", "Se pasará pronto el efecto de la anestesia."],
      ["talk someone into", "convencer para", "She talked him into buying it.", "Lo convenció para que lo comprara."],
      ["phase out", "retirar poco a poco", "Old buses are being phased out.", "Están retirando poco a poco los autobuses viejos."],
      ["hold on", "esperar un momento", "Hold on, I'll get a pen.", "Espera, que cojo un boli."],
    ],
    points: [
      {
        title: "Una partícula, varios sentidos",
        text: "La partícula da pistas: off suele ser «apagar, quitar o cancelar»; up, «completar o aumentar»; out, «hasta el final o fuera».",
        examples: [
          ["The pain wore off.", "Se pasó el dolor."],
          ["They sold out in an hour.", "Lo agotaron en una hora."],
        ],
      },
      {
        title: "Con tres palabras",
        text: "Algunos llevan dos partículas y el complemento va siempre al final: come up against, own up to, brush up on.",
        examples: [
          ["I'm looking forward to it.", "Tengo muchas ganas."],
          ["She can't put up with the noise.", "No soporta el ruido."],
        ],
      },
    ],
  },
  "c1-inversion": {
    intro: "Estructuras para dar énfasis o sonar formal: inversión tras palabras negativas y frases partidas.",
    words: [
      ["Not until…", "hasta que no…", "Not until the end did she smile.", "Hasta el final no sonrió."],
      ["Little did I know", "poco me imaginaba", "Little did I know what was coming.", "Poco me imaginaba lo que se venía."],
      ["What I need is…", "lo que necesito es…", "What I need is a break.", "Lo que necesito es un descanso."],
      ["It was… that…", "fue… cuando/quien…", "It was in Rome that they met.", "Fue en Roma donde se conocieron."],
      ["Seldom", "rara vez", "Seldom does it snow here.", "Rara vez nieva aquí."],
      ["So… that", "tan… que", "So cold was the water that we got out.", "El agua estaba tan fría que salimos."],
      ["Should you…", "si (formal)", "Should you need anything, call.", "Si necesita algo, llame."],
      ["Under no circumstances", "bajo ningún concepto", "Under no circumstances will we accept it.", "No lo aceptaremos bajo ningún concepto."],
    ],
    points: [
      {
        title: "Inversión tras palabras negativas",
        text: "Con not until, little, seldom, under no circumstances, only then o so + adjetivo al principio, el auxiliar va antes del sujeto. Si no hay auxiliar, se añade do, does o did.",
        examples: [
          ["Rarely does he make mistakes.", "Rara vez comete errores."],
          ["Only later did I understand.", "Solo más tarde lo entendí."],
        ],
      },
      {
        title: "Condicionales sin if",
        text: "Should, had y were pueden ir al principio en lugar de if. Suena formal.",
        examples: [
          ["Were I you, I'd accept.", "Yo que tú, aceptaría."],
          ["Had we left earlier, we'd have made it.", "Si hubiéramos salido antes, habríamos llegado."],
        ],
      },
    ],
  },
  "c1-matices": {
    intro: "Palabras parecidas con matices distintos: para mirar, moverse o describir, y adverbios que suavizan o refuerzan.",
    words: [
      ["stare", "mirar fijamente", "Everyone stared at the stranger.", "Todos miraban fijamente al desconocido."],
      ["glance", "echar un vistazo", "He glanced at the clock.", "Echó un vistazo al reloj."],
      ["tremble", "temblar", "Her hands were trembling.", "Le temblaban las manos."],
      ["astonished", "asombrado", "We were astonished at the view.", "Nos quedamos asombrados con las vistas."],
      ["thrifty", "ahorrador", "My grandmother was very thrifty.", "Mi abuela era muy ahorradora."],
      ["tedious", "pesado, tedioso", "Filling in forms is tedious.", "Rellenar formularios es un rollo."],
      ["creep", "moverse con sigilo", "The fox crept towards the henhouse.", "El zorro se acercó sigiloso al gallinero."],
      ["somewhat", "algo, un tanto", "The plan seems somewhat risky.", "El plan parece un tanto arriesgado."],
    ],
    points: [
      {
        title: "Positivo o negativo",
        text: "Algunas palabras dicen lo mismo con otro tono: thrifty y stingy, slim y skinny, confident y arrogant.",
        examples: [
          ["She's slim. / She's skinny.", "Es delgada. / Está flaca."],
          ["He's confident. / He's arrogant.", "Tiene seguridad. / Es un creído."],
        ],
      },
      {
        title: "Suavizar y reforzar",
        text: "Slightly, somewhat y rather suavizan; utterly, deeply y highly refuerzan.",
        examples: [
          ["I'm slightly worried.", "Estoy un poco preocupado."],
          ["It was utterly ridiculous.", "Fue completamente ridículo."],
        ],
      },
    ],
  },
};
