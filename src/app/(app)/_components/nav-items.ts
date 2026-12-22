import type { IconName } from "@/components/Icon";

export type Item = { href: string; label: string; shortLabel?: string; icon: IconName };

export const MAIN_ITEMS: Item[] = [
  { href: "/", label: "Inicio", icon: "home" },
  { href: "/conversaciones", label: "Conversación", shortLabel: "Hablar", icon: "chat" },
  { href: "/historial", label: "Historial", icon: "history" },
  { href: "/progreso", label: "Mi progreso", shortLabel: "Progreso", icon: "chart" },
];
/** Menú lateral: en la barra del móvil no caben «Mapa», «Repaso», «Expresiones», «Pronunciación», «Listening», «Historias», «Writing», «Descifra», «Canciones», «Juegos» ni «Arcade», que se abren desde Inicio. */
export const SIDE_ITEMS: Item[] = MAIN_ITEMS.toSpliced(
  1,
  1,
  { href: "/mapa", label: "Mapa", icon: "map" },
  { href: "/repaso", label: "Repaso", icon: "refresh" },
  MAIN_ITEMS[1],
  { href: "/expresiones", label: "Expresiones", icon: "spark" },
  { href: "/pronunciacion", label: "Pronunciación", icon: "mic" },
  { href: "/listening", label: "Listening", icon: "play" },
  { href: "/historias", label: "Historias", icon: "book" },
  { href: "/writing", label: "Writing", icon: "edit" },
  { href: "/descifra", label: "Descifra", icon: "search" },
  { href: "/canciones", label: "Canciones", icon: "headphones" },
  { href: "/juegos", label: "Juegos", icon: "game" },
  { href: "/arcade", label: "Arcade", icon: "arcade" },
);
export const HELP_ITEM: Item = { href: "/ayuda", label: "Ayuda", icon: "help" };
export const SETTINGS_ITEM: Item = { href: "/ajustes", label: "Ajustes", icon: "settings" };
export const ADMIN_ITEM: Item = { href: "/admin", label: "Administración", shortLabel: "Admin", icon: "lock" };
