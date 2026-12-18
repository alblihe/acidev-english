"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../arcade.module.css";
import { PowerMeter, usePowerMeter } from "./PowerMeter";
import type { GameProps } from "./types";

const SHOTS = 8;
const RIM: [number, number] = [258, 80];

const SPOTS = [
  { name: "Close to the hoop", x: 196, points: 2, zone: [0.4, 0.7], speed: 0.6 },
  { name: "Free-throw line", x: 136, points: 2, zone: [0.45, 0.68], speed: 0.75 },
  { name: "Three-point line", x: 66, points: 3, zone: [0.5, 0.64], speed: 0.9 },
] as const;

type Phase = "spot" | "power" | "flying" | "result";
type Outcome = { basket: boolean; text: string; points: number; end: [number, number] };

/** Tiro a canasta: elegir desde dónde y parar la barra de fuerza. */
export function HoopGame({ calm, play, player, host, onEnd }: GameProps) {
  const [shot, setShot] = useState(0);
  const [phase, setPhase] = useState<Phase>("spot");
  const [spot, setSpot] = useState(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [ball, setBall] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const current = SPOTS[spot];
  const zone: [number, number] = calm
    ? [current.zone[0] - 0.08, current.zone[1] + 0.08]
    : [current.zone[0], current.zone[1]];
  const meter = usePowerMeter(phase === "power", current.speed * (calm ? 0.5 : 1));
  const shootRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const firstSpot = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (phase === "power") shootRef.current?.focus();
    if (phase === "result") nextRef.current?.focus();
    if (phase === "spot" && shot > 0) firstSpot.current?.focus();
  }, [phase, shot]);

  function shoot() {
    const power = meter.read();
    const [low, high] = zone;
    const middle = (low + high) / 2;
    const inner = (high - low) * 0.2;
    let result: Outcome;
    if (power >= low && power <= high) {
      const bonus = streak > 0 ? 1 : 0;
      const points = current.points + bonus;
      const swish = Math.abs(power - middle) <= inner;
      result = {
        basket: true,
        text: `${swish ? "Swish!" : "Basket!"} +${points}${bonus ? " (two in a row!)" : ""}`,
        points,
        end: [RIM[0], RIM[1] + 22],
      };
    } else if (Math.abs(power - (power < low ? low : high)) < 0.07) {
      result = { basket: false, text: "Off the rim! So close.", points: 0, end: [RIM[0] + 26, RIM[1] - 18] };
    } else if (power < low) {
      result = { basket: false, text: "Too short!", points: 0, end: [RIM[0] - 34, 162] };
    } else {
      result = { basket: false, text: "Too long!", points: 0, end: [300, 40] };
    }
    play("kick");
    setOutcome(result);
    fly(result);
  }

  /** La pelota hace un arco hasta su destino. Con el movimiento reducido, salta directamente. */
  function fly(result: Outcome) {
    const start: [number, number] = [current.x + 18, 140];
    const finish = () => {
      setBall(result.end);
      play(result.basket ? "coin" : "miss");
      setScore((value) => value + result.points);
      setStreak((value) => (result.basket ? value + 1 : 0));
      setPhase("result");
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setPhase("flying");
    const began = performance.now();
    const peak = 20;
    const step = (now: number) => {
      const t = Math.min(1, (now - began) / 700);
      const x = start[0] + (result.end[0] - start[0]) * t;
      // Parábola: sube hasta «peak» y baja al destino.
      const line = start[1] + (result.end[1] - start[1]) * t;
      const y = line - 4 * (Math.min(start[1], result.end[1]) - peak) * t * (1 - t);
      setBall([x, y]);
      if (t < 1) requestAnimationFrame(step);
      else finish();
    };
    requestAnimationFrame(step);
  }

  function next() {
    if (shot + 1 >= SHOTS) return onEnd(score);
    setShot(shot + 1);
    setOutcome(null);
    setBall(null);
    setPhase("spot");
  }

  const [ballX, ballY] = ball ?? [current.x + 18, 140];

  return (
    <div className={styles.game}>
      <p className={styles.hud}>
        <span>
          Shot {shot + 1} of {SHOTS}
        </span>
        <span>Points: {score}</span>
        {streak > 1 && <span>{streak} in a row!</span>}
      </p>

      <div className={styles.pitch}>
        <svg viewBox="0 0 320 220" role="img" aria-label="A basketball court with a hoop on the right">
          <rect x="0" y="170" width="320" height="50" className={styles.court} />
          {SPOTS.map(({ x, name }) => (
            <line key={name} x1={x + 16} y1="172" x2={x + 16} y2="218" className={styles.courtLine} />
          ))}
          <rect x="282" y="36" width="6" height="134" className={styles.pole} />
          <rect x="272" y="40" width="8" height="56" className={styles.board} />
          <path d={`M${RIM[0] - 14} ${RIM[1]}h28`} className={styles.rim} />
          <path d={`M${RIM[0] - 12} ${RIM[1] + 2}l4 18h16l4-18`} className={styles.hoopNet} />
          <image href={`/avatares/${player ?? host}.svg`} x={current.x} y="132" width="34" height="34" />
          <rect x={current.x + 6} y="166" width="22" height="6" rx="3" className={styles.jersey} />
          <circle cx={ballX} cy={ballY} r="8" className={styles.basketball} />
          <path d={`M${ballX - 8} ${ballY}h16M${ballX} ${ballY - 8}v16`} className={styles.ballLines} />
        </svg>
      </div>

      <div className={styles.controls}>
        {phase === "spot" && (
          <div className={styles.choices} role="group" aria-label="Where do you want to shoot from?">
            {SPOTS.map(({ name, points }, i) => (
              <button
                key={name}
                ref={i === 0 ? firstSpot : undefined}
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setSpot(i);
                  setPhase("power");
                }}
              >
                {name} · {points} points
              </button>
            ))}
          </div>
        )}
        {phase === "power" && (
          <>
            <PowerMeter value={meter.value} zone={zone} calm={calm} />
            <button ref={shootRef} type="button" className="button button-primary" onClick={shoot}>
              Shoot!
            </button>
            <button type="button" className="button button-secondary button-small" onClick={() => setPhase("spot")}>
              Change spot
            </button>
          </>
        )}
        <p className={styles.result} aria-live="polite" data-good={outcome?.basket || undefined}>
          {phase === "result" ? outcome?.text : ""}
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
