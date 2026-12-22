import type { TutorMission } from "@/lib/ai/types";
import type { SceneLevel } from "@/lib/scenes/content";

/**
 * Misiones de conversación (D-062): una situación con tres objetivos. Lemon
 * hace un papel y, al terminar, marca qué objetivos se han cumplido.
 *
 * Textos propios. Las palabras clave solo las usa el modo demostración para
 * marcar los objetivos sin IA: con la IA real, decide el modelo.
 */

export type MissionGoal = {
  /** Lo que ve el alumno. */
  es: string;
  /** Lo que lee la IA para comprobarlo. */
  en: string;
  /** Modo demostración: el objetivo se da por cumplido si aparece alguna. */
  keywords: string[];
};

export type Mission = {
  slug: string;
  level: SceneLevel;
  title: string;
  /** Qué tiene que hacer, en una frase y en español. */
  summary: string;
  /** El papel de Lemon y la situación, para la IA. */
  role: string;
  setting: string;
  /** Primer mensaje del modo demostración. */
  opener: string;
  goals: [MissionGoal, MissionGoal, MissionGoal];
};

export const MISSIONS: Mission[] = [
  // --- Inicial ---------------------------------------------------------------
  {
    slug: "helado",
    level: "inicial",
    title: "Un helado, por favor",
    summary: "Compra un helado en la heladería de la playa.",
    role: "a friendly ice cream seller",
    setting: "an ice cream stand on the beach on a sunny day",
    opener: "Hello! Welcome to my ice cream stand. It's a hot day! What would you like?",
    goals: [
      {
        es: "Pide un helado de un sabor",
        en: "Ask for an ice cream of a flavour",
        keywords: ["ice cream", "chocolate", "vanilla", "strawberry", "lemon"],
      },
      { es: "Pregunta cuánto cuesta", en: "Ask how much it is", keywords: ["how much"] },
      { es: "Da las gracias", en: "Say thank you", keywords: ["thank", "thanks"] },
    ],
  },
  {
    slug: "nueva-amiga",
    level: "inicial",
    title: "Una amiga nueva",
    summary: "Conoce a una niña nueva en el parque.",
    role: "Pip, a new girl at the park who is a bit shy",
    setting: "a playground in the park after school",
    opener: "Hi! I'm Pip. I'm new here. What's your name?",
    goals: [
      {
        es: "Di cómo te llamas",
        en: "Say their name (any name is fine, a nickname too)",
        keywords: ["my name", "i'm", "i am"],
      },
      {
        es: "Di cuántos años tienes",
        en: "Say how old they are",
        keywords: ["years old", "i'm six", "i'm seven", "i'm eight", "i'm nine"],
      },
      {
        es: "Invítala a jugar",
        en: "Invite Pip to play",
        keywords: ["let's play", "play with", "do you want to play", "can we play"],
      },
    ],
  },
  {
    slug: "mi-mascota",
    level: "inicial",
    title: "Mi mascota",
    summary: "Cuéntale a Lemon cómo es tu mascota, real o inventada.",
    role: "Lemon, curious about animals",
    setting: "a chat about pets; the learner's pet can be real or imaginary",
    opener: "Hi! I love animals. Have you got a pet? It can be a real pet or a pet you imagine!",
    goals: [
      {
        es: "Di qué animal es",
        en: "Say what animal the pet is",
        keywords: ["dog", "cat", "fish", "rabbit", "bird", "hamster", "turtle", "horse"],
      },
      {
        es: "Di de qué color es",
        en: "Say what colour it is",
        keywords: ["black", "white", "brown", "grey", "gray", "orange", "yellow", "green", "blue", "red", "pink"],
      },
      {
        es: "Di algo que le guste hacer",
        en: "Say something the pet likes doing",
        keywords: ["likes", "loves", "can run", "can jump", "can swim"],
      },
    ],
  },
  {
    slug: "picnic",
    level: "inicial",
    title: "Preparamos un picnic",
    summary: "Decide con Lemon qué llevar al picnic.",
    role: "Lemon, packing a picnic basket with the learner",
    setting: "the kitchen, getting ready for a picnic in the park",
    opener: "Let's have a picnic! I've got a big basket. What food can we take?",
    goals: [
      {
        es: "Di dos comidas que quieres llevar",
        en: "Name two foods to take",
        keywords: ["sandwich", "apple", "banana", "cake", "cheese", "bread", "biscuit", "cookie", "orange", "crisps"],
      },
      {
        es: "Di qué quieres beber",
        en: "Say what they want to drink",
        keywords: ["water", "juice", "milk", "lemonade"],
      },
      {
        es: "Di algo que no te gusta",
        en: "Say something they don't like",
        keywords: ["don't like", "do not like", "i hate"],
      },
    ],
  },
  {
    slug: "cumpleanos",
    level: "inicial",
    title: "¡Feliz cumpleaños!",
    summary: "Ve al cumpleaños de Lemon y llévale un regalo.",
    role: "Lemon, on Lemon's birthday, opening the door to a guest",
    setting: "Lemon's birthday party at home",
    opener: "Oh, hello! Come in, come in! It's my birthday party today!",
    goals: [
      { es: "Felicita a Lemon", en: "Say happy birthday", keywords: ["happy birthday"] },
      {
        es: "Dale un regalo y di qué es",
        en: "Give a present and say what it is",
        keywords: ["present", "gift", "this is for you", "for you"],
      },
      { es: "Pregunta cuántos años cumple", en: "Ask how old Lemon is", keywords: ["how old"] },
    ],
  },

  // --- A1–A2 -----------------------------------------------------------------
  {
    slug: "cafeteria",
    level: "a1_a2",
    title: "En la cafetería",
    summary: "Pide algo de comer y de beber y paga.",
    role: "a waiter in a small café",
    setting: "a busy café in town on a Saturday morning",
    opener: "Good morning! Here's the menu. Are you ready to order?",
    goals: [
      {
        es: "Pide algo de comer y algo de beber",
        en: "Order something to eat and something to drink",
        keywords: ["i'd like", "i would like", "can i have", "could i have"],
      },
      {
        es: "Pregunta si tienen algo sin un ingrediente",
        en: "Ask if they have something without an ingredient (for example without milk or nuts)",
        keywords: ["without", "no milk", "allergic"],
      },
      { es: "Pide la cuenta", en: "Ask for the bill", keywords: ["the bill", "the check", "how much", "can i pay"] },
    ],
  },
  {
    slug: "billete-tren",
    level: "a1_a2",
    title: "Un billete de tren",
    summary: "Compra un billete en la estación.",
    role: "a ticket seller at a train station",
    setting: "the ticket office of a train station",
    opener: "Hello! Where would you like to go today?",
    goals: [
      {
        es: "Di a dónde vas",
        en: "Say where they are going",
        keywords: ["to ", "ticket to", "i'm going", "i want to go"],
      },
      {
        es: "Elige billete de ida o de ida y vuelta",
        en: "Choose a single or a return ticket",
        keywords: ["single", "return", "one way", "round trip"],
      },
      {
        es: "Pregunta a qué hora sale el tren",
        en: "Ask what time the train leaves",
        keywords: ["what time", "when does", "leave", "depart"],
      },
    ],
  },
  {
    slug: "el-camino",
    level: "a1_a2",
    title: "¿Por dónde se va?",
    summary: "Te has perdido: pregunta cómo llegar al museo.",
    role: "a friendly local person in the street",
    setting: "a street in a city the learner is visiting",
    opener: "Hi there! You look a bit lost. Can I help you?",
    goals: [
      {
        es: "Pregunta cómo llegar al museo",
        en: "Ask how to get to the museum",
        keywords: ["how do i get", "how can i get", "where is", "the way to"],
      },
      { es: "Pregunta si está lejos", en: "Ask if it is far", keywords: ["far", "how long", "minutes"] },
      {
        es: "Repite el camino para comprobarlo",
        en: "Repeat the directions back to check them",
        keywords: ["so i", "turn left", "turn right", "go straight", "first", "second"],
      },
    ],
  },
  {
    slug: "fin-de-semana",
    level: "a1_a2",
    title: "Planes para el sábado",
    summary: "Queda con Lemon para hacer algo el fin de semana.",
    role: "Lemon, a friend who is free on Saturday",
    setting: "a phone chat with a friend about weekend plans",
    opener: "Hey! I'm free this Saturday. Do you want to do something?",
    goals: [
      {
        es: "Propón un plan",
        en: "Suggest a plan",
        keywords: ["let's", "why don't we", "how about", "shall we", "we could"],
      },
      {
        es: "Quedad a una hora",
        en: "Agree on a time",
        keywords: ["o'clock", "at ", "pm", "am", "half past", "morning", "afternoon"],
      },
      {
        es: "Decid dónde os veis",
        en: "Agree on a meeting place",
        keywords: ["meet", "see you at", "in front of", "outside"],
      },
    ],
  },
  {
    slug: "zapatillas",
    level: "a1_a2",
    title: "Cambiar unas zapatillas",
    summary: "Devuelve unas zapatillas que te quedan pequeñas.",
    role: "a shop assistant in a shoe shop",
    setting: "a shoe shop; the learner bought trainers yesterday",
    opener: "Hello! How can I help you today?",
    goals: [
      {
        es: "Explica cuál es el problema",
        en: "Explain the problem (for example the trainers are too small)",
        keywords: ["too small", "too big", "don't fit", "doesn't fit", "small", "broken"],
      },
      {
        es: "Pide otra talla o tu dinero",
        en: "Ask for another size or a refund",
        keywords: ["another size", "bigger", "size", "refund", "money back", "change"],
      },
      { es: "Di que tienes el tique", en: "Say they have the receipt", keywords: ["receipt", "ticket"] },
    ],
  },

  // --- B1 --------------------------------------------------------------------
  {
    slug: "hotel",
    level: "b1",
    title: "Un problema en el hotel",
    summary: "Tu habitación tiene un problema: arréglalo en recepción.",
    role: "a hotel receptionist",
    setting: "the reception desk of a hotel; the learner's room has a problem",
    opener: "Good evening, reception. How can I help you?",
    goals: [
      {
        es: "Explica el problema de la habitación",
        en: "Explain what is wrong with the room",
        keywords: ["doesn't work", "isn't working", "broken", "noisy", "dirty", "cold", "problem"],
      },
      {
        es: "Pide una solución concreta",
        en: "Ask for a specific solution",
        keywords: ["could you", "would it be possible", "another room", "change rooms", "send someone", "fix"],
      },
      {
        es: "Pregunta cuánto tardarán",
        en: "Ask how long it will take",
        keywords: ["how long", "when", "tonight", "today"],
      },
    ],
  },
  {
    slug: "medico",
    level: "b1",
    title: "En el médico",
    summary: "Explica al médico qué te pasa y entiende qué hacer.",
    role: "a family doctor",
    setting: "a doctor's surgery; the learner feels unwell",
    opener: "Hello, come in and sit down. What seems to be the problem?",
    goals: [
      {
        es: "Describe dos síntomas",
        en: "Describe two symptoms",
        keywords: ["headache", "sore throat", "temperature", "fever", "cough", "hurts", "pain", "dizzy", "tired"],
      },
      {
        es: "Di desde cuándo te pasa",
        en: "Say how long they have felt like this",
        keywords: ["since", "for two", "for three", "days", "yesterday", "week"],
      },
      {
        es: "Pregunta qué tienes que hacer",
        en: "Ask what they should do or take",
        keywords: ["what should i", "should i", "how often", "medicine", "take"],
      },
    ],
  },
  {
    slug: "entrevista",
    level: "b1",
    title: "Entrevista para un trabajo de verano",
    summary: "Consigue un trabajo de verano en un campamento.",
    role: "the manager of a summer camp interviewing candidates",
    setting: "a job interview for a summer job at a children's camp",
    opener: "Thanks for coming. So, tell me a little about yourself.",
    goals: [
      {
        es: "Habla de tu experiencia o tus cualidades",
        en: "Talk about their experience or strengths",
        keywords: ["experience", "i've worked", "i have worked", "i'm good at", "patient", "responsible", "i can"],
      },
      {
        es: "Explica por qué quieres el trabajo",
        en: "Explain why they want the job",
        keywords: ["because", "i'd like", "i would like", "i want to", "i enjoy"],
      },
      {
        es: "Haz una pregunta sobre el trabajo",
        en: "Ask a question about the job",
        keywords: ["how many hours", "when does", "what will", "is there", "do i need", "?"],
      },
    ],
  },
  {
    slug: "piso-compartido",
    level: "b1",
    title: "El compañero de piso",
    summary: "Habla con tu compañero de piso sobre la limpieza.",
    role: "Sam, a flatmate who never cleans the kitchen",
    setting: "the shared kitchen of a flat; there are dirty dishes everywhere",
    opener: "Oh, hi! Sorry about the mess, I'll do it later. What's up?",
    goals: [
      {
        es: "Explica qué te molesta, con educación",
        en: "Politely explain what bothers them",
        keywords: ["i'm a bit", "it bothers", "i don't mind", "the thing is", "dishes", "mess"],
      },
      {
        es: "Propón un reparto de tareas",
        en: "Suggest a way to share the chores",
        keywords: ["what if", "how about", "we could", "rota", "take turns", "every"],
      },
      {
        es: "Llegad a un acuerdo",
        en: "Reach an agreement",
        keywords: ["deal", "agreed", "ok then", "sounds good", "fair"],
      },
    ],
  },
  {
    slug: "viaje-amigos",
    level: "b1",
    title: "Organizar un viaje",
    summary: "Decide con Lemon a dónde ir de viaje y cómo.",
    role: "Lemon, a friend planning a short trip with the learner",
    setting: "two friends planning a weekend trip together",
    opener: "So, we've got a long weekend coming up. Where should we go?",
    goals: [
      {
        es: "Propón un destino y di por qué",
        en: "Suggest a destination and give a reason",
        keywords: ["because", "it's got", "it has", "we could go"],
      },
      {
        es: "Compara dos formas de viajar",
        en: "Compare two ways of travelling",
        keywords: ["cheaper", "faster", "more comfortable", "better than", "than"],
      },
      {
        es: "Decidid dónde dormir",
        en: "Decide where to stay",
        keywords: ["hotel", "hostel", "campsite", "apartment", "stay"],
      },
    ],
  },

  // --- B2 --------------------------------------------------------------------
  {
    slug: "reclamacion",
    level: "b2",
    title: "Una reclamación por teléfono",
    summary: "Tu pedido llegó roto: consigue una solución.",
    role: "a customer service agent for an online shop who follows the script a little too closely",
    setting: "a phone call to customer service; the learner's order arrived damaged",
    opener: "Thank you for calling. My name is Alex. How may I assist you today?",
    goals: [
      {
        es: "Explica qué ha pasado con detalle",
        en: "Explain in detail what happened",
        keywords: ["arrived", "damaged", "broken", "ordered", "delivery"],
      },
      {
        es: "Insiste con educación si no te ofrecen lo que quieres",
        en: "Politely insist when the first offer is not good enough",
        keywords: ["i'm afraid", "i understand, but", "that's not", "i'd rather", "i would prefer"],
      },
      {
        es: "Cierra un acuerdo y confirma los pasos",
        en: "Close a deal and confirm the next steps",
        keywords: ["so just to confirm", "to confirm", "so you'll", "and then", "by when"],
      },
    ],
  },
  {
    slug: "debate-deberes",
    level: "b2",
    title: "Debate: ¿deberes sí o no?",
    summary: "Defiende tu opinión sobre los deberes ante Lemon.",
    role: "Lemon, playing devil's advocate in a friendly debate",
    setting: "a friendly debate about whether schools should give homework",
    opener: "Here's a question for you: should schools get rid of homework completely? What's your view?",
    goals: [
      {
        es: "Da tu opinión con dos argumentos",
        en: "Give an opinion with two arguments",
        keywords: ["firstly", "first of all", "another reason", "what's more", "moreover", "also"],
      },
      {
        es: "Rebate un argumento de Lemon",
        en: "Counter one of Lemon's arguments",
        keywords: ["i see your point", "that may be true", "however", "but", "on the other hand"],
      },
      {
        es: "Concluye resumiendo tu postura",
        en: "Conclude by summing up their position",
        keywords: ["to sum up", "all in all", "in conclusion", "overall"],
      },
    ],
  },
  {
    slug: "piso-alquiler",
    level: "b2",
    title: "Negociar el alquiler",
    summary: "Visita un piso y negocia las condiciones.",
    role: "a landlord showing a flat to a possible tenant",
    setting: "a flat viewing; the flat is nice but a bit expensive",
    opener: "Here we are! It's bright, quiet, and close to the station. What do you think?",
    goals: [
      {
        es: "Pregunta qué incluye el precio",
        en: "Ask what the rent includes",
        keywords: ["include", "bills", "deposit", "furnished"],
      },
      {
        es: "Señala un inconveniente",
        en: "Point out a drawback",
        keywords: ["a bit", "rather", "the only thing", "i noticed", "although"],
      },
      {
        es: "Propón otro precio o condición",
        en: "Propose a different price or condition",
        keywords: ["would you consider", "would you accept", "if i", "how about", "lower"],
      },
    ],
  },
  {
    slug: "voluntariado",
    level: "b2",
    title: "Convencer a un amigo",
    summary: "Convence a Lemon para hacer voluntariado contigo.",
    role: "Lemon, a friend who is busy and not keen at first",
    setting: "a chat between friends about joining a volunteering project",
    opener: "Volunteering? I don't know… I'm really busy these days. Why should I?",
    goals: [
      {
        es: "Explica en qué consiste el voluntariado",
        en: "Explain what the volunteering involves",
        keywords: ["we'd", "we would", "it involves", "the idea is", "helping"],
      },
      {
        es: "Responde a una excusa de Lemon",
        en: "Answer one of Lemon's excuses",
        keywords: ["i know you're busy", "only", "just", "it doesn't take", "even if"],
      },
      {
        es: "Usa un condicional para convencer",
        en: "Use a conditional sentence to persuade",
        keywords: ["if you", "you'd", "you would", "imagine"],
      },
    ],
  },
  {
    slug: "presentacion",
    level: "b2",
    title: "Presentar una idea",
    summary: "Presenta una idea para mejorar tu barrio y responde preguntas.",
    role: "a member of the local council listening to young people's ideas",
    setting: "a short meeting where young people present ideas to improve the neighbourhood",
    opener: "Welcome. We have a few minutes. What idea would you like to present?",
    goals: [
      {
        es: "Presenta la idea y el problema que resuelve",
        en: "Present the idea and the problem it solves",
        keywords: ["my idea", "the problem", "at the moment", "we propose", "i'd like to propose"],
      },
      {
        es: "Explica cómo se haría",
        en: "Explain how it would work",
        keywords: ["it would", "we could", "first", "then", "cost"],
      },
      {
        es: "Responde a una pregunta difícil",
        en: "Answer a difficult question from the council",
        keywords: ["that's a good question", "good point", "well,", "actually"],
      },
    ],
  },
  {
    slug: "c1-reclamacion",
    level: "c1",
    title: "Una reclamación por teléfono",
    summary: "Reclama con firmeza y educación por un pedido que no ha llegado.",
    role: "Lemon, playing a polite but unhelpful customer service agent",
    setting: "a phone call to a company about an expensive order that never arrived",
    opener: "Good afternoon, you're through to customer services. How may I help you today?",
    goals: [
      {
        es: "Explica el problema con detalle y en tono formal",
        en: "Explain the problem in detail and in a formal register",
        keywords: ["i'm calling regarding", "i placed an order", "i would like to", "regarding", "order number"],
      },
      {
        es: "Rechaza con educación la primera solución",
        en: "Politely reject the first solution offered",
        keywords: ["i'm afraid", "with all due respect", "that's not acceptable", "i appreciate", "unfortunately"],
      },
      {
        es: "Consigue un compromiso concreto con fecha",
        en: "Obtain a specific commitment with a date",
        keywords: ["could you confirm", "by when", "in writing", "guarantee", "by friday", "by monday"],
      },
    ],
  },
  {
    slug: "c1-debate-ia",
    level: "c1",
    title: "Debate: ¿la IA en clase?",
    summary: "Defiende una postura matizada sobre la inteligencia artificial en la educación.",
    role: "Lemon, a sharp debate opponent who challenges every argument",
    setting: "a formal debate on whether students should be allowed to use AI tools for schoolwork",
    opener: "Let's get straight to it: should students be allowed to use AI for their homework? Make your case.",
    goals: [
      {
        es: "Presenta una postura matizada, no de blanco o negro",
        en: "Present a nuanced position rather than a black-and-white one",
        keywords: ["it depends", "to some extent", "while it's true", "on the one hand", "up to a point"],
      },
      {
        es: "Usa una estructura enfática o una inversión",
        en: "Use an emphatic structure or an inversion",
        keywords: ["what worries me", "what i'd argue", "not only", "never have", "rarely", "it's the"],
      },
      {
        es: "Reconoce un buen argumento de Lemon y rebátelo",
        en: "Concede one of Lemon's points and then rebut it",
        keywords: ["fair point", "i take your point", "granted", "admittedly", "even so", "that said"],
      },
    ],
  },
  {
    slug: "c1-entrevista-beca",
    level: "c1",
    title: "Entrevista para una beca",
    summary: "Convence a un comité de que te dé una beca para estudiar fuera.",
    role: "Lemon, a demanding interviewer on a scholarship committee",
    setting: "an interview for a scholarship to study abroad for a year",
    opener: "Thank you for coming in. To begin with, why do you feel you deserve this scholarship over the other candidates?",
    goals: [
      {
        es: "Habla de un logro concreto con detalles",
        en: "Describe a specific achievement in detail",
        keywords: ["i managed to", "i was responsible for", "i organised", "i led", "i achieved"],
      },
      {
        es: "Explica cómo superaste una dificultad",
        en: "Explain how you overcame a difficulty",
        keywords: ["overcome", "despite", "challenge", "setback", "it taught me"],
      },
      {
        es: "Explica qué aportarías y qué esperas aprender",
        en: "Explain what you would contribute and hope to learn",
        keywords: ["i would bring", "contribute", "i hope to", "i'm keen to", "in return"],
      },
    ],
  },
  {
    slug: "c2-debate-ironia",
    level: "c1",
    title: "Debate con ironía: ¿redes sí o no?",
    summary: "Debate con Lemon, que usa la ironía y los dobles sentidos. Contesta con el mismo ingenio.",
    role: "Lemon, a witty and ironic debate opponent who uses understatement and wordplay",
    setting: "a lively debate on whether social media has made people more or less connected",
    opener: "Social media has brought us all closer together. Just look at families sitting round the dinner table, staring lovingly at their phones. Don't you agree?",
    goals: [
      {
        es: "Detecta la ironía de Lemon y respóndela",
        en: "Spot Lemon's irony and respond to it",
        keywords: ["ironic", "sarcastic", "you don't say", "not exactly", "i see what you did", "nice try"],
      },
      {
        es: "Usa tú un «understatement» o una ironía",
        en: "Use an understatement or irony of their own",
        keywords: ["a bit", "slightly", "not exactly", "hardly", "a tad", "not ideal"],
      },
      {
        es: "Defiende tu postura con un ejemplo concreto",
        en: "Defend their position with a specific example",
        keywords: ["for instance", "for example", "take", "case in point", "such as"],
      },
    ],
  },
  {
    slug: "c2-debate-clasicos",
    level: "c1",
    title: "Debate: ¿hay que leer los clásicos?",
    summary: "Discute con Lemon si los clásicos de la literatura siguen teniendo sentido hoy.",
    role: "Lemon, an erudite but provocative literary critic",
    setting: "a debate on whether schools should keep teaching classic literature",
    opener: "Frankly, I think the classics belong in museums, not classrooms. Why should anyone read Dickens in the age of streaming?",
    goals: [
      {
        es: "Cita o menciona una obra o un autor concreto",
        en: "Mention a specific work or author",
        keywords: ["shakespeare", "dickens", "austen", "wilde", "orwell", "novel", "play"],
      },
      {
        es: "Matiza: reconoce parte de razón y añade un «pero»",
        en: "Nuance the argument: concede a point and add a counterpoint",
        keywords: ["granted", "admittedly", "be that as it may", "even so", "while", "that said"],
      },
      {
        es: "Cierra con una conclusión elegante",
        en: "Close with an elegant conclusion",
        keywords: ["ultimately", "in the end", "all things considered", "when all is said and done", "to my mind"],
      },
    ],
  },
  {
    slug: "c2-negociacion-diplomatica",
    level: "c1",
    title: "Una negociación delicada",
    summary: "Negocia con diplomacia con un vecino que quiere talar el árbol que compartís.",
    role: "Lemon, a polite but stubborn neighbour who speaks with great formality",
    setting: "a delicate conversation between neighbours about cutting down a shared old tree",
    opener: "Ah, good of you to drop by. I trust you've received my note about the tree? I'm afraid it simply must come down.",
    goals: [
      {
        es: "Expresa tu desacuerdo con mucha diplomacia",
        en: "Express disagreement very diplomatically",
        keywords: ["with respect", "i'm not sure i'd", "i take your point", "i appreciate", "if i may"],
      },
      {
        es: "Lee entre líneas y nombra lo que de verdad le preocupa",
        en: "Read between the lines and name the real concern",
        keywords: ["is it really", "what really", "are you worried", "i suspect", "the real issue"],
      },
      {
        es: "Propón un acuerdo en el que ganéis los dos",
        en: "Propose a compromise that works for both",
        keywords: ["how about", "what if", "compromise", "meet halfway", "both of us", "we could"],
      },
    ],
  },
];

export function getMission(slug: string) {
  return MISSIONS.find((mission) => mission.slug === slug) ?? null;
}

export function missionsFor(level: SceneLevel) {
  return MISSIONS.filter((mission) => mission.level === level);
}

/** Lo que recibe Lemon: el papel, la situación y los objetivos en inglés. */
export function tutorMission(mission: Mission): TutorMission {
  return {
    slug: mission.slug,
    role: mission.role,
    setting: mission.setting,
    goals: mission.goals.map((goal) => goal.en),
  };
}

/** Modo demostración: qué objetivos aparecen en lo que ha escrito el alumno. */
export function demoGoalsDone(mission: Mission, studentText: string) {
  const text = ` ${studentText.toLowerCase().replace(/’/g, "'")} `;
  return mission.goals.map((goal) => goal.keywords.some((keyword) => text.includes(keyword)));
}
