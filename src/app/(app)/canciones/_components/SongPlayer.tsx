"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/Icon";
import type { Song } from "@/lib/songs/content";
import scenes from "../../expresiones/expresiones.module.css";
import { useSceneAudio } from "../../expresiones/_components/useSceneAudio";
import styles from "../canciones.module.css";
import { useMelody } from "./useMelody";

type PlayerSong = Pick<Song, "slug" | "lines" | "bpm">;

/** Los versos, en la forma que lee `useSceneAudio`, con una sola voz. */
export function useVerseVoice(song: Pick<Song, "slug" | "lines">, naturalVoice: boolean) {
  return useSceneAudio(
    { slug: song.slug, lines: song.lines.map(({ en, es }) => [0, en, es]) },
    naturalVoice,
    "/api/voz/cancion",
  );
}

/** La letra con su melodía: se ilumina la palabra que toca. Cada verso se puede oír leído. */
export function SongPlayer({ song, naturalVoice }: { song: PlayerSong; naturalVoice: boolean }) {
  const melody = useMelody(song);
  const voice = useVerseVoice(song, naturalVoice);
  const [slow, setSlow] = useState(false);
  const [translated, setTranslated] = useState(true);
  const notice = melody.notice || voice.notice;
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);

  // Mientras suena, el verso que toca se mantiene a la vista, también sobre la barra del móvil.
  const line = melody.now?.line;
  useEffect(() => {
    if (line === undefined) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    lineRefs.current[line]?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [line]);

  return (
    <>
      <div className={scenes.controls}>
        <button type="button" className="button button-primary" onClick={() => (melody.now ? melody.stop() : melody.play(slow))}>
          <Icon name={melody.now ? "stop" : "play"} size={18} />
          {melody.now ? "Parar" : "Tocar la melodía"}
        </button>
        <button
          type="button"
          className="button button-secondary"
          aria-pressed={slow}
          onClick={() => {
            melody.stop();
            voice.stop();
            setSlow(!slow);
          }}
        >
          <Icon name={slow ? "check" : "clock"} size={18} />
          Más despacio
        </button>
        <button type="button" className="button button-secondary" aria-pressed={translated} onClick={() => setTranslated(!translated)}>
          <Icon name={translated ? "check" : "doc"} size={18} />
          Ver la traducción
        </button>
      </div>
      <p role="status" className={notice ? "field-hint" : "visually-hidden"}>
        {notice}
      </p>
      <ol className={styles.lyrics} aria-label="Letra">
        {song.lines.map(({ en, es }, index) => {
          const reading = voice.playing?.index === index;
          const singing = melody.now?.line === index;
          return (
            <li
              key={index}
              ref={(element) => {
                lineRefs.current[index] = element;
              }}
              data-active={singing || reading || undefined}
            >
              <div>
                <p lang="en" className={styles.verse}>
                  {en.split(" ").map((word, position) => (
                    <span key={position}>
                      <span className={styles.word} data-now={(singing && melody.now?.word === position) || undefined}>
                        {word}
                      </span>{" "}
                    </span>
                  ))}
                </p>
                {translated && <p className={scenes.spanish}>{es}</p>}
              </div>
              {voice.canListen && (
                <button
                  type="button"
                  className={scenes.lineButton}
                  aria-label={reading ? "Parar" : `Escuchar leído: ${en}`}
                  onClick={() => (reading ? voice.stop() : voice.play(index, index, slow))}
                >
                  <Icon name={reading ? "stop" : "play"} size={20} />
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
