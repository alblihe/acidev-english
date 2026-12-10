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
  const url =
    testUrl && /^http:\/\/localhost:\d+$/.test(testUrl)
      ? testUrl
      : `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
  return { key, url };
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
