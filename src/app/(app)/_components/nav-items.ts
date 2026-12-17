import type { IconName } from "@/components/Icon";

export type Item = { href: string; label: string; shortLabel?: string; icon: IconName };

// Canciones se añadirá cuando exista.
export const MAIN_ITEMS: Item[] = [
  { href: "/", label: "Inicio", icon: "home" },
  { href: "/conversaciones", label: "Conversación", shortLabel: "Hablar", icon: "chat" },
  { href: "/historial", label: "Historial", icon: "history" },
  { href: "/progreso", label: "Mi progreso", shortLabel: "Progreso", icon: "chart" },
];
/** Menú lateral: en la barra del móvil no caben «Expresiones» ni «Juegos», que se abren desde Inicio. */
export const SIDE_ITEMS: Item[] = MAIN_ITEMS.toSpliced(
  2,
  0,
  { href: "/expresiones", label: "Expresiones", icon: "spark" },
  { href: "/juegos", label: "Juegos", icon: "game" },
);
export const SETTINGS_ITEM: Item = { href: "/ajustes", label: "Ajustes", icon: "settings" };
export const ADMIN_ITEM: Item = { href: "/admin", label: "Administración", shortLabel: "Admin", icon: "lock" };
