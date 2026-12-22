import type { ReactNode } from "react";

/** Iconos del prototipo de Figma (D-024). Son decorativos: el nombre lo da el texto o aria-label. */
const PATHS = {
  home: <path d="m3 11 9-7 9 7M5 10v10h14V10M9 20v-6h6v6" />,
  chat: <path d="M4 5h16v11H9l-5 4V5ZM8 10h.01M12 10h.01M16 10h.01" />,
  history: <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2" />,
  settings: (
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z" />
  ),
  lock: <path d="M7 10h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM8 10V7a4 4 0 0 1 8 0v3" />,
  logout: <path d="M10 5H4v14h6M14 8l4 4-4 4M18 12H9" />,
  user: <path d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21a8 8 0 0 1 16 0" />,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  collapse: <path d="m11 18-6-6 6-6M19 18l-6-6 6-6" />,
  arrow: <path d="m9 18 6-6-6-6" />,
  play: <path d="m8 5 11 7-11 7V5Z" />,
  pause: <path d="M8 5v14M16 5v14" />,
  clock: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2" />,
  spark: <path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z" />,
  headphones: (
    <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14h4v6H6a2 2 0 0 1-2-2v-4ZM20 14h-4v6h2a2 2 0 0 0 2-2v-4Z" />
  ),
  mic: <path d="M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0V6ZM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />,
  stop: <path d="M7 7h10v10H7V7Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  book: <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5ZM4 21a2 2 0 0 1 2-2h13M8 7h7" />,
  doc: <path d="M6 3h8l4 4v14H6V3ZM14 3v4h4M9 12h6M9 16h6" />,
  check: <path d="m5 12 5 5L20 7" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4" />,
  key: <path d="M8 15a4 4 0 1 1 3.5-6H21v3h-2v3h-3v-3h-4.5A4 4 0 0 1 8 15ZM7 11h.01" />,
  power: <path d="M12 3v8M7 6.3a8 8 0 1 0 10 0" />,
  refresh: <path d="M20 11a8 8 0 0 0-14.6-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16M20 20v-4h-4" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  shield: <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3ZM9 12l2 2 4-4" />,
  help: <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4V14M12 17h.01" />,
  arcade: <path d="M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 9v6M4 15h16v6H4v-6ZM8 18h.01M16 18h.01" />,
  search: <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4" />,
  box: <path d="M4 4h16v6H4V4ZM5 10v10h14V10M10 7h4M10 14h4" />,
  map: <path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14" />,
  gauge: <path d="M4 18a8 8 0 1 1 16 0M12 18l4-6M4 18h16" />,
  chart: <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" />,
  level: <path d="M5 20v-4M10 20v-8M15 20V8M20 20V4" />,
  game: (
    <path d="M8 8h8a5 5 0 0 1 4.5 7.2l-1 2A2 2 0 0 1 16 18l-2-2h-4l-2 2a2 2 0 0 1-3.5-.8l-1-2A5 5 0 0 1 8 8ZM7 12v3M5.5 13.5h3M16 12h.01M18 14h.01" />
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}
