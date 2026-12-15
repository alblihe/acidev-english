import type { IconName } from "@/components/Icon";

export type Item = { href: string; label: string; shortLabel?: string; icon: IconName };

// Canciones, Juegos y Expresiones se añadirán cuando existan.
export const MAIN_ITEMS: Item[] = [
  { href: "/", label: "Inicio", icon: "home" },
  { href: "/conversaciones", label: "Conversación", shortLabel: "Hablar", icon: "chat" },
  { href: "/historial", label: "Historial", icon: "history" },
  { href: "/progreso", label: "Mi progreso", shortLabel: "Progreso", icon: "chart" },
];
export const SETTINGS_ITEM: Item = { href: "/ajustes", label: "Ajustes", icon: "settings" };
export const ADMIN_ITEM: Item = { href: "/admin", label: "Administración", shortLabel: "Admin", icon: "lock" };
