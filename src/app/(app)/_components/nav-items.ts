import type { IconName } from "@/components/Icon";

export type Item = { href: string; label: string; shortLabel?: string; icon: IconName };

// Canciones y Juegos se añadirán cuando existan.
export const MAIN_ITEMS: Item[] = [
  { href: "/", label: "Inicio", icon: "home" },
  { href: "/conversaciones", label: "Conversación", shortLabel: "Hablar", icon: "chat" },
  { href: "/historial", label: "Historial", icon: "history" },
  { href: "/progreso", label: "Mi progreso", shortLabel: "Progreso", icon: "chart" },
];
/** Menú lateral: en la barra del móvil no cabe «Expresiones», que se abre desde Inicio. */
export const SIDE_ITEMS: Item[] = MAIN_ITEMS.toSpliced(2, 0, { href: "/expresiones", label: "Expresiones", icon: "spark" });
export const SETTINGS_ITEM: Item = { href: "/ajustes", label: "Ajustes", icon: "settings" };
export const ADMIN_ITEM: Item = { href: "/admin", label: "Administración", shortLabel: "Admin", icon: "lock" };
