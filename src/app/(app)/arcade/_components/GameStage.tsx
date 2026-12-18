"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { AVATARS } from "@/lib/avatars";
import { cheerFor, type ArcadeGame } from "@/lib/arcade/content";
import { finishPlayAction, startPlayAction } from "../actions";
import styles from "../arcade.module.css";
import { BaseballGame } from "./BaseballGame";
import { HoopGame } from "./HoopGame";
import { PenaltyGame } from "./PenaltyGame";
import { RacingGame } from "./RacingGame";
import { RunnerGame } from "./RunnerGame";
import { SkiGame } from "./SkiGame";
import { saveSoundPreference, SFX, soundPreference, type SoundName } from "./sfx";
import { SpaceGame } from "./SpaceGame";
import type { GameProps } from "./types";

const GAMES: Record<string, (props: GameProps) => React.ReactNode> = {
  penalties: PenaltyGame,
  basketball: HoopGame,
  space: SpaceGame,
  baseball: BaseballGame,
  racing: RacingGame,
  runner: RunnerGame,
  ski: SkiGame,
};

type Stage =
  | { kind: "intro" }
  | { kind: "playing"; playId: string }
  | { kind: "end"; score: number; record: boolean; best: number };

/** Presentación, partida y final. Empezar gasta una ficha. */
export function GameStage({
  game,
  tokens: initialTokens,
  best: initialBest,
  player,
}: {
  game: Omit<ArcadeGame, "maxScore">;
  tokens: number;
  best: number;
  player: number | null;
}) {
  const [stage, setStage] = useState<Stage>({ kind: "intro" });
  const [tokens, setTokens] = useState(initialTokens);
  const [calm, setCalm] = useState(false);
  const [sound, setSound] = useState(true);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const host = AVATARS.find(({ id }) => id === game.host)!;
  const Game = GAMES[game.slug];

  useEffect(() => {
    // La preferencia de sonido se guarda en el navegador.
    queueMicrotask(() => setSound(soundPreference()));
  }, []);

  useEffect(() => {
    if (stage.kind !== "playing") headingRef.current?.focus();
  }, [stage.kind]);

  const play = useCallback(
    (name: SoundName) => {
      if (sound) SFX[name]();
    },
    [sound],
  );

  async function start() {
    setError("");
    setStarting(true);
    try {
      const result = await startPlayAction(game.slug);
      if (!result.ok) {
        setError(result.error);
        setTokens(0);
        return;
      }
      setTokens((value) => value - 1);
      setStage({ kind: "playing", playId: result.playId });
    } catch {
      setError("No connection. Try again.");
    } finally {
      setStarting(false);
    }
  }

  const end = useCallback(
    async (score: number) => {
      if (stage.kind !== "playing") return;
      // Primero se guarda, para que el título ya diga si es un récord.
      try {
        const saved = await finishPlayAction(stage.playId, game.slug, score);
        setStage({
          kind: "end",
          score,
          record: saved?.record ?? false,
          best: saved?.best ?? Math.max(initialBest, score),
        });
      } catch {
        setStage({ kind: "end", score, record: false, best: Math.max(initialBest, score) });
      }
    },
    [stage, game.slug, initialBest],
  );

  if (stage.kind === "playing") {
    return (
      <section className={styles.stage} aria-label={game.title} lang="en">
        <Game calm={calm} play={play} host={game.host} player={player} onEnd={end} />
      </section>
    );
  }

  if (stage.kind === "end") {
    const cheer = cheerFor(stage.score + game.slug.length);
    const cheerer = AVATARS.find(({ id }) => id === cheer.avatar)!;
    return (
      <section className={styles.stage} aria-labelledby="final" lang="en">
        <h2 id="final" ref={headingRef} tabIndex={-1} className={styles.title}>
          {stage.record ? "New record!" : "Well played!"}
        </h2>
        <p className={styles.bigScore}>
          <span>Your score</span>
          <strong>{stage.score}</strong>
          <span>Best: {stage.best}</span>
        </p>
        <div className={styles.cheer}>
          <Avatar id={cheer.avatar} size={72} />
          <div>
            <p lang="en">
              <strong>{cheerer.name}:</strong> {cheer.en}
            </p>
            <details lang="es">
              <summary>Ver la traducción</summary>
              <p>{cheer.es}</p>
            </details>
          </div>
        </div>
        <p className={styles.tokens}>
          {tokens > 0
            ? `You have ${tokens} ${tokens === 1 ? "token" : "tokens"} left.`
            : "No tokens left. Finish an activity to play again!"}
        </p>
        <div className={styles.actions}>
          {/* Sin «Play again»: cada partida empieza desde el Arcade, para que sea un premio y no una racha. */}
          <Link href="/arcade" className="button button-primary">
            <Icon name="arcade" size={18} />
            Back to the arcade
          </Link>
          <Link href="/mapa" className="button button-secondary">
            <Icon name="map" size={18} />
            Choose an activity
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.stage} aria-labelledby="como" lang="en">
      <div className={styles.host}>
        <Avatar id={game.host} size={72} />
        <p lang="en">
          Hi! I&apos;m <strong>{host.name}</strong>, your {game.hostRole}. Ready to play?
        </p>
      </div>
      <h2 id="como" ref={headingRef} tabIndex={-1} className={styles.title}>
        How to play
      </h2>
      <ul lang="en" className={styles.how}>
        {game.how.map(([en]) => (
          <li key={en}>{en}</li>
        ))}
      </ul>
      <details className={styles.help} lang="es">
        <summary>Ayuda en español</summary>
        <ul>
          {game.how.map(([en, es]) => (
            <li key={en}>{es}</li>
          ))}
        </ul>
      </details>
      <h3 className={styles.wordsTitle}>Game words</h3>
      <ul className={styles.words}>
        {game.words.map(([en, es]) => (
          <li key={en}>
            <strong>{en}</strong> <span lang="es">{es}</span>
          </li>
        ))}
      </ul>
      <div className={styles.options}>
        <label className={styles.toggle}>
          <input type="checkbox" checked={calm} onChange={(event) => setCalm(event.target.checked)} />
          <span>
            Calm mode <small lang="es">(más despacio y con más margen)</small>
          </span>
        </label>
        <label className={styles.toggle}>
          <input
            type="checkbox"
            checked={sound}
            onChange={(event) => {
              setSound(event.target.checked);
              saveSoundPreference(event.target.checked);
            }}
          />
          Sound
        </label>
      </div>
      <p role="alert" className="field-error">
        {error}
      </p>
      <div className={styles.actions}>
        {tokens > 0 ? (
          <button type="button" className="button button-primary" disabled={starting} onClick={start}>
            <Icon name="play" size={18} />
            {starting ? "Starting…" : "Start · uses 1 token"}
          </button>
        ) : (
          <Link href="/mapa" className="button button-primary">
            <Icon name="map" size={18} />
            Finish an activity to get a token
          </Link>
        )}
      </div>
      <p className={styles.tokens}>
        {tokens} of 3 tokens. <span lang="es">Si sales a mitad de partida, la ficha se gasta igual.</span>
      </p>
    </section>
  );
}
