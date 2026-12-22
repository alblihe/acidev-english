import type { IconName } from "@/components/Icon";

/** Las metas de minutos al día que se pueden elegir (D-070). */
export const DAILY_MINUTES = [5, 10, 20] as const;

type Link = { href: string; label: string };
export type PlanDay = {
  day: string;
  title: string;
  text: string;
  icon: IconName;
  links: [Link, Link];
};

/**
 * Plan semanal sugerido (D-070): una idea para cada día, de lunes a domingo.
 * Es solo una propuesta: se puede practicar cualquier cosa cualquier día.
 */
export const WEEK_PLAN: PlanDay[] = [
  {
    day: "Lunes",
    title: "Repaso y retos",
    text: "Empieza la semana recordando lo aprendido.",
    icon: "refresh",
    links: [
      { href: "/repaso", label: "Repaso" },
      { href: "/practicar", label: "Retos" },
    ],
  },
  {
    day: "Martes",
    title: "Escucha",
    text: "Un audio o una historia para entrenar el oído.",
    icon: "play",
    links: [
      { href: "/listening", label: "Listening" },
      { href: "/historias", label: "Historias" },
    ],
  },
  {
    day: "Miércoles",
    title: "Expresiones",
    text: "Frases que se dicen de verdad, en escenas y canciones.",
    icon: "spark",
    links: [
      { href: "/expresiones", label: "Expresiones" },
      { href: "/canciones", label: "Canciones" },
    ],
  },
  {
    day: "Jueves",
    title: "Habla",
    text: "Charla con Lemon o practica la pronunciación.",
    icon: "chat",
    links: [
      { href: "/conversaciones", label: "Conversación" },
      { href: "/pronunciacion", label: "Pronunciación" },
    ],
  },
  {
    day: "Viernes",
    title: "Juega",
    text: "Retos cortos para acabar la semana con buen sabor de boca.",
    icon: "game",
    links: [
      { href: "/juegos", label: "Juegos" },
      { href: "/mapa", label: "Mapa" },
    ],
  },
  {
    day: "Sábado",
    title: "Escribe",
    text: "Un texto tuyo o uno de verdad para descifrar.",
    icon: "edit",
    links: [
      { href: "/writing", label: "Writing" },
      { href: "/descifra", label: "Descifra" },
    ],
  },
  {
    day: "Domingo",
    title: "A tu aire",
    text: "Sigue el mapa o repasa lo que más te ha costado.",
    icon: "map",
    links: [
      { href: "/mapa", label: "Mapa" },
      { href: "/repaso", label: "Repaso" },
    ],
  },
];

/** Posición en WEEK_PLAN (lunes = 0) de un día «AAAA-MM-DD». */
export function planIndex(day: string) {
  return (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;
}
