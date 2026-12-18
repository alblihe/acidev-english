"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../arcade.module.css";
import { PowerMeter, usePowerMeter } from "./PowerMeter";
import type { GameProps } from "./types";

const SHOTS = 5;
const ROWS = ["Top", "Bottom"] as const;
const COLS = ["left", "middle", "right"] as const;
const SPOT_X = [85, 160, 235];
const SPOT_Y = [62, 118];

type Phase = "aim" | "power" | "result";
type Outcome = { goal: boolean; text: string; points: number; keeper: number; ball: [number, number] };

/** Tanda de penaltis: elegir dónde y con qué fuerza. Por turnos, sin prisa. */
export function PenaltyGame({ calm, play, host, onEnd }: GameProps) {
  const [shot, setShot] = useState(0);
  const [phase, setPhase] = useState<Phase>("aim");
  const [target, setTarget] = useState<[number, number] | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState<boolean[]>([]);
  const zone: [number, number] = calm ? [0.28, 0.78] : [0.38, 0.68];
  const meter = usePowerMeter(phase === "power", calm ? 0.35 : 0.7);
  const shootRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const firstSpot = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (phase === "power") shootRef.current?.focus();
    if (phase === "result") nextRef.current?.focus();
    if (phase === "aim" && shot > 0) firstSpot.current?.focus();
  }, [phase, shot]);

  function shoot() {
    if (!target) return;
    const [row, col] = target;
    const power = meter.read();
    const kind = power < zone[0] ? "soft" : power > zone[1] ? "strong" : "good";
    // El portero se tira a un lado o se queda en el centro.
    const dive = Math.random();
    const keeper = dive < 0.37 ? 0 : dive < 0.63 ? 1 : 2;
    const same = keeper === col;
    const corner = row === 0 && col !== 1;
    let result: Omit<Outcome, "keeper">;
    if (kind === "strong" && row === 0) {
      result = { goal: false, text: "Over the bar!", points: 0, ball: [SPOT_X[col], 12] };
    } else if (kind === "soft" && (same || Math.random() < 0.5)) {
      result = { goal: false, text: "Too soft. Saved!", points: 0, ball: [SPOT_X[keeper], 110] };
    } else if (same && !(corner && kind === "good" && Math.random() < 0.5)) {
      result = { goal: false, text: "Saved! Great save by the goalkeeper.", points: 0, ball: [SPOT_X[keeper], 110] };
    } else {
      const points = corner ? 150 : 100;
      result = {
        goal: true,
        text: corner ? "GOAL! Top corner! +150" : "GOAL! +100",
        points,
        ball: [SPOT_X[col], SPOT_Y[row]],
      };
    }
    play(result.goal ? "coin" : "miss");
    play("kick");
    setOutcome({ ...result, keeper });
    setScore((current) => current + result.points);
    setHistory((current) => [...current, result.goal]);
    setPhase("result");
  }

  function next() {
    if (shot + 1 >= SHOTS) return onEnd(score);
    setShot(shot + 1);
    setTarget(null);
    setOutcome(null);
    setPhase("aim");
  }

  const [ballX, ballY] = outcome?.ball ?? [160, 200];
  const keeperX = outcome ? (outcome.keeper - 1) * 75 : 0;

  return (
    <div className={styles.game}>
      <p className={styles.hud}>
        <span>
          Shot {shot + 1} of {SHOTS}
        </span>
        <span>Score: {score}</span>
        <span>
          <span className="visually-hidden">Goals: {history.filter(Boolean).length}</span>
          {Array.from({ length: SHOTS }, (_, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={styles.dot}
              data-state={history[i] === undefined ? undefined : history[i] ? "ok" : "ko"}
            />
          ))}
        </span>
      </p>

      <div className={styles.pitch}>
        <svg viewBox="0 0 320 220" role="img" aria-label="A football goal with a goalkeeper">
          <rect x="0" y="150" width="320" height="70" className={styles.grass} />
          <g className={styles.net}>
            {Array.from({ length: 13 }, (_, i) => (
              <line key={`v${i}`} x1={40 + i * 20} y1="30" x2={40 + i * 20} y2="150" />
            ))}
            {Array.from({ length: 6 }, (_, i) => (
              <line key={`h${i}`} x1="40" y1={30 + i * 20} x2="280" y2={30 + i * 20} />
            ))}
          </g>
          <path d="M40 150V30h240v120" className={styles.posts} />
          {target && phase !== "result" && (
            <circle cx={SPOT_X[target[1]]} cy={SPOT_Y[target[0]]} r="14" className={styles.aim} />
          )}
          <g className={styles.mover} style={{ transform: `translateX(${keeperX}px)` }}>
            <rect x="140" y="98" width="40" height="40" rx="6" className={styles.jersey} />
            <rect x="122" y="100" width="18" height="8" rx="4" className={styles.jersey} />
            <rect x="180" y="100" width="18" height="8" rx="4" className={styles.jersey} />
            <rect x="146" y="136" width="10" height="14" className={styles.legs} />
            <rect x="164" y="136" width="10" height="14" className={styles.legs} />
            <image href={`/avatares/${host}.svg`} x="142" y="62" width="36" height="36" />
          </g>
          <g className={styles.mover} style={{ transform: `translate(${ballX - 160}px, ${ballY - 200}px)` }}>
            <circle cx="160" cy="200" r="9" className={styles.ball} />
            <path d="M155 196l5-3 5 3-2 6h-6z" className={styles.ballPatch} />
          </g>
        </svg>
        {phase === "aim" && (
          <div className={styles.spots} role="group" aria-label="Where do you want to shoot?">
            {ROWS.map((row, r) =>
              COLS.map((col, c) => (
                <button
                  key={`${row}-${col}`}
                  ref={r === 0 && c === 0 ? firstSpot : undefined}
                  type="button"
                  className={styles.spot}
                  aria-label={`${row} ${col}${r === 0 && c !== 1 ? ", top corner: 150 points" : ""}`}
                  onClick={() => {
                    setTarget([r, c]);
                    setPhase("power");
                  }}
                >
                  <span aria-hidden="true">◎</span>
                </button>
              )),
            )}
          </div>
        )}
      </div>

      <div className={styles.controls}>
        {phase === "aim" && <p className={styles.prompt}>Pick a spot in the goal.</p>}
        {phase === "power" && (
          <>
            <PowerMeter value={meter.value} zone={zone} calm={calm} />
            <button ref={shootRef} type="button" className="button button-primary" onClick={shoot}>
              Shoot!
            </button>
            <button type="button" className="button button-secondary button-small" onClick={() => setPhase("aim")}>
              Change spot
            </button>
          </>
        )}
        <p className={styles.result} aria-live="polite" data-good={outcome?.goal || undefined}>
          {outcome?.text}
        </p>
        {phase === "result" && (
          <button ref={nextRef} type="button" className="button button-primary" onClick={next}>
            {shot + 1 >= SHOTS ? "See your score" : "Next shot"}
          </button>
        )}
      </div>
    </div>
  );
}
