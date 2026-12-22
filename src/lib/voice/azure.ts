import "server-only";

import type { NaturalVoiceId } from "./voices";

/**
 * Texto a voz de Azure Speech, por su API REST en tiempo real.
 * https://learn.microsoft.com/azure/ai-services/speech-service/rest-text-to-speech
 */

// Solo regiones de la Unión Europea: Azure procesa la voz en la región del recurso.
const EU_REGIONS = [
  "westeurope",
  "northeurope",
  "francecentral",
  "germanywestcentral",
  "swedencentral",
  "italynorth",
];

function getConfig() {
  const key = process.env.AZURE_SPEECH_KEY?.trim();
  const region = process.env.AZURE_SPEECH_REGION?.trim().toLowerCase();
  if (!key || !region) return null;
  if (!EU_REGIONS.includes(region)) {
    console.error("AZURE_SPEECH_REGION no es una región permitida de la UE: la voz natural queda apagada.");
    return null;
  }
  // Para las pruebas automáticas: un servidor falso en este mismo equipo.
  const testUrl = process.env.AZURE_SPEECH_TEST_URL;
  const fake = testUrl && /^http:\/\/localhost:\d+$/.test(testUrl) ? testUrl : null;
  const url = fake ?? `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const sttUrl = `${fake ?? `https://${region}.stt.speech.microsoft.com`}/speech/recognition/conversation/cognitiveservices/v1`;
  return { key, url, sttUrl };
}

export function isAzureConfigured() {
  return getConfig() !== null;
}

const XML_ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" };

function toSsml(text: string, voice: NaturalVoiceId) {
  const safe = text
    // Caracteres de control que XML no admite.
    .replace(/[^\t\n\r -�]/g, " ")
    .replace(/[&<>"']/g, (char) => XML_ENTITIES[char]);
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voice.slice(0, 5)}"><voice name="${voice}">${safe}</voice></speak>`;
}

/** Devuelve el audio en MP3. Solo se envían el texto y la voz: ningún dato de la cuenta. */
export async function synthesize(text: string, voice: NaturalVoiceId): Promise<ArrayBuffer> {
  const config = getConfig();
  if (!config) throw new Error("La voz natural no está configurada.");

  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": config.key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "web-app",
    },
    body: toSsml(text, voice),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Azure Speech ha respondido ${response.status}.`);
  const audio = await response.arrayBuffer();
  if (audio.byteLength === 0) throw new Error("Azure Speech ha devuelto un audio vacío.");
  return audio;
}

export type WordScore = { word: string; score: number; error: "None" | "Omission" | "Insertion" | "Mispronunciation" | string };
export type PronunciationScores = {
  score: number;
  accuracy: number;
  fluency: number;
  completeness: number;
  words: WordScore[];
};

type AzureWord = {
  Word?: string;
  AccuracyScore?: number;
  ErrorType?: string;
  PronunciationAssessment?: { AccuracyScore?: number; ErrorType?: string };
};
type AzureBest = {
  AccuracyScore?: number;
  FluencyScore?: number;
  CompletenessScore?: number;
  PronScore?: number;
  PronunciationAssessment?: { AccuracyScore?: number; FluencyScore?: number; CompletenessScore?: number; PronScore?: number };
  Words?: AzureWord[];
};

const round = (value: number | undefined) => Math.max(0, Math.min(100, Math.round(value ?? 0)));

/**
 * Evaluación de pronunciación (D-064), con la API REST de voz a texto para audio
 * corto, comprobada el 2026-12-22. Solo se envían la grabación (WAV PCM de 16 kHz)
 * y la frase de referencia: ningún dato de la cuenta. Null si no ha oído voz.
 * https://learn.microsoft.com/azure/ai-services/speech-service/rest-speech-to-text-short
 */
export async function assessPronunciation(wav: ArrayBuffer, referenceText: string): Promise<PronunciationScores | null> {
  const config = getConfig();
  if (!config) throw new Error("Azure Speech no está configurado.");
  const assessment = Buffer.from(
    JSON.stringify({
      ReferenceText: referenceText,
      GradingSystem: "HundredMark",
      Granularity: "Word",
      Dimension: "Comprehensive",
      EnableMiscue: true,
    }),
  ).toString("base64");

  const response = await fetch(`${config.sttUrl}?language=en-GB&format=detailed`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": config.key,
      "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
      Accept: "application/json",
      "Pronunciation-Assessment": assessment,
    },
    body: wav,
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`Azure Speech ha respondido ${response.status}.`);
  const body = (await response.json()) as { RecognitionStatus?: string; NBest?: AzureBest[] };
  if (body.RecognitionStatus !== "Success") {
    if (["NoMatch", "InitialSilenceTimeout", "BabbleTimeout"].includes(body.RecognitionStatus ?? "")) return null;
    throw new Error(`Azure Speech no ha reconocido el audio: ${body.RecognitionStatus}`);
  }
  const best = body.NBest?.[0];
  if (!best) return null;
  // La API REST las da directamente; el SDK, dentro de PronunciationAssessment. Se aceptan las dos.
  const scores = { ...best.PronunciationAssessment, ...best };
  return {
    score: round(scores.PronScore),
    accuracy: round(scores.AccuracyScore),
    fluency: round(scores.FluencyScore),
    completeness: round(scores.CompletenessScore),
    words: (best.Words ?? []).map((word) => ({
      word: String(word.Word ?? ""),
      score: round(word.AccuracyScore ?? word.PronunciationAssessment?.AccuracyScore),
      error: word.ErrorType ?? word.PronunciationAssessment?.ErrorType ?? "None",
    })),
  };
}
