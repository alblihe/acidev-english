/**
 * «Retos por nivel» (D-041): rondas de 8 retos escritos para la app, sin IA.
 * Aquí, solo lo que se enseña; los retos están en b1.ts y b2.ts, en el servidor.
 */

export type Pack = { slug: string; title: string; detail: string };
export type PackGroup = { id: string; title: string; detail: string; packs: Pack[] };

export const PACK_GROUPS: PackGroup[] = [
  {
    id: "b1",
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
    ],
  },
  {
    id: "b2",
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
    ],
  },
];

/** Los grupos, con el del nivel de la persona primero. */
export function packGroupsFor(level: string | null) {
  return level === "b2" || level === "c1_c2" ? PACK_GROUPS.toReversed() : PACK_GROUPS;
}

export function findPack(slug: string) {
  for (const group of PACK_GROUPS) {
    const pack = group.packs.find((item) => item.slug === slug);
    if (pack) return { ...pack, topic: `${group.id.toUpperCase()}: ${pack.title}` };
  }
  return null;
}
