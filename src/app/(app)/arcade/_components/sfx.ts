"use client";

/** Sonidos de 8 bits hechos en el navegador (Web Audio), sin grabaciones. Cortos y suaves. */
let context: AudioContext | null = null;

function audio() {
  if (typeof window === "undefined") return null;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

function tone(frequency: number, duration: number, type: OscillatorType = "square", delay = 0, volume = 0.05) {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

export const SFX = {
  kick: () => tone(180, 0.08, "triangle", 0, 0.08),
  shoot: () => tone(880, 0.06, "square", 0, 0.03),
  hit: () => tone(220, 0.1, "sawtooth", 0, 0.04),
  coin: () => {
    tone(988, 0.07);
    tone(1319, 0.12, "square", 0.07);
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "square", i * 0.1)),
  miss: () => {
    tone(330, 0.12, "triangle");
    tone(247, 0.2, "triangle", 0.12);
  },
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0.18, "triangle", i * 0.15)),
};

export type SoundName = keyof typeof SFX;

const KEY = "acidev-arcade-sonido";

export function soundPreference() {
  try {
    return localStorage.getItem(KEY) !== "no";
  } catch {
    return true;
  }
}

export function saveSoundPreference(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "si" : "no");
  } catch {}
}
