import type { SceneLevel } from "@/lib/scenes/content";

/**
 * «Entiende la broma» (D-043): rondas de tres bromas escritas en la app. Aquí,
 * solo lo que se enseña en la lista; las bromas, con su explicación, están en
 * jokes.ts, en el servidor. El slug se guarda en las rondas: no se cambia.
 */
export type JokeRound = { slug: string; title: string; detail: string; level: SceneLevel };

export const JOKE_ROUNDS: JokeRound[] = [
  { slug: "broma-animales", title: "Animales", detail: "Un gato, un murciélago y un perro", level: "inicial" },
  { slug: "broma-letras", title: "Letras y números", detail: "Con un reloj muy friolero", level: "inicial" },
  { slug: "broma-colegio", title: "En el cole", detail: "Un libro triste y una profe con gafas de sol", level: "inicial" },
  { slug: "broma-tiempo", title: "Qué tiempo", detail: "Una nube, un muñeco de nieve y la lluvia", level: "inicial" },
  { slug: "broma-risas", title: "Para reír", detail: "Un dinosaurio, una profe de música y un pez", level: "inicial" },
  { slug: "broma-comida", title: "A comer", detail: "Una pizza, un postre y una nevera", level: "a1_a2" },
  { slug: "broma-cada-dia", title: "Cada día", detail: "Una clase, unas llaves y un mes agotador", level: "a1_a2" },
  { slug: "broma-casa", title: "En casa", detail: "Un reloj que vuela y una habitación muy rara", level: "a1_a2" },
  { slug: "broma-deporte", title: "Deporte", detail: "Un estadio fresquito y un bumerán que no vuelve", level: "a1_a2" },
  { slug: "broma-insti", title: "En el insti", detail: "Una escalera, un país raro y un oso sin dientes", level: "a1_a2" },
  { slug: "broma-trabajo", title: "En el trabajo", detail: "Con un hombre bala que llega tarde", level: "b1" },
  { slug: "broma-misterios", title: "Cosas raras", detail: "Escaleras que traman algo", level: "b1" },
  { slug: "broma-salud", title: "En el médico", detail: "Unas cortinas, un plátano y una galleta", level: "b1" },
  { slug: "broma-tecnologia", title: "Tecnología", detail: "Un ordenador con frío y un móvil con gafas", level: "b1" },
  { slug: "broma-hogar", title: "Cosas de casa", detail: "Un café, unas cejas y un tomate", level: "b1" },
  { slug: "broma-literal", title: "Al pie de la letra", detail: "Frases hechas que alguien se toma en serio", level: "b2" },
  { slug: "broma-dobles", title: "Doble sentido", detail: "Una panadera, una vaca y una pintora", level: "b2" },
  { slug: "broma-oficina", title: "En la oficina", detail: "Un calendario, una banquera y unas suelas", level: "b2" },
  { slug: "broma-ciencia", title: "Ciencia", detail: "Átomos, un libro sin gravedad y química", level: "b2" },
  { slug: "broma-agallas", title: "Con agallas", detail: "Unos esqueletos, un campo mojado y un ascensor", level: "b2" },
  { slug: "broma-ironia", title: "Con ironía", detail: "Una jefa, una barba y tres tiempos verbales", level: "c1" },
  { slug: "broma-palabras", title: "Juegos de palabras", detail: "Una dieta, un frisbee y unas moscas", level: "c1" },
  { slug: "broma-sutil", title: "Humor sutil", detail: "Una niebla, un árbol sospechoso y un velcro", level: "c1" },
  { slug: "broma-ingenio", title: "Ingenio", detail: "Unos laberintos, una pasta falsa y un astronauta", level: "c1" },
];

export function findJokeRound(slug: string) {
  return JOKE_ROUNDS.find((round) => round.slug === slug) ?? null;
}
