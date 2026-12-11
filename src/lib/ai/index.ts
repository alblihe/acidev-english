import "server-only";

import { hasActiveConsent } from "@/lib/admin/consents";
import type { Profile } from "@/lib/auth/session";
import { permissionsFor } from "@/lib/consent";
import { demoTutor } from "./demo";
import { createOpenAITutor } from "./openai";
import type { TutorProvider } from "./types";

/**
 * Proveedor del tutor para una persona (D-018 y D-030).
 * - AI_PROVIDER vacío o "demo": modo demostración para todos.
 * - AI_PROVIDER="openai": IA para los adultos y para los menores con el permiso 3
 *   de su tutor. Sin ese permiso, respuestas de ejemplo.
 */
export async function getTutorProvider(profile: Profile): Promise<TutorProvider> {
  const name = process.env.AI_PROVIDER?.trim() || "demo";
  if (name === "demo") return demoTutor;
  if (name !== "openai") {
    throw new Error(`AI_PROVIDER="${name}" no existe. Usa "demo", "openai" o deja la variable vacía.`);
  }

  // Si no se puede leer el permiso, lanza: nunca se envía nada por defecto.
  const needsConsent = permissionsFor(profile.age_band).includes("ia");
  if (needsConsent && !(await hasActiveConsent(profile.id, "ia"))) return demoTutor;
  return createOpenAITutor(profile.id);
}

/** Hay una IA real configurada, aunque esta persona no pueda usarla. */
export function isRealProviderConfigured() {
  return (process.env.AI_PROVIDER?.trim() || "demo") !== "demo";
}

export type { TutorProvider, TutorRequest, TutorRequestKind, TutorTurn } from "./types";
