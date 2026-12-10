/** Voces naturales de Azure (D-025). Compartido entre el servidor y la pantalla. */
export const NATURAL_VOICES = [
  { id: "en-GB-SoniaNeural", label: "Reino Unido · Sonia" },
  { id: "en-GB-RyanNeural", label: "Reino Unido · Ryan" },
  { id: "en-GB-MaisieNeural", label: "Reino Unido · Maisie (voz infantil)" },
  { id: "en-US-JennyNeural", label: "Estados Unidos · Jenny" },
  { id: "en-US-AndrewNeural", label: "Estados Unidos · Andrew" },
  { id: "en-US-AnaNeural", label: "Estados Unidos · Ana (voz infantil)" },
] as const;

export type NaturalVoiceId = (typeof NATURAL_VOICES)[number]["id"];

export const DEFAULT_NATURAL_VOICE: NaturalVoiceId = "en-GB-SoniaNeural";

export function isNaturalVoice(value: string | null): value is NaturalVoiceId {
  return NATURAL_VOICES.some((voice) => voice.id === value);
}

/** Frase para probar las voces en Ajustes. */
export const VOICE_SAMPLE = "Hi! I'm Lemon. What would you like to talk about today?";
