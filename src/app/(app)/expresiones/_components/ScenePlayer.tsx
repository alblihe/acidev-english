"use client";

import { useEffect, useRef, useState } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import {
  claimPlayer,
  deviceVoices,
  langOf,
  MissingVoiceHint,
  pickDeviceVoice,
  pickNaturalVoice,
  SPEEDS,
  useDeviceVoice,
} from "@/components/ListenButtons";
import { startClockOnPractice } from "@/lib/practice-clock";
import type { Scene } from "@/lib/scenes/content";
import styles from "../expresiones.module.css";

/** La frase con las expresiones de la escena resaltadas. */
function Highlighted({ text, expressions }: { text: string; expressions: string[] }) {
  const found = expressions.find((expression) => text.includes(expression));
  if (!found) return text;
  const [before, ...after] = text.split(found);
  return (
    <>
      {before}
      <mark>{found}</mark>
      {after.join(found)}
    </>
  );
}

/** Voz del dispositivo para cada personaje: otra del mismo idioma o, si no hay, la misma más aguda. */
function deviceVoiceFor(speaker: 0 | 1) {
  const main = pickDeviceVoice();
  if (!main || speaker === 0) return { voice: main, pitch: 1 };
  const other = deviceVoices().find((voice) => voice.voiceURI !== main.voiceURI && langOf(voice) === langOf(main));
  return { voice: other ?? main, pitch: other ? 1 : 1.4 };
}

type Playing = { index: number; whole: boolean };

/**
 * El diálogo de una escena, frase a frase o entero. Con voz natural, cada
 * personaje tiene la suya; si falla o no se puede usar, suena la del dispositivo.
 */
export function ScenePlayer({
  scene,
  names,
  naturalVoice,
}: {
  scene: Pick<Scene, "slug" | "cast" | "lines" | "expressions">;
  names: [string, string];
  naturalVoice: boolean;
}) {
  const hasDeviceVoice = useDeviceVoice();
  const [playing, setPlaying] = useState<Playing | null>(null);
  const [slow, setSlow] = useState(false);
  const [translated, setTranslated] = useState(false);
  const [notice, setNotice] = useState("");
  const stopRef = useRef<(() => void) | null>(null);
  const canListen = naturalVoice || hasDeviceVoice;

  // Al salir de la página se calla, si era esta escena la que sonaba.
  useEffect(() => () => stopRef.current?.(), []);

  async function play(first: number, last: number) {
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
        fetch(`/api/voz/escena/${scene.slug}/f${index}`, { signal: abort.signal }).then(async (response) => {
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
          if (!live) return;
          if (error instanceof DOMException && error.name === "NotAllowedError") {
            finish();
            setNotice("El audio ya está listo: pulsa otra vez.");
            return;
          }
          natural = false;
          if (!pickDeviceVoice()) {
            finish();
            setNotice("La voz natural no está disponible ahora. Inténtalo más tarde.");
            return;
          }
          setNotice("La voz natural no está disponible ahora. Suena la de tu dispositivo.");
        }
      }
      await playDevice(index);
    }
    finish();
  }

  const expressions = scene.expressions.map(({ text }) => text);
  return (
    <>
      <div className={styles.controls}>
        {canListen && (
          <>
            <button
              type="button"
              className="button button-primary"
              onClick={() => (playing?.whole ? stopRef.current?.() : play(0, scene.lines.length - 1))}
            >
              <Icon name={playing?.whole ? "stop" : "play"} size={18} />
              {playing?.whole ? "Parar" : "Escuchar la escena"}
            </button>
            <button
              type="button"
              className="button button-secondary"
              aria-pressed={slow}
              onClick={() => {
                stopRef.current?.();
                setSlow(!slow);
              }}
            >
              <Icon name={slow ? "check" : "clock"} size={18} />
              Más despacio
            </button>
          </>
        )}
        <button
          type="button"
          className="button button-secondary"
          aria-pressed={translated}
          onClick={() => setTranslated(!translated)}
        >
          <Icon name={translated ? "check" : "doc"} size={18} />
          Ver la traducción
        </button>
      </div>
      {hasDeviceVoice === false && !naturalVoice && <MissingVoiceHint />}
      <p role="status" className={notice ? "field-hint" : "visually-hidden"}>
        {notice}
      </p>

      <ol className={styles.lines} aria-label="Diálogo">
        {scene.lines.map(([speaker, english, spanish], index) => {
          const active = playing?.index === index;
          return (
            <li key={index} data-speaker={speaker} data-active={active || undefined}>
              <Avatar id={scene.cast[speaker]} size={56} />
              <div className={styles.bubble}>
                <p className={styles.speaker}>{names[speaker]}</p>
                <p lang="en" className={styles.english}>
                  <Highlighted text={english} expressions={expressions} />
                </p>
                {translated && <p className={styles.spanish}>{spanish}</p>}
              </div>
              {canListen && (
                <button
                  type="button"
                  className={styles.lineButton}
                  aria-label={active ? "Parar" : `Escuchar: ${english}`}
                  onClick={() => (active ? stopRef.current?.() : play(index, index))}
                >
                  <Icon name={active ? "stop" : "play"} size={20} />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
