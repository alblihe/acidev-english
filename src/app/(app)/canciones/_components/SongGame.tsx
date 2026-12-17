"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/Icon";
import { MissingVoiceHint } from "@/components/ListenButtons";
import { shuffled } from "@/lib/games/arcade";
import { startClockOnPractice } from "@/lib/practice-clock";
import { isSongOrder, songTotal, splitGap, type Song } from "@/lib/songs/content";
import { GameResult, type ReviewLine } from "../../juegos/_components/GameResult";
import { Gems } from "../../juegos/_components/Gems";
import games from "../../juegos/juegos.module.css";
import { finishSongAction } from "../actions";
import styles from "../canciones.module.css";
import { useVerseVoice } from "./SongPlayer";

/** Lo que cambia en cada partida. */
export type SongRound = { options: string[][]; verses: number[] };
export function newSongRound(song: Pick<Song, "gaps" | "lines" | "order">): SongRound {
  let verses = shuffled(song.order);
  while (isSongOrder(song, verses)) verses = shuffled(song.order);
  return { options: song.gaps.map(({ word, wrong }) => shuffled([word, ...wrong])), verses };
}

/** La práctica de una canción: cinco huecos para completar y los versos para ordenar. */
export function SongGame({ song, naturalVoice }: { song: Omit<Song, "words" | "origin">; naturalVoice: boolean }) {
  const voice = useVerseVoice(song, naturalVoice);
  const [round, setRound] = useState<SongRound | null>(null);
  const [step, setStep] = useState(0);
  const [chosen, setChosen] = useState<string | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [failed, setFailed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState("");
  const [won, setWon] = useState<boolean[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Al cambiar de paso, el foco va al título.
  useEffect(() => {
    if (round) headingRef.current?.focus();
  }, [step, round, solved]);

  const total = songTotal(song);

  function start() {
    startClockOnPractice();
    setRound(newSongRound(song));
    setStep(0);
    setWon([]);
    setChosen(null);
    setPlaced([]);
    setFailed(false);
    setSolved(false);
    setMessage("");
  }

  if (!round) {
    return (
      <section className={games.board} aria-labelledby="practica">
        <h2 id="practica">Escucha, completa y ordena</h2>
        <p>
          Faltan cinco palabras de la canción: escucha cada verso y elige la buena. Después, pon los versos en orden. Ganas
          un rombo por cada acierto a la primera.
        </p>
        {voice.missingVoice && <MissingVoiceHint />}
        <div className={games.actions}>
          <button type="button" className="button button-primary" onClick={start}>
            <Icon name="play" size={18} />
            Empezar
          </button>
        </div>
      </section>
    );
  }

  if (step >= total) {
    const lines: ReviewLine[] = [
      ...song.gaps.map(({ word, es }, i) => ({ en: word, es, ok: won[i] })),
      { en: song.title, es: "Los versos en orden", ok: won[total - 1] },
    ];
    return (
      <GameResult
        lines={lines}
        onAgain={start}
        save={(correct) => finishSongAction(song.slug, correct)}
        back={{ href: "/canciones", label: "Todas las canciones", icon: "headphones" }}
      />
    );
  }

  const progress = (
    <>
      <p className={games.count}>
        Reto {step + 1} de {total}
      </p>
      <Gems won={won.filter(Boolean).length} total={total} />
    </>
  );
  const notice = (
    <p role="status" className={voice.notice ? "field-hint" : "visually-hidden"}>
      {voice.notice}
    </p>
  );
  const next = (
    <button
      type="button"
      className="button button-primary"
      onClick={() => {
        voice.stop();
        setChosen(null);
        setStep(step + 1);
      }}
    >
      {step + 1 === total ? "Ver el resultado" : "Siguiente"}
      <Icon name="arrow" size={18} />
    </button>
  );

  if (step < song.gaps.length) {
    const gap = song.gaps[step];
    const line = song.lines[gap.line];
    const [before, after] = splitGap(line.en, gap.word);
    const right = chosen === gap.word;
    return (
      <section className={games.board} aria-labelledby="reto">
        {progress}
        <h2 id="reto" ref={headingRef} tabIndex={-1}>
          ¿Qué palabra falta?
        </h2>
        <p lang="en" className={styles.gapLine}>
          {before}
          {chosen ? (
            <mark>{gap.word}</mark>
          ) : (
            <span className={styles.gap}>
              <span className="visually-hidden" lang="es">
                (hueco)
              </span>
            </span>
          )}
          {after}
        </p>
        <p>{line.es}</p>
        {voice.canListen && (
          <div className={games.actions}>
            {[false, true].map((slow) => (
              <button
                key={String(slow)}
                type="button"
                className="button button-secondary"
                onClick={() => voice.play(gap.line, gap.line, slow)}
              >
                <Icon name={slow ? "clock" : "play"} size={18} />
                {slow ? "Más despacio" : "Escuchar el verso"}
              </button>
            ))}
          </div>
        )}
        {notice}
        <div className={`${games.tiles} ${styles.options}`} role="group" aria-label="Opciones">
          {round.options[step].map((option) => (
            <button
              key={option}
              type="button"
              lang="en"
              className={games.tile}
              aria-disabled={chosen !== null || undefined}
              data-state={chosen === null ? undefined : option === gap.word ? "bien" : option === chosen ? "mal" : "otra"}
              onClick={() => {
                if (chosen !== null) return;
                setChosen(option);
                setWon([...won, option === gap.word]);
              }}
            >
              {option}
            </button>
          ))}
        </div>
        <div role="status">
          {chosen && (
            <div className={`${games.solved} ${styles.feedback}`} data-ok={right || undefined}>
              <p>{right ? "¡Muy bien!" : "Casi"}</p>
              <p>
                {!right && (
                  <>
                    Has elegido «<span lang="en">{chosen}</span>».{" "}
                  </>
                )}
                La palabra es «<span lang="en">{gap.word}</span>»: {gap.es}.
              </p>
            </div>
          )}
        </div>
        {chosen && <div className={games.actions}>{next}</div>}
      </section>
    );
  }

  const answer = solved ? song.order : placed;
  return (
    <section className={games.board} aria-labelledby="reto">
      {progress}
      <h2 id="reto" ref={headingRef} tabIndex={-1}>
        {!solved ? "Ordena los versos" : won[step] ? "¡Muy bien!" : "Este es el orden"}
      </h2>
      {!solved && <p>Toca los versos en el orden de la canción. Para quitar uno, tócalo otra vez.</p>}
      {solved ? (
        <ol className={styles.ordered}>
          {answer.map((line, i) => (
            <li key={i}>
              <span lang="en">{song.lines[line].en}</span>
              <small>{song.lines[line].es}</small>
            </li>
          ))}
        </ol>
      ) : (
        <ul className={games.column} aria-label="Versos">
          {round.verses.map((line) => {
            const number = placed.indexOf(line) + 1;
            return (
              <li key={line}>
                <button
                  type="button"
                  lang="en"
                  className={`${games.card} ${styles.verseCard}`}
                  aria-pressed={number > 0}
                  onClick={() => {
                    startClockOnPractice();
                    setMessage("");
                    setPlaced(number > 0 ? placed.filter((other) => other !== line) : [...placed, line]);
                  }}
                >
                  <span className={games.number}>{number || <span aria-hidden="true">·</span>}</span>
                  <span>{song.lines[line].en}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <p role="status" className={message ? games.almost : "visually-hidden"}>
        {message}
      </p>
      <div className={games.actions}>
        {solved ? (
          next
        ) : (
          <>
            <button
              type="button"
              className="button button-primary"
              disabled={placed.length < song.order.length}
              onClick={() => {
                if (isSongOrder(song, placed)) {
                  setWon([...won, !failed]);
                  setSolved(true);
                  setMessage("");
                } else {
                  setFailed(true);
                  setMessage("Todavía no: quita los versos que quieras cambiar y vuelve a colocarlos.");
                }
              }}
            >
              <Icon name="check" size={18} />
              Comprobar
            </button>
            {failed && (
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setWon([...won, false]);
                  setSolved(true);
                  setMessage("");
                }}
              >
                Ver la solución
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
}
