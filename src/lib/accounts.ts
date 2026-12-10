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

/** Respuestas de Lemon al día según la edad, si la cuenta no tiene un límite propio (D-021). */
const DEFAULT_DAILY_REPLIES: Record<AgeBand, number> = {
  "6_9": 20,
  "10_13": 25,
  "14_17": 35,
  "18_mas": 45,
};

export const MAX_DAILY_REPLIES = 200;

/** El administrador no tiene por qué tener tramo: cuenta como adulto. */
export function defaultDailyReplies(ageBand: AgeBand | null) {
  return DEFAULT_DAILY_REPLIES[ageBand ?? "18_mas"];
}

export function dailyReplyLimit(profile: { age_band: AgeBand | null; daily_reply_limit: number | null }) {
  return profile.daily_reply_limit ?? defaultDailyReplies(profile.age_band);
}
