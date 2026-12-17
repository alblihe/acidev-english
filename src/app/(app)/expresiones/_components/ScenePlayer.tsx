"use client";

import { useState } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { MissingVoiceHint } from "@/components/ListenButtons";
import type { Scene } from "@/lib/scenes/content";
import styles from "../expresiones.module.css";
import { useSceneAudio } from "./useSceneAudio";

/** La frase con las expresiones de la escena resaltadas. */
export function Highlighted({ text, expressions }: { text: string; expressions: string[] }) {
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

/** El diálogo de una escena, frase a frase o entero. También el texto de un audio de Listening (D-045). */
export function ScenePlayer({
  scene,
  names,
  naturalVoice,
  voiceUrl,
  listenLabel = "Escuchar la escena",
}: {
  scene: Pick<Scene, "slug" | "cast" | "lines" | "expressions">;
  names: [string, string];
  naturalVoice: boolean;
  voiceUrl?: string;
  listenLabel?: string;
}) {
  const { playing, notice, play, stop, canListen, missingVoice } = useSceneAudio(scene, naturalVoice, voiceUrl);
  const [slow, setSlow] = useState(false);
  const [translated, setTranslated] = useState(false);

  const expressions = scene.expressions.map(({ text }) => text);
  return (
    <>
      <div className={styles.controls}>
        {canListen && (
          <>
            <button
              type="button"
              className="button button-primary"
              onClick={() => (playing?.whole ? stop() : play(0, scene.lines.length - 1, slow))}
            >
              <Icon name={playing?.whole ? "stop" : "play"} size={18} />
              {playing?.whole ? "Parar" : listenLabel}
            </button>
            <button
              type="button"
              className="button button-secondary"
              aria-pressed={slow}
              onClick={() => {
                stop();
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
      {missingVoice && <MissingVoiceHint />}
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
                  onClick={() => (active ? stop() : play(index, index, slow))}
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
