"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/Icon";
import { ListenButtons } from "@/components/ListenButtons";
import { isRightOrder, newOrderRound, rightFromStart, tilesOf, type OrderRound } from "@/lib/games/arcade";
import { startClockOnPractice } from "@/lib/practice-clock";
import type { SceneLevel } from "@/lib/scenes/content";
import { finishGameAction } from "../actions";
import styles from "../juegos.module.css";
import { GameResult } from "./GameResult";
import { Gems } from "./Gems";

type Phase = "jugando" | "acertada" | "vista";

/** «Ordena la frase»: se tocan las fichas para ponerlas o quitarlas, sin arrastrar. */
export function OrderGame({ slug, level, first }: { slug: string; level: SceneLevel; first: OrderRound }) {
  const [round, setRound] = useState(first);
  const [index, setIndex] = useState(0);
  /** Las fichas colocadas, por su posición en la fila de abajo. */
  const [placed, setPlaced] = useState<number[]>([]);
  const [phase, setPhase] = useState<Phase>("jugando");
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [won, setWon] = useState<boolean[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusHeading = useRef(false);

  // Al cambiar de frase o resolverla, el foco va al título.
  useEffect(() => {
    if (!focusHeading.current) return;
    focusHeading.current = false;
    headingRef.current?.focus();
  }, [index, phase, round]);

  function restart() {
    focusHeading.current = true;
    setRound(newOrderRound(level));
    setIndex(0);
    setWon([]);
    clear();
  }

  function clear() {
    setPlaced([]);
    setPhase("jugando");
    setFailed(false);
    setMessage("");
  }

  if (index >= round.length) {
    return (
      <GameResult
        save={(correct) => finishGameAction(slug, correct)}
        lines={round.map(({ sentence }, i) => ({ en: sentence.en, es: sentence.es, ok: won[i] }))}
        onAgain={restart}
      />
    );
  }

  const { sentence, tiles } = round[index];
  const words = placed.map((tile) => tiles[tile]);
  const end = /[.?!]$/.exec(sentence.en)?.[0] ?? "";
  const playing = phase === "jugando";
  const solved = phase === "acertada" ? words : tilesOf(sentence.en);
  const finalSentence = `${solved.join(" ").replace(/^./, (letter) => letter.toUpperCase())}${end}`;

  function toggle(tile: number) {
    startClockOnPractice();
    setMessage("");
    setPlaced(placed.includes(tile) ? placed.filter((other) => other !== tile) : [...placed, tile]);
  }

  function finish(next: Phase, first: boolean) {
    focusHeading.current = true;
    setPhase(next);
    setMessage("");
    setWon([...won, first]);
  }

  function check() {
    if (isRightOrder(sentence, words)) {
      finish("acertada", !failed);
      return;
    }
    setFailed(true);
    const good = rightFromStart(sentence, words);
    setMessage(
      good === 0
        ? "Todavía no. La frase empieza por otra palabra."
        : good === 1
          ? "Casi. La primera palabra está bien: cambia las demás."
          : `Casi. Las ${good} primeras palabras están bien: cambia las demás.`,
    );
  }

  return (
    <section className={styles.board} aria-labelledby="frase">
      <p className={styles.count}>
        Frase {index + 1} de {round.length}
      </p>
      <Gems won={won.filter(Boolean).length} total={round.length} />
      <h2 id="frase" ref={headingRef} tabIndex={-1}>
        {phase === "acertada" ? "¡Muy bien!" : phase === "vista" ? "Así se dice" : sentence.es}
      </h2>

      {playing ? (
        <>
          <div className={styles.answer} role="group" aria-label="Tu frase">
            {placed.length === 0 && <span className={styles.empty}>Toca las palabras en orden</span>}
            {placed.map((tile) => (
              <button
                key={tile}
                type="button"
                className={styles.tile}
                lang="en"
                aria-label={`Quitar ${tiles[tile]}`}
                onClick={() => {
                  toggle(tile);
                  tileRefs.current[tile]?.focus();
                }}
              >
                {tiles[tile]}
              </button>
            ))}
            {placed.length > 0 && <span aria-hidden="true">{end}</span>}
          </div>
          <p role="status" className="visually-hidden" lang="en">
            {words.join(" ")}
          </p>
          <div className={styles.tiles} role="group" aria-label="Palabras">
            {tiles.map((word, tile) => (
              <button
                key={tile}
                ref={(element) => {
                  tileRefs.current[tile] = element;
                }}
                type="button"
                className={styles.tile}
                lang="en"
                aria-pressed={placed.includes(tile)}
                onClick={() => toggle(tile)}
              >
                {word}
              </button>
            ))}
          </div>
          <p role="status" className={message ? styles.almost : "visually-hidden"}>
            {message}
          </p>
          <div className={styles.actions}>
            <button type="button" className="button button-primary" disabled={placed.length < tiles.length} onClick={check}>
              <Icon name="check" size={18} />
              Comprobar
            </button>
            <button type="button" className="button button-secondary" disabled={placed.length === 0} onClick={() => setPlaced([])}>
              Quitar todas
            </button>
            {failed && (
              <button type="button" className="button button-secondary" onClick={() => finish("vista", false)}>
                Ver la solución
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className={styles.solved} data-ok={phase === "acertada" || undefined}>
            <p lang="en">{finalSentence}</p>
            <p>{sentence.es}</p>
            <ListenButtons text={finalSentence} className={styles.listen} />
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                focusHeading.current = true;
                clear();
                setIndex(index + 1);
              }}
            >
              {index + 1 === round.length ? "Ver el resultado" : "Siguiente frase"}
              <Icon name="arrow" size={18} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
