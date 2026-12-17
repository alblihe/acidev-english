"use client";

import { useState } from "react";

import { Icon } from "@/components/Icon";
import { newPairRound, type PairRound } from "@/lib/games/arcade";
import { startClockOnPractice } from "@/lib/practice-clock";
import type { SceneLevel } from "@/lib/scenes/content";
import { finishGameAction } from "../actions";
import styles from "../juegos.module.css";
import { GameResult } from "./GameResult";
import { Gems } from "./Gems";

type Side = "en" | "es";
type Choice = { side: Side; pair: number };

/** «Parejas»: se toca una expresión y su significado, en el orden que se quiera. */
export function PairGame({ slug, level, first }: { slug: string; level: SceneLevel; first: PairRound }) {
  const [round, setRound] = useState(first);
  const [choice, setChoice] = useState<Choice | null>(null);
  /** Las parejas ya hechas, en el orden en que se han encontrado. */
  const [done, setDone] = useState<number[]>([]);
  const [missed, setMissed] = useState<number[]>([]);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [finished, setFinished] = useState(false);

  const { pairs, right } = round;

  function restart() {
    setRound(newPairRound(level));
    setChoice(null);
    setDone([]);
    setMissed([]);
    setMessage(null);
    setFinished(false);
  }

  if (finished) {
    return (
      <GameResult
        lines={pairs.map((pair, i) => ({ ...pair, ok: !missed.includes(i) }))}
        save={(correct) => finishGameAction(slug, correct)}
        onAgain={restart}
      />
    );
  }

  function touch(side: Side, pair: number) {
    if (done.includes(pair)) return;
    startClockOnPractice();
    if (!choice || choice.side === side) {
      setMessage(null);
      setChoice(choice?.side === side && choice.pair === pair ? null : { side, pair });
      return;
    }
    const english = side === "en" ? pair : choice.pair;
    const spanish = side === "es" ? pair : choice.pair;
    setChoice(null);
    if (english === spanish) {
      setDone([...done, pair]);
      setMessage({ text: `¡Sí! «${pairs[pair].en}» es «${pairs[pair].es}».`, ok: true });
    } else {
      setMissed([...new Set([...missed, english])]);
      setMessage({ text: `No: «${pairs[english].en}» no es «${pairs[spanish].es}». Prueba otra vez.`, ok: false });
    }
  }

  const all = done.length === pairs.length;
  const column = (side: Side, order: number[], title: string) => (
    <div>
      <h3>{title}</h3>
      <ul className={styles.column}>
        {order.map((pair) => {
          const number = done.indexOf(pair) + 1;
          return (
            <li key={pair}>
              <button
                type="button"
                className={styles.card}
                lang={side === "en" ? "en" : undefined}
                aria-pressed={choice?.side === side && choice.pair === pair}
                aria-disabled={number > 0 || undefined}
                data-done={number > 0 || undefined}
                onClick={() => touch(side, pair)}
              >
                {number > 0 && (
                  <span className={styles.number}>
                    {number}
                    <span className="visually-hidden" lang="es">
                      {" "}
                      pareja hecha:
                    </span>
                  </span>
                )}
                <span>{pairs[pair][side]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <section className={styles.board} aria-label="Parejas">
      <p className={styles.count}>
        {done.length} de {pairs.length} parejas
      </p>
      <Gems won={done.filter((pair) => !missed.includes(pair)).length} total={pairs.length} />
      <p>Toca una expresión en inglés y después su significado, o al revés.</p>
      <div className={styles.columns}>
        {column("en", pairs.map((_, index) => index), "Inglés")}
        {column("es", right, "Español")}
      </div>
      <p role="status" className={styles.pairMessage} data-ok={message?.ok}>
        {message?.text}
      </p>
      {all && (
        <div className={styles.actions}>
          <button type="button" className="button button-primary" autoFocus onClick={() => setFinished(true)}>
            Ver el resultado
            <Icon name="arrow" size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
