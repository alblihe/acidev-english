import "server-only";

import { demoTutor } from "./demo";
import type { TutorProvider } from "./types";

/**
 * Proveedor del tutor según AI_PROVIDER (D-018).
 * Sin la variable, o con "demo", se usa el modo demostración.
 * Los proveedores reales se añadirán aquí cuando se elija uno.
 */
export function getTutorProvider(): TutorProvider {
  const name = process.env.AI_PROVIDER?.trim() || "demo";
  if (name === "demo") return demoTutor;

  throw new Error(
    `AI_PROVIDER="${name}" no está disponible todavía. Usa "demo" o deja la variable vacía.`,
  );
}

export type { TutorProvider, TutorRequest, TutorRequestKind, TutorTurn } from "./types";
