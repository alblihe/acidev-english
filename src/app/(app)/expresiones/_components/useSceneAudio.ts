"use client";

import { useEffect, useRef, useState } from "react";

import {
  claimPlayer,
  deviceVoices,
  langOf,
  pickDeviceVoice,
  pickNaturalVoice,
  SPEEDS,
  useDeviceVoice,
} from "@/components/ListenButtons";
import { startClockOnPractice } from "@/lib/practice-clock";
import type { Scene } from "@/lib/scenes/content";

/** Voz del dispositivo para cada personaje: otra del mismo idioma o, si no hay, la misma más aguda. */
function deviceVoiceFor(speaker: 0 | 1) {
  const main = pickDeviceVoice();
  if (!main || speaker === 0) return { voice: main, pitch: 1 };
  const other = deviceVoices().find((voice) => voice.voiceURI !== main.voiceURI && langOf(voice) === langOf(main));
  return { voice: other ?? main, pitch: other ? 1 : 1.4 };
}

type Playing = { index: number; whole: boolean };

/**
 * Lee las frases de una escena, seguidas o de una en una. Con voz natural, cada
 * personaje tiene la suya; si falla o no se puede usar, suena la del dispositivo.
 */
export function useSceneAudio(
  scene: Pick<Scene, "slug" | "lines">,
  naturalVoice: boolean,
  /** De dónde sale la voz natural. También lee canciones (D-044) y audios de Listening (D-045). */
  voiceUrl = "/api/voz/escena",
) {
  const hasDeviceVoice = useDeviceVoice();
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [notice, setNotice] = useState("");
  const stopRef = useRef<(() => void) | null>(null);

  // Al salir de la página se calla, si era esta escena la que sonaba.
  useEffect(() => () => stopRef.current?.(), []);

  /** Dice si ha sonado hasta el final. */
  async function play(first: number, last: number, slow = false): Promise<boolean> {
    const speed = SPEEDS[slow ? 1 : 0];
    const whole = first !== last;
    const abort = new AbortController();
    // Un solo reproductor para todas: algunos móviles exigen un toque por cada uno nuevo.
    const audio = new Audio();
    const urls: string[] = [];
    let live = true;
    const finish = () => {
      if (!live) return;
      live = false;
      stopRef.current = null;
      abort.abort();
      audio.pause();
      urls.forEach((url) => URL.revokeObjectURL(url));
      if (hasDeviceVoice) window.speechSynthesis.cancel();
      setPlaying(null);
    };
    claimPlayer(finish);
    stopRef.current = finish;
    setNotice("");
    startClockOnPractice();

    const requests = new Map<number, Promise<string>>();
    /** Pide el audio de una frase, una sola vez. */
    const load = (index: number) => {
      const request =
        requests.get(index) ??
        fetch(`${voiceUrl}/${scene.slug}/f${index}`, { signal: abort.signal }).then(async (response) => {
          if (!response.ok) throw new Error(String(response.status));
          const url = URL.createObjectURL(await response.blob());
          urls.push(url);
          return url;
        });
      requests.set(index, request);
      return request;
    };

    const playNatural = async (index: number) => {
      // La siguiente se va pidiendo mientras suena esta. Si falla, se verá al llegar a ella.
      const request = load(index);
      if (index < last) request.then(() => (live ? load(index + 1) : "")).catch(() => {});
      const url = await request;
      if (!live) return;
      await new Promise<void>((resolve, reject) => {
        audio.onended = () => resolve();
        audio.onerror = () => reject(new Error("audio"));
        audio.src = url;
        audio.defaultPlaybackRate = speed.natural;
        audio.playbackRate = speed.natural;
        audio.play().catch(reject);
      });
    };

    const playDevice = (index: number) =>
      new Promise<void>((resolve) => {
        const [speaker, text] = scene.lines[index];
        const { voice, pitch } = deviceVoiceFor(speaker);
        if (!voice) return resolve();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.lang = langOf(voice);
        utterance.rate = speed.device;
        utterance.pitch = pitch;
        utterance.onend = utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      });

    // Si la persona ha elegido una voz de su dispositivo, se respeta.
    let natural = naturalVoice && pickNaturalVoice() !== null;
    for (let index = first; index <= last && live; index++) {
      setPlaying({ index, whole });
      if (natural) {
        try {
          await playNatural(index);
          continue;
        } catch (error) {
          if (!live) return false;
          if (error instanceof DOMException && error.name === "NotAllowedError") {
            finish();
            setNotice("El audio ya está listo: pulsa otra vez.");
            return false;
          }
          natural = false;
          if (!pickDeviceVoice()) {
            finish();
            setNotice("La voz natural no está disponible ahora. Inténtalo más tarde.");
            return false;
          }
          setNotice("La voz natural no está disponible ahora. Suena la de tu dispositivo.");
        }
      }
      await playDevice(index);
    }
    const completed = live;
    finish();
    return completed;
  }

  return {
    playing,
    notice,
    play,
    stop: () => stopRef.current?.(),
    canListen: naturalVoice || hasDeviceVoice === true,
    missingVoice: hasDeviceVoice === false && !naturalVoice,
  };
}
