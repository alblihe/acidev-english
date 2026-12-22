import "server-only";

import type { Profile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { assessPronunciation, type PronunciationScores } from "@/lib/voice/azure";
import { canUsePronunciation } from "@/lib/voice/service";
import { findPhrase, MAX_SECONDS } from "./content";

/**
 * Pronunciación (D-064). La grabación llega en WAV PCM de 16 kHz, se envía a
 * Azure con la frase y se descarta. Se guardan la frase, los segundos y las notas.
 */

/** Por persona y día: 5 minutos de grabación. */
export const DAILY_SECONDS = 300;
/** Toda la app al mes: 4 horas, por debajo de las 5 gratis de Azure. */
export const MONTHLY_SECONDS = 4 * 3600;

const SAMPLE_RATE = 16_000;

/** Comprueba la cabecera y devuelve los segundos de audio, o null si no es el formato esperado. */
export function wavSeconds(buffer: ArrayBuffer) {
  if (buffer.byteLength < 44) return null;
  const view = new DataView(buffer);
  const text = (offset: number) => String.fromCharCode(...new Uint8Array(buffer, offset, 4));
  if (text(0) !== "RIFF" || text(8) !== "WAVE" || text(12) !== "fmt " || text(36) !== "data") return null;
  const pcm = view.getUint16(20, true) === 1;
  const mono = view.getUint16(22, true) === 1;
  const rate = view.getUint32(24, true) === SAMPLE_RATE;
  const bits = view.getUint16(34, true) === 16;
  if (!pcm || !mono || !rate || !bits) return null;
  const bytes = Math.min(view.getUint32(40, true), buffer.byteLength - 44);
  return bytes / (SAMPLE_RATE * 2);
}

export type AttemptResult =
  | { ok: true; scores: PronunciationScores | null }
  | { ok: false; status: number; error: string };

export async function assessAttempt(profile: Profile, phraseId: string, wav: ArrayBuffer): Promise<AttemptResult> {
  // Si no se puede leer el permiso, lanza: nunca se envía nada por defecto.
  if (!(await canUsePronunciation(profile))) {
    return { ok: false, status: 403, error: "No tienes activada la pronunciación." };
  }
  const found = findPhrase(phraseId);
  if (!found) return { ok: false, status: 400, error: "Esa frase no existe." };
  const seconds = wavSeconds(wav);
  if (seconds === null) return { ok: false, status: 400, error: "La grabación no tiene el formato esperado." };
  if (seconds < 0.3) return { ok: false, status: 400, error: "La grabación es demasiado corta. Vuelve a intentarlo." };
  if (seconds > MAX_SECONDS + 1) {
    return { ok: false, status: 400, error: `Graba como mucho ${MAX_SECONDS} segundos.` };
  }

  const admin = createAdminClient();
  const { data: used, error } = await admin.rpc("pronunciation_seconds", { p_user_id: profile.id }).single();
  if (error || !used) throw new Error(`No se ha podido leer el uso de la pronunciación: ${error?.message}`);
  if (used.today + seconds > DAILY_SECONDS) {
    return { ok: false, status: 429, error: "Hoy ya has practicado mucho la pronunciación. ¡Mañana seguimos!" };
  }
  if (used.this_month + seconds > MONTHLY_SECONDS) {
    return { ok: false, status: 429, error: "La pronunciación ha llegado al límite de este mes. Avisa a quien administra la app." };
  }

  const scores = await assessPronunciation(wav, found.phrase.en);
  const { error: insertError } = await admin.from("pronunciation_attempts").insert({
    user_id: profile.id,
    phrase: phraseId,
    seconds: Math.max(1, Math.ceil(seconds)),
    score: scores?.score ?? null,
    accuracy: scores?.accuracy ?? null,
    fluency: scores?.fluency ?? null,
    completeness: scores?.completeness ?? null,
  });
  if (insertError) throw new Error(`No se ha podido guardar el intento: ${insertError.message}`);
  return { ok: true, scores };
}

/** La mejor nota de cada frase, para marcar las ya conseguidas. */
export async function bestScores(userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("pronunciation_attempts")
    .select("phrase, score")
    .eq("user_id", userId)
    .not("score", "is", null);
  if (error) throw new Error(`No se han podido leer tus notas: ${error.message}`);
  const best = new Map<string, number>();
  for (const row of data) best.set(row.phrase, Math.max(best.get(row.phrase) ?? 0, row.score ?? 0));
  return best;
}
