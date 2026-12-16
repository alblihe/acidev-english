"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { DEFAULT_NATURAL_VOICE, isNaturalVoice, NATURAL_VOICES, VOICE_SAMPLE } from "@/lib/voice/voices";
import styles from "./ListenButtons.module.css";

/**
 * Lee un texto en inglés de dos maneras:
 * - voz natural (D-025): el servidor la pide a Azure y aquí llega el audio;
 * - voz del dispositivo (D-023): solo voces locales (localService), así que el
 *   texto no sale del equipo. Es también la reserva si falla la natural.
 */

const PREFERRED_LANGS = ["en-GB", "en-US"];

/** Voz elegida: id de una voz natural o voiceURI de una del dispositivo. */
const VOICE_STORAGE_KEY = "acidev-english-voz";
const VOICE_CHANGE_EVENT = "acidev-english-voz";

// Si el navegador no deja guardar, la elección dura hasta recargar la página.
let unsavedVoice: string | null = null;

function savedVoice() {
  try {
    return localStorage.getItem(VOICE_STORAGE_KEY) ?? unsavedVoice;
  } catch {
    return unsavedVoice;
  }
}

function saveVoice(value: string) {
  unsavedVoice = value;
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, value);
  } catch {
    // Sin almacenamiento: se usa unsavedVoice.
  }
  window.dispatchEvent(new Event(VOICE_CHANGE_EVENT));
}

// Algunos móviles escriben el idioma como en_US.
export function langOf(voice: SpeechSynthesisVoice) {
  return voice.lang.replace("_", "-");
}

/** Voces inglesas instaladas, con la británica y la estadounidense primero. */
export function deviceVoices() {
  if (!("speechSynthesis" in window)) return [];
  const rank = (voice: SpeechSynthesisVoice) => {
    const index = PREFERRED_LANGS.indexOf(langOf(voice));
    return index === -1 ? PREFERRED_LANGS.length : index;
  };
  return window.speechSynthesis
    .getVoices()
    .filter((voice) => voice.localService && /^en(-|$)/i.test(langOf(voice)))
    .sort((a, b) => rank(a) - rank(b) || langOf(a).localeCompare(langOf(b)));
}

/** La del dispositivo elegida o, si no hay o ya no está instalada, la primera. */
export function pickDeviceVoice(): SpeechSynthesisVoice | null {
  const voices = deviceVoices();
  const saved = savedVoice();
  return voices.find((voice) => voice.voiceURI === saved) ?? voices[0] ?? null;
}

/** Id de la voz natural que toca, o null si la persona ha elegido una del dispositivo. */
export function pickNaturalVoice() {
  const saved = savedVoice();
  if (isNaturalVoice(saved)) return saved;
  return deviceVoices().some((voice) => voice.voiceURI === saved) ? null : DEFAULT_NATURAL_VOICE;
}

// El navegador puede cargar las voces después que la página.
function subscribeToVoices(onChange: () => void) {
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  synth?.addEventListener?.("voiceschanged", onChange);
  window.addEventListener(VOICE_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    synth?.removeEventListener?.("voiceschanged", onChange);
    window.removeEventListener(VOICE_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** null mientras no se sabe (servidor); después, si el dispositivo tiene una voz inglesa. */
export function useDeviceVoice(): boolean | null {
  return useSyncExternalStore<boolean | null>(
    subscribeToVoices,
    () => pickDeviceVoice() !== null,
    () => null,
  );
}

type Speed = { label: string; device: number; natural: number };

// El audio natural se ralentiza al reproducirlo, sin pedirlo otra vez.
export const SPEEDS: Speed[] = [
  { label: "Escuchar", device: 1, natural: 1 },
  { label: "Más despacio", device: 0.65, natural: 0.75 },
];

// Solo suena un mensaje a la vez en toda la página.
let stopActive: (() => void) | null = null;

export function claimPlayer(stop: () => void) {
  stopActive?.();
  stopActive = stop;
}

export function ListenButtons({
  text,
  audioUrl,
  className,
}: {
  text: string;
  /** Dirección del audio natural. Sin ella, solo se usa la voz del dispositivo. */
  audioUrl?: string;
  className?: string;
}) {
  const hasDeviceVoice = useDeviceVoice();
  const [playing, setPlaying] = useState<Speed | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const stopRef = useRef<(() => void) | null>(null);

  // Al salir de la página se calla, si era este mensaje el que sonaba.
  useEffect(() => () => stopRef.current?.(), []);

  if (!hasDeviceVoice && !audioUrl) return null;

  /** Calla lo anterior y empieza una reproducción que se puede parar. */
  function begin(speed: Speed, silence: () => void) {
    let live = true;
    const finish = () => {
      if (!live) return;
      live = false;
      stopRef.current = null;
      silence();
      setPlaying(null);
      setLoading(false);
    };
    claimPlayer(finish);
    stopRef.current = finish;
    setPlaying(speed);
    return { isLive: () => live, finish };
  }

  function playDevice(speed: Speed) {
    const voice = pickDeviceVoice();
    if (!voice) return false;
    const { finish } = begin(speed, () => window.speechSynthesis.cancel());
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = langOf(voice);
    utterance.rate = speed.device;
    utterance.onend = utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
    return true;
  }

  async function playNatural(url: string, voice: string, speed: Speed) {
    const audio = new Audio();
    const abort = new AbortController();
    let objectUrl = "";
    const { isLive, finish } = begin(speed, () => {
      abort.abort();
      audio.pause();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    });
    setLoading(true);
    try {
      const response = await fetch(`${url}?voz=${voice}`, { signal: abort.signal });
      if (!response.ok) throw new Error(String(response.status));
      const blob = await response.blob();
      if (!isLive()) return;
      objectUrl = URL.createObjectURL(blob);
      audio.src = objectUrl;
      audio.defaultPlaybackRate = speed.natural;
      audio.playbackRate = speed.natural;
      audio.onended = finish;
      await audio.play();
      if (isLive()) setLoading(false);
    } catch (error) {
      if (!isLive()) return;
      finish();
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        // Algunos móviles exigen otro toque; el audio ya está descargado.
        setNotice("El audio ya está listo: pulsa otra vez.");
        return;
      }
      setNotice(
        playDevice(speed)
          ? "La voz natural no está disponible ahora. Suena la de tu dispositivo."
          : "La voz natural no está disponible ahora. Inténtalo más tarde.",
      );
    }
  }

  function play(speed: Speed) {
    setNotice("");
    const natural = audioUrl ? pickNaturalVoice() : null;
    if (audioUrl && natural) void playNatural(audioUrl, natural, speed);
    else playDevice(speed);
  }

  const excerpt = text.length > 40 ? `${text.slice(0, 40)}…` : text;
  return (
    <>
      <div className={className}>
        {SPEEDS.map((speed) => {
          const active = playing === speed;
          const visible = active ? (loading ? "Preparando… Parar" : "Parar") : speed.label;
          return (
            <button
              key={speed.label}
              type="button"
              className="link-button"
              aria-label={`${visible}: ${excerpt}`}
              onClick={() => (active ? stopRef.current?.() : play(speed))}
            >
              {visible}
            </button>
          );
        })}
      </div>
      {audioUrl && (
        <p role="status" className={notice ? "field-hint" : "visually-hidden"}>
          {notice}
        </p>
      )}
    </>
  );
}

const regionNames = new Intl.DisplayNames(["es"], { type: "region" });

/** «Microsoft Hazel - English (United Kingdom)» → «Reino Unido · Hazel». */
function voiceLabel(voice: SpeechSynthesisVoice) {
  const name = voice.name.replace(/^Microsoft /, "").replace(/ - .*$/, "");
  const region = langOf(voice).match(/-([A-Z]{2})$/i)?.[1];
  return region ? `${regionNames.of(region.toUpperCase())} · ${name}` : name;
}

// Texto estable para useSyncExternalStore: cambia si cambian las voces o la elegida.
function voicesSnapshot() {
  return JSON.stringify({
    natural: pickNaturalVoice(),
    device: pickDeviceVoice()?.voiceURI ?? null,
    options: deviceVoices().map((voice) => ({ value: voice.voiceURI, label: voiceLabel(voice) })),
  });
}

export function MissingVoiceHint() {
  return (
    <p className="field-hint">
      Para escuchar el inglés, instala una voz en inglés en los ajustes de idioma de tu dispositivo.
    </p>
  );
}

/** En el chat: enlace para cambiar la voz o, si no hay ninguna, cómo instalarla. */
export function VoiceHint({ naturalVoice }: { naturalVoice: boolean }) {
  const hasDeviceVoice = useDeviceVoice();
  if (hasDeviceVoice === null) return null;
  if (!hasDeviceVoice && !naturalVoice) return <MissingVoiceHint />;
  return (
    <p className="field-hint">
      <Link href="/ajustes#voz">Cambiar la voz de Lemon</Link>
    </p>
  );
}

/** Elige la voz de Lemon y la prueba con una frase de muestra. */
export function VoicePicker({ naturalVoice }: { naturalVoice: boolean }) {
  const id = useId();
  const snapshot = useSyncExternalStore(subscribeToVoices, voicesSnapshot, () => null);
  if (snapshot === null) return null;

  const { natural, device, options } = JSON.parse(snapshot) as {
    natural: string | null;
    device: string | null;
    options: { value: string; label: string }[];
  };
  const selected = (naturalVoice && natural) || device;
  if (!selected) return <MissingVoiceHint />;

  const deviceOptions = options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  ));
  return (
    <div className="field">
      <label htmlFor={id}>Voz de Lemon</label>
      <select id={id} className="input" value={selected} onChange={(event) => saveVoice(event.target.value)}>
        {naturalVoice ? (
          <>
            <optgroup label="Voces naturales">
              {NATURAL_VOICES.map((voice) => (
                <option key={voice.id} value={voice.id}>
                  {voice.label}
                </option>
              ))}
            </optgroup>
            {options.length > 0 && <optgroup label="Voces de este dispositivo">{deviceOptions}</optgroup>}
          </>
        ) : (
          deviceOptions
        )}
      </select>
      {naturalVoice && (
        <p className="field-hint">
          Las voces naturales están generadas por ordenador. Para crearlas, se envía a Microsoft el
          mensaje de Lemon, nunca tu nombre de usuario. Las del dispositivo no envían nada.
        </p>
      )}
      <p className="field-hint">
        Prueba: <span lang="en">{VOICE_SAMPLE}</span>
      </p>
      <ListenButtons
        key={selected}
        text={VOICE_SAMPLE}
        audioUrl={naturalVoice ? "/api/voz/muestra" : undefined}
        className={styles.buttons}
      />
    </div>
  );
}
