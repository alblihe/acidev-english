import type { Database } from "@/lib/supabase/database.types";

export type AgeBand = Database["public"]["Enums"]["age_band"];

/** Tramos de edad (D-006). Orden de presentación en los formularios. */
export const AGE_BANDS: { value: AgeBand; label: string }[] = [
  { value: "6_9", label: "6 a 9 años" },
  { value: "10_13", label: "10 a 13 años" },
  { value: "14_17", label: "14 a 17 años" },
  { value: "18_mas", label: "18 años o más" },
];

export function ageBandLabel(value: AgeBand | null) {
  return AGE_BANDS.find((band) => band.value === value)?.label ?? "Sin tramo";
}

/** Menores de 14 años: necesitan el consentimiento del tutor (LOPDGDD, art. 7). */
export function needsGuardianConsent(value: AgeBand | null | undefined) {
  return value === "6_9" || value === "10_13";
}

export function isAgeBand(value: unknown): value is AgeBand {
  return AGE_BANDS.some((band) => band.value === value);
}

/** Texto del consentimiento (ver docs/PRIVACIDAD.md). Si cambia, sube la versión. */
export const CONSENT_VERSION = "2026-12-v1";
export const CONSENT_TEXT =
  "Como madre, padre o tutor legal, autorizo que Acidev English trate los datos mínimos de esta cuenta (nombre de usuario, tramo de edad, actividad y progreso) para que pueda aprender inglés con la app. Sé que puedo pedir que se borren en cualquier momento.";
