import "server-only";

import { needsGuardianConsent } from "@/lib/accounts";
import { hasActiveConsent } from "@/lib/admin/consents";
import type { Profile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAzureConfigured, synthesize } from "./azure";
import { isNaturalVoice } from "./voices";

/**
 * Límites de la voz natural (D-025). El plan gratuito de Azure da 500.000
 * caracteres al mes; se para antes para dejar margen.
 */
export const MONTHLY_CHARACTERS = 480_000;
const DAILY_CHARACTERS_PER_PERSON = 8_000;
const MAX_TEXT_LENGTH = 3_000;

/** Los menores de 14 necesitan el permiso 2 del tutor (D-026). Sin él, usan la voz de su dispositivo. */
export async function canUseNaturalVoice(profile: Profile) {
  if (!isAzureConfigured()) return false;
  return !needsGuardianConsent(profile.age_band) || hasActiveConsent(profile.id, "voz_natural");
}

/**
 * Pronunciación (D-063): la voz del alumno va a Microsoft. Los menores de 14
 * necesitan el permiso 5 del tutor; sin él no ven los ejercicios.
 */
export async function canUsePronunciation(profile: Profile) {
  if (!isAzureConfigured()) return false;
  return !needsGuardianConsent(profile.age_band) || hasActiveConsent(profile.id, "pronunciacion");
}

export async function getVoiceUsage(userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("voice_usage_summary", { p_user_id: userId }).single();
  if (error || !data) throw new Error(`No se ha podido leer el uso de la voz: ${error?.message}`);
  return { today: data.characters_today, thisMonth: data.characters_this_month };
}

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Convierte el texto en voz y anota los caracteres. El perfil ya está comprobado. */
export async function speakResponse(profile: Profile, text: string, voice: string | null): Promise<Response> {
  if (!(await canUseNaturalVoice(profile))) return jsonError(403, "La voz natural no está disponible en esta cuenta.");
  if (!isNaturalVoice(voice)) return jsonError(400, "Esa voz no existe.");
  if (text.length > MAX_TEXT_LENGTH) return jsonError(413, "El mensaje es demasiado largo para la voz natural.");

  const usage = await getVoiceUsage(profile.id);
  if (
    usage.today + text.length > DAILY_CHARACTERS_PER_PERSON ||
    usage.thisMonth + text.length > MONTHLY_CHARACTERS
  ) {
    return jsonError(429, "Se ha llegado al límite de la voz natural.");
  }

  let audio: ArrayBuffer;
  try {
    audio = await synthesize(text, voice);
  } catch (error) {
    console.error("Voz natural fallida", error);
    return jsonError(502, "La voz natural no responde.");
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("voice_usage")
    .insert({ user_id: profile.id, provider: "azure", voice, characters: text.length });
  if (error) throw new Error(`No se ha podido registrar el uso de la voz: ${error.message}`);

  return new Response(audio, {
    headers: {
      "Content-Type": "audio/mpeg",
      // El audio no se guarda en el servidor. El navegador lo conserva un día:
      // repetir un mensaje no vuelve a gastar caracteres.
      "Cache-Control": "private, max-age=86400",
    },
  });
}
