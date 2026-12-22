/**
 * «Retos por nivel» (D-041): rondas de 8 retos escritos para la app, sin IA.
 * Aquí, solo lo que se enseña; los retos están en un archivo por nivel, en el servidor.
 */

import type { AgeBand } from "@/lib/accounts";

export type Pack = { slug: string; title: string; detail: string };
/** `short` va en los botones y en el nombre de la ronda. */
export type PackGroup = { id: string; short: string; title: string; detail: string; packs: Pack[] };

/** De menos a más nivel. */
export const PACK_GROUPS: PackGroup[] = [
  {
    id: "primaria",
    short: "Primaria",
    title: "Inglés de Primaria",
    detail: "Palabras y frases cortas para empezar o repasar lo básico.",
    packs: [
      { slug: "pri-presentarse", title: "Presentarse", detail: "Tu nombre, tu edad y de dónde eres" },
      { slug: "pri-familia", title: "La familia", detail: "Mother, cousin, aunt…" },
      { slug: "pri-casa", title: "La casa", detail: "Las habitaciones y dónde están las cosas" },
      { slug: "pri-rutinas", title: "Cada día", detail: "Get up, have breakfast, go to school…" },
      { slug: "pri-la-hora", title: "La hora y los días", detail: "Half past three, on Monday, in July" },
      { slug: "pri-lugares", title: "Lugares", detail: "La ciudad y cómo llegar" },
      { slug: "pri-descripciones", title: "Cómo es", detail: "Personas, animales, ropa y colores" },
      { slug: "pri-tiempo-libre", title: "Tiempo libre", detail: "Can you swim? I like reading" },
      { slug: "pri-colegio", title: "En clase", detail: "Pencil, ruler, sit down…" },
      { slug: "pri-comida", title: "La comida", detail: "I'm hungry, can I have…?" },
      { slug: "pri-animales", title: "Los animales", detail: "Birds can fly, mice, a long neck" },
      { slug: "pri-ropa", title: "La ropa", detail: "I'm wearing, put on, whose…?" },
      { slug: "pri-tiempo", title: "El tiempo", detail: "Sunny, rainy, in winter" },
      { slug: "pri-cuerpo", title: "El cuerpo", detail: "Hands, feet, my tooth hurts" },
      { slug: "pri-compras", title: "De compras", detail: "How much is it? Fifteen, fifty" },
      { slug: "pri-transporte", title: "El transporte", detail: "By bus, on foot, ride a bike" },
      { slug: "pri-emociones", title: "Cómo me siento", detail: "Happy, scared, because…" },
      { slug: "pri-fiestas", title: "Fiestas", detail: "Happy birthday, on the tenth of May" },
      { slug: "pri-numeros", title: "Los números", detail: "Thirteen o thirty, first, a hundred" },
      { slug: "pri-acciones", title: "¡En marcha!", detail: "Jump, clap, throw, don't run" },
      { slug: "pri-juguetes", title: "Juguetes y juegos", detail: "It's my turn, kite, whose…?" },
      { slug: "pri-profesiones", title: "Los trabajos", detail: "A vet, a nurse, what do you do?" },
      { slug: "pri-naturaleza", title: "En el campo", detail: "River, flowers, there are" },
      { slug: "pri-playa", title: "En la playa", detail: "Sand, shells, we went" },
      { slug: "pri-musica", title: "La música", detail: "Play the guitar, sing, dance" },
    ],
  },
  {
    id: "secundaria",
    short: "Secundaria",
    title: "Inglés de Secundaria",
    detail: "La gramática y el vocabulario de la ESO, por temas.",
    packs: [
      { slug: "sec-presente", title: "Presente", detail: "I play o I'm playing" },
      { slug: "sec-pasado", title: "Pasado", detail: "Went, did you…?, was watching" },
      { slug: "sec-futuro", title: "Futuro", detail: "Will, going to, if it rains…" },
      { slug: "sec-comparativos", title: "Comparar", detail: "Newer, the best, not as… as" },
      { slug: "sec-cantidades", title: "Cantidades", detail: "Much, many, some, enough" },
      { slug: "sec-obligacion", title: "Obligación y permiso", detail: "Have to, mustn't, can I…?" },
      { slug: "sec-consejos", title: "Consejos", detail: "Should, why don't you…?" },
      { slug: "sec-salud", title: "Salud", detail: "Headache, cold, medicine…" },
      { slug: "sec-tecnologia", title: "Tecnología", detail: "Charge, log in, password…" },
      { slug: "sec-naturaleza", title: "Tiempo y naturaleza", detail: "El clima y el medio ambiente" },
      { slug: "sec-experiencias", title: "Experiencias", detail: "Have you ever…?, already, yet, for, since" },
      { slug: "sec-viajes", title: "De viaje", detail: "Check in, miss the plane, delayed" },
      { slug: "sec-tareas", title: "Tareas de casa", detail: "Make the bed, do the washing-up" },
      { slug: "sec-compras", title: "En la tienda", detail: "Size, too small, pay by card" },
      { slug: "sec-profesiones", title: "Profesiones", detail: "I'd like to be…, a person who…" },
      { slug: "sec-deportes", title: "Deportes", detail: "Play, go o do; win y lose" },
      { slug: "sec-restaurante", title: "En el restaurante", detail: "I'll have…, the bill, much o many" },
      { slug: "sec-ciudad", title: "Por la ciudad", detail: "Opposite, between, turn left" },
      { slug: "sec-sentimientos", title: "Sentimientos", detail: "Bored o boring, proud of, fed up" },
      { slug: "sec-preguntas", title: "Hacer preguntas", detail: "How often, whose, which, who…?" },
      { slug: "sec-personas", title: "Cómo es la gente", detail: "Look like, get on with, shy" },
      { slug: "sec-instituto", title: "En el instituto", detail: "Revise, good at, on Monday" },
      { slug: "sec-planes", title: "Quedar y hacer planes", detail: "Would you like to…?, How about…?" },
      { slug: "sec-cocina", title: "En la cocina", detail: "First, then, peel, how much" },
      { slug: "sec-opiniones", title: "Dar tu opinión", detail: "I think, boring o bored, I agree" },
    ],
  },
  {
    id: "b1",
    short: "B1",
    title: "Preparar el B1",
    detail: "Vocabulario, gramática y avisos, con ejercicios parecidos a los de Reading.",
    packs: [
      { slug: "b1-elegir-palabra", title: "Elegir la palabra", detail: "Lend o borrow, miss o lose…" },
      { slug: "b1-completar-huecos", title: "Completar huecos", detail: "Palabras pequeñas: in, since, so…" },
      { slug: "b1-avisos-mensajes", title: "Avisos y mensajes", detail: "Entender carteles y notas cortas" },
      { slug: "b1-present-perfect", title: "Present perfect y pasado", detail: "I have been o I went" },
      { slug: "b1-futuro-condicionales", title: "Futuro y condicionales", detail: "Will, going to, if…" },
      { slug: "b1-modales", title: "Verbos modales", detail: "Must, should, can't, don't have to" },
      { slug: "b1-pasiva-relativos", title: "Pasiva y relativos", detail: "It was built, who, whose, where" },
      { slug: "b1-verbos", title: "Verbos en -ing y con to", detail: "Enjoy doing, want to do, used to" },
      { slug: "b1-viajes", title: "Viajes", detail: "Journey o trip, accommodation, abroad" },
      { slug: "b1-trabajo-estudios", title: "Trabajo y estudios", detail: "Apply for, part-time, pass o approve" },
      { slug: "b1-salud", title: "Salud y lesiones", detail: "Sprain, prescription, recover" },
      { slug: "b1-medio-ambiente", title: "Medio ambiente", detail: "Pollution, endangered, waste" },
      { slug: "b1-tecnologia", title: "Tecnología y redes", detail: "Run out, post, la pasiva" },
      { slug: "b1-relaciones", title: "Relaciones", detail: "Get on with, fall out, rely on" },
      { slug: "b1-estilo-indirecto", title: "Estilo indirecto", detail: "She said that, he asked if" },
      { slug: "b1-comparar-cuantificar", title: "Comparar y cuantificar", detail: "Not as… as, few, hardly any" },
      { slug: "b1-conectores", title: "Conectores", detail: "Although, despite, unless" },
      { slug: "b1-preguntas-cortas", title: "Question tags y preguntas", detail: "Isn't it?, So do I, Do you know…?" },
      { slug: "b1-compras", title: "De compras", detail: "Bargain, refund, try on" },
      { slug: "b1-ocio", title: "Ocio y cultura", detail: "Sold out, book in advance, keen on" },
      { slug: "b1-vivienda", title: "Vivir en un piso", detail: "Rent, landlord, take turns" },
      { slug: "b1-comer", title: "Comer fuera", detail: "Order, allergic to, it's on me" },
      { slug: "b1-phrasal-verbs", title: "Phrasal verbs", detail: "Look for, set off, find out" },
      { slug: "b1-emociones", title: "Emociones", detail: "Worried about, can't stand, embarrassed" },
    ],
  },
  {
    id: "b2",
    short: "B2",
    title: "Preparar el B2",
    detail: "Ejercicios parecidos a los de Use of English, y la gramática del nivel.",
    packs: [
      { slug: "b2-elegir-palabra", title: "Elegir la palabra", detail: "Palabras que van juntas y conectores" },
      { slug: "b2-completar-huecos", title: "Completar huecos", detail: "As if, would rather, not only…" },
      { slug: "b2-formar-palabras", title: "Formar palabras", detail: "De happy a happiness" },
      { slug: "b2-transformar-frases", title: "Transformar frases", detail: "Decir lo mismo con otra palabra" },
      { slug: "b2-phrasal-verbs", title: "Phrasal verbs", detail: "Give up, put off, run out of…" },
      { slug: "b2-condicionales-deseos", title: "Condicionales y deseos", detail: "If I had known, I wish…" },
      { slug: "b2-estilo-indirecto-pasivas", title: "Estilo indirecto y pasivas", detail: "She asked if, is said to be" },
      { slug: "b2-tiempos-deducciones", title: "Tiempos y deducciones", detail: "Had done, will have done, must have" },
      { slug: "b2-trabajo-dinero", title: "Trabajo y dinero", detail: "Afford, pay rise, make ends meet" },
      { slug: "b2-viajes-cultura", title: "Viajes y cultura", detail: "Jet lag, off the beaten track, would rather" },
      { slug: "b2-medios-noticias", title: "Medios y noticias", detail: "Biased, go viral, according to" },
      { slug: "b2-ciencia-tecnologia", title: "Ciencia y tecnología", detail: "Breakthrough, carry out, la pasiva" },
      { slug: "b2-bienestar", title: "Bienestar", detail: "Burn out, cope with, should have" },
      { slug: "b2-medio-ambiente", title: "Medio ambiente", detail: "Carbon footprint, phase out, unless" },
      { slug: "b2-colocaciones", title: "Palabras que van juntas", detail: "Raise awareness, pay attention, heavy rain" },
      { slug: "b2-modales-pasado", title: "Modales en pasado", detail: "Must have, can't have, needn't have" },
      { slug: "b2-causativa-relativos", title: "Have something done y relativos", detail: "Have my hair cut, whose, which" },
      { slug: "b2-conectores-formales", title: "Conectores formales", detail: "Nevertheless, whereas, owing to" },
      { slug: "b2-idioms", title: "Frases hechas", detail: "A piece of cake, call it a day" },
      { slug: "b2-educacion", title: "Educación", detail: "Degree, drop out, pass o approve" },
      { slug: "b2-sociedad", title: "Ciudad y sociedad", detail: "Commute, homeless, I see your point" },
      { slug: "b2-deporte", title: "Deporte y competición", detail: "Beat o win, draw, take up" },
      { slug: "b2-arte", title: "Libros, cine y arte", detail: "Plot, gripping, set in" },
      { slug: "b2-enfasis", title: "Inversión y énfasis", detail: "Never have I, what I need is" },
      { slug: "b2-falsos-amigos", title: "Falsos amigos", detail: "Actually, eventually, sensible" },
    ],
  },
  {
    id: "c1",
    short: "C1",
    title: "Preparar el C1",
    detail: "Ejercicios como los de Use of English del C1 Advanced, registro y matices.",
    packs: [
      { slug: "c1-colocaciones", title: "Colocaciones avanzadas", detail: "Bear in mind, draw a conclusion" },
      { slug: "c1-huecos", title: "Completar huecos", detail: "Only then, no matter how, albeit" },
      { slug: "c1-formar-palabras", title: "Formar palabras", detail: "De rely a unreliable" },
      { slug: "c1-transformar", title: "Transformar frases", detail: "No sooner, on no account, bound to" },
      { slug: "c1-registro", title: "Registro formal e informal", detail: "Enquire, purchase, Fancy…?" },
      { slug: "c1-phrasal-verbs", title: "Phrasal verbs avanzados", detail: "Come up against, brush up on" },
      { slug: "c1-inversion", title: "Inversión y énfasis", detail: "Not until, little did I know" },
      { slug: "c1-matices", title: "Matices de significado", detail: "Stare o glance, thrifty o stingy" },
    ],
  },
  {
    id: "c2",
    short: "C2",
    title: "Preparar el C2",
    detail: "Ironía, dobles sentidos y matices finos, como en el C2 Proficiency.",
    packs: [
      { slug: "c2-ironia", title: "Ironía y understatement", detail: "Just perfect, not exactly tidy" },
      { slug: "c2-dobles-sentidos", title: "Dobles sentidos", detail: "A novel approach, a fair complexion" },
      { slug: "c2-modismos", title: "Modismos cultos", detail: "A red herring, steal my thunder" },
      { slug: "c2-colocaciones", title: "Colocaciones de nivel C2", detail: "Allay fears, a foregone conclusion" },
      { slug: "c2-transformar", title: "Transformar frases", detail: "Como en la parte 4 del C2 Proficiency" },
      { slug: "c2-matices", title: "Matices finos", detail: "Disinterested, infer, economical" },
    ],
  },
];

/** El que encaja con la persona: por su nivel de inglés y, si empieza o no lo ha dicho, también por su edad. */
function startingGroup(ageBand: AgeBand | null, level: string | null) {
  if (level === "c2") return 5;
  if (level === "c1") return 4;
  if (level === "b2") return 3;
  if (level === "b1") return 2;
  if (level === "inicial" || ageBand === "10_13") return 0;
  return 1;
}

/** Los grupos, del más cercano al nivel de la persona al más lejano. De 6 a 9 años, sin los de examen. */
export function packGroupsFor(ageBand: AgeBand | null, level: string | null) {
  if (ageBand === "6_9") return PACK_GROUPS.slice(0, 2);
  const start = startingGroup(ageBand, level);
  const distance = (group: PackGroup) => {
    const steps = PACK_GROUPS.indexOf(group) - start;
    // A igual distancia, primero el de más nivel.
    return steps > 0 ? steps - 0.5 : -steps;
  };
  return PACK_GROUPS.toSorted((a, b) => distance(a) - distance(b));
}

export function findPack(slug: string) {
  for (const group of PACK_GROUPS) {
    const pack = group.packs.find((item) => item.slug === slug);
    if (pack) return { ...pack, topic: `${group.short}: ${pack.title}` };
  }
  return null;
}
