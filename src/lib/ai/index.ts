import "server-only";

import { getActiveConsents, hasActiveConsent } from "@/lib/admin/consents";
import type { Profile } from "@/lib/auth/session";
import { AI_PROFILE_VERSIONS, permissionsFor } from "@/lib/consent";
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

/**
 * El nivel, los objetivos y la ayuda en español se envían a la IA si es adulto
 * o si el permiso 3 de su tutor ya los incluye (versión 2026-12-v5 o posterior, D-032).
 */
export async function canShareLearnerProfile(profile: Profile) {
  if (!permissionsFor(profile.age_band).includes("ia")) return true;
  const consents = await getActiveConsents(profile.id);
  return consents.some(
    (consent) => consent.purpose === "ia" && AI_PROFILE_VERSIONS.includes(consent.consent_text_version),
  );
}

/** Hay una IA real configurada, aunque esta persona no pueda usarla. */
export function isRealProviderConfigured() {
  return (process.env.AI_PROVIDER?.trim() || "demo") !== "demo";
}

export type { TutorProvider, TutorRequest, TutorRequestKind, TutorTurn } from "./types";
