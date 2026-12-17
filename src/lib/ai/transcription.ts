import "server-only";

import { hasActiveConsent } from "@/lib/admin/consents";
import type { Profile } from "@/lib/auth/session";
import { permissionsFor } from "@/lib/consent";
import { MAX_RECORDING_SECONDS } from "@/lib/conversations/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_WRITING_LENGTH } from "@/lib/writing/words";
import { getUsageSummary, monthlyBudgetUsd } from "./limits";
import { openaiConnection } from "./openai";

/**
 * Micrófono: pasa a texto lo que dice el alumno (D-031), con la API de
 * transcripción de OpenAI, comprobada el 2026-12-11. El audio no se guarda:
 * llega en la petición, se envía a OpenAI y se descarta. OpenAI indica que
 * este servicio no guarda el audio, ni siquiera para vigilar abusos.
 */

const MODEL = "gpt-transcribe";
/** Dólares por minuto de audio. */
const PRICE_PER_MINUTE = 0.0045;
/** Un minuto en los formatos de los navegadores ocupa menos de 1 MB; se deja margen. */
const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
export const DAILY_SECONDS_PER_PERSON = 10 * 60;
const TIMEOUT_MS = 30_000;
/** Pista para el modelo, en inglés como pide su documentación. */
const PROMPT = "A Spanish-speaking learner practising English. They may mix in some Spanish words.";

/** Extensión que OpenAI necesita en el nombre del archivo, según el formato del navegador. */
const EXTENSIONS: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "mp4",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
};

export function isMicrophoneConfigured() {
  return process.env.AI_PROVIDER?.trim() === "openai";
}

/** Adultos, sí; menores, con el permiso 4 de su tutor. Si no se puede leer el permiso, lanza. */
export async function canUseMicrophone(profile: Profile) {
  if (!isMicrophoneConfigured()) return false;
  if (!permissionsFor(profile.age_band).includes("microfono")) return true;
  return hasActiveConsent(profile.id, "microfono");
}

export type TranscriptionResult = { ok: true; text: string } | { ok: false; status: number; error: string };

async function secondsToday(userId: string) {
  const { data, error } = await createAdminClient().rpc("transcription_seconds_today", { p_user_id: userId });
  if (error) throw new Error(`No se ha podido leer el uso del micrófono: ${error.message}`);
  return data ?? 0;
}

/**
 * Pasa una grabación a texto y anota los segundos. `reportedSeconds` lo mide el
 * navegador: solo se usa para los límites y el coste, nunca para dejar pasar
 * un archivo más grande de lo permitido.
 */
export async function transcribe(profile: Profile, audio: File, reportedSeconds: number): Promise<TranscriptionResult> {
  if (!(await canUseMicrophone(profile))) {
    return { ok: false, status: 403, error: "El micrófono no está disponible en esta cuenta." };
  }

  const type = audio.type.split(";")[0].trim().toLowerCase();
  const extension = EXTENSIONS[type];
  if (!extension) return { ok: false, status: 415, error: "Este navegador graba en un formato que no se puede usar." };
  if (audio.size === 0) return { ok: false, status: 400, error: "No se ha grabado nada. Inténtalo otra vez." };
  if (audio.size > MAX_AUDIO_BYTES) {
    return { ok: false, status: 413, error: "La grabación es demasiado larga. Prueba con frases más cortas." };
  }
  const seconds = Math.min(MAX_RECORDING_SECONDS, Math.max(1, Math.ceil(reportedSeconds) || MAX_RECORDING_SECONDS));

  const [today, { costThisMonth }] = await Promise.all([secondsToday(profile.id), getUsageSummary(profile.id)]);
  if (today + seconds > DAILY_SECONDS_PER_PERSON) {
    return { ok: false, status: 429, error: "Hoy ya has usado mucho el micrófono. Puedes seguir escribiendo." };
  }
  if (costThisMonth >= monthlyBudgetUsd()) {
    return {
      ok: false,
      status: 429,
      error: "Lemon ha llegado al límite de uso de este mes. Avisa a quien administra la app.",
    };
  }

  const { apiKey, baseUrl } = openaiConnection();
  const form = new FormData();
  form.append("model", MODEL);
  form.append("file", audio, `voz.${extension}`);
  form.append("languages[]", "en");
  form.append("languages[]", "es");
  form.append("prompt", PROMPT);

  let text: string;
  try {
    const response = await fetch(`${baseUrl}/v1/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`OpenAI ha respondido ${response.status}: ${detail.slice(0, 300)}`);
    }
    const body = (await response.json()) as { text?: unknown };
    text = typeof body.text === "string" ? body.text.trim() : "";
  } catch (error) {
    console.error("Transcripción fallida", error);
    return { ok: false, status: 502, error: "No se ha podido pasar tu voz a texto. Inténtalo otra vez o escribe." };
  }

  // Se cobra aunque no se haya entendido nada: OpenAI ha procesado el audio.
  const { error } = await createAdminClient()
    .from("transcription_usage")
    .insert({
      user_id: profile.id,
      provider: "openai",
      model: MODEL,
      seconds,
      cost_usd: Number(((seconds / 60) * PRICE_PER_MINUTE).toFixed(6)),
    });
  if (error) throw new Error(`No se ha podido registrar el uso del micrófono: ${error.message}`);

  if (!text)
    return { ok: false, status: 422, error: "No te he oído bien. Habla un poco más cerca e inténtalo otra vez." };
  // Cada pantalla recorta luego a lo suyo; un minuto hablando puede pasar de un mensaje de chat.
  return { ok: true, text: text.slice(0, MAX_WRITING_LENGTH) };
}
