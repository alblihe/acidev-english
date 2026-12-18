"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../arcade.module.css";
import { PowerMeter } from "./PowerMeter";
import type { GameProps } from "./types";

const PITCHES = 10;
/** Dónde está la bola, de 0 (la lanzadora) a 1 (detrás del bate). El mejor momento para batear. */
const SWEET = 0.8;
const MOUND: [number, number] = [62, 142];
const PLATE: [number, number] = [262, 150];

const PITCH_TYPES = [
  { name: "fastball", seconds: 1.15 },
  { name: "curveball", seconds: 1.45 },
  { name: "changeup", seconds: 1.75 },
] as const;
/** Qué bola toca en cada lanzamiento: siempre el mismo orden, mezclado. */
const ORDER = [0, 1, 0, 2, 1, 0, 2, 1, 0, 2];

const SWINGS = {
  contact: { name: "Contact swing", width: 0.1 },
  power: { name: "Power swing", width: 0.06 },
} as const;
type Swing = keyof typeof SWINGS;

type Phase = "choose" | "pitch" | "flying" | "result";
type Outcome = { hit: boolean; text: string; points: number; end: [number, number] };

/** Qué pasa según lo cerca del mejor momento que se batea (0, justo; 1, el borde de la zona verde). */
function judge(swing: Swing, distance: number): Omit<Outcome, "end"> & { where: number } {
  if (swing === "power") {
    if (distance <= 0.35) return { hit: true, text: "HOME RUN! +100", points: 100, where: 0 };
    if (distance <= 0.7) return { hit: true, text: "Triple! +60", points: 60, where: 1 };
    if (distance <= 1) return { hit: true, text: "Double! +40", points: 40, where: 2 };
  } else {
    if (distance <= 0.5) return { hit: true, text: "Line drive! Double! +40", points: 40, where: 2 };
    if (distance <= 1) return { hit: true, text: "Single! +20", points: 20, where: 3 };
  }
  if (distance <= 1.6) return { hit: false, text: "Foul ball! So close.", points: 0, where: 4 };
  return { hit: false, text: "Strike! You missed it.", points: 0, where: 5 };
}

/** Adónde va la bola: fuera del campo, al fondo, al centro, cerca, fuera de las líneas o al receptor. */
const LANDINGS: [number, number][] = [
  [14, 8],
  [40, 70],
  [96, 92],
  [160, 118],
  [306, 30],
  [296, 156],
];

/** Bateo: elegir cómo batear y pulsar en el momento justo. Por turnos, diez lanzamientos. */
export function BaseballGame({ calm, play, player, host, onEnd }: GameProps) {
  const [pitch, setPitch] = useState(0);
  const [phase, setPhase] = useState<Phase>("choose");
  const [swing, setSwing] = useState<Swing>("contact");
  const [t, setT] = useState(0);
  const tRef = useRef(0);
  const [ball, setBall] = useState<[number, number] | null>(null);
  const [swung, setSwung] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState<boolean[]>([]);
  const swingRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const firstChoice = useRef<HTMLButtonElement>(null);
  const width = SWINGS[swing].width * (calm ? 1.6 : 1);
  const zone: [number, number] = [SWEET - width, SWEET + width];
  const type = PITCH_TYPES[ORDER[pitch]];

  useEffect(() => {
    if (phase === "pitch") swingRef.current?.focus();
    if (phase === "result") nextRef.current?.focus();
    if (phase === "choose" && pitch > 0) firstChoice.current?.focus();
  }, [phase, pitch]);

  function choose(value: Swing) {
    setSwing(value);
    tRef.current = 0;
    setT(0);
    setSwung(false);
    setBall(null);
    setPhase("pitch");
  }

  function hit() {
    const distance = Math.abs(tRef.current - SWEET) / width;
    const { where, ...result } = judge(swing, distance);
    setSwung(true);
    play(result.hit ? "kick" : "miss");
    fly({ ...result, end: LANDINGS[where] });
  }

  /** La bola sale del bate en arco. Con el movimiento reducido, salta directamente. */
  function fly(result: Outcome) {
    setPhase("flying");
    if (!result.hit || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return land(result);
    const began = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - began) / 800);
      const x = PLATE[0] + (result.end[0] - PLATE[0]) * k;
      const y = PLATE[1] + (result.end[1] - PLATE[1]) * k - 120 * k * (1 - k);
      setBall([x, y]);
      if (k < 1) requestAnimationFrame(step);
      else land(result);
    };
    requestAnimationFrame(step);
  }

  function land(result: Outcome) {
    setBall(result.end);
    if (result.hit) play(result.points === 100 ? "win" : "coin");
    setOutcome(result);
    setScore((value) => value + result.points);
    setHistory((value) => [...value, result.hit]);
    setPhase("result");
  }

  // La bola va de la lanzadora al bate. Si pasa sin batear, es strike.
  useEffect(() => {
    if (phase !== "pitch") return;
    const seconds = type.seconds * (calm ? 1.8 : 1);
    const started = performance.now() + 700;
    let frame = 0;
    const step = (now: number) => {
      const value = Math.max(0, (now - started) / 1000 / seconds);
      tRef.current = value;
      setT(value);
      if (value >= 1.05) {
        play("miss");
        return land({ hit: false, text: "Strike! You didn't swing.", points: 0, end: LANDINGS[5] });
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
    // land solo cambia de una bola a otra.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, pitch, calm]);

  function next() {
    if (pitch + 1 >= PITCHES) return onEnd(score);
    setPitch(pitch + 1);
    setOutcome(null);
    setBall(null);
    setPhase("choose");
  }

  const travelling = phase === "pitch" ? Math.min(t, 1.05) : 0;
  const [ballX, ballY] = ball ?? [
    MOUND[0] + (PLATE[0] + 20 - MOUND[0]) * travelling,
    MOUND[1] + (PLATE[1] - MOUND[1]) * travelling - 18 * Math.sin(Math.PI * Math.min(travelling, 1)),
  ];

  return (
    <div className={styles.game}>
      <p className={styles.hud}>
        <span>
          Pitch {pitch + 1} of {PITCHES}
        </span>
        <span>Points: {score}</span>
        <span>
          <span className="visually-hidden">
            Hits: {history.filter(Boolean).length} of {history.length}
          </span>
          {history.map((ok, i) => (
            <span key={i} className={styles.dot} data-state={ok ? "ok" : "ko"} aria-hidden="true" />
          ))}
        </span>
      </p>

      <div className={styles.pitch}>
        <svg
          viewBox="0 0 320 220"
          role="img"
          aria-label="A baseball field. The pitcher is on the left and you are at bat on the right"
        >
          <rect x="0" y="0" width="320" height="40" className={styles.stands} />
          <rect x="0" y="40" width="320" height="6" className={styles.fence} />
          <rect x="0" y="46" width="320" height="174" className={styles.grass} />
          <ellipse cx={MOUND[0] + 16} cy="176" rx="34" ry="8" className={styles.dirt} />
          <ellipse cx={PLATE[0] + 14} cy="182" rx="40" ry="9" className={styles.dirt} />
          <path d={`M${PLATE[0] + 6} 178h16l-8 6z`} className={styles.plate} />
          <image href={`/avatares/${host}.svg`} x={MOUND[0] - 2} y="134" width="34" height="34" />
          <image href={`/avatares/${player ?? host}.svg`} x={PLATE[0] + 8} y="136" width="34" height="34" />
          <line
            x1={PLATE[0] + 14}
            y1="160"
            x2={PLATE[0] + 14}
            y2="128"
            className={`${styles.bat} ${styles.mover}`}
            style={{
              transform: swung ? "rotate(-80deg)" : "rotate(-20deg)",
              transformOrigin: `${PLATE[0] + 14}px 160px`,
            }}
          />
          <circle cx={ballX} cy={ballY} r="5" className={styles.ball} />
        </svg>
      </div>

      <div className={styles.controls}>
        {phase === "choose" && (
          <div className={styles.choices} role="group" aria-label="How do you want to swing?">
            {(Object.keys(SWINGS) as Swing[]).map((key, i) => (
              <button
                key={key}
                ref={i === 0 ? firstChoice : undefined}
                type="button"
                className="button button-secondary"
                onClick={() => choose(key)}
              >
                {SWINGS[key].name}
              </button>
            ))}
          </div>
        )}
        {phase === "pitch" && (
          <>
            <p className={styles.prompt}>Here comes a {type.name}!</p>
            <PowerMeter value={Math.min(t, 1)} zone={zone} calm={calm} label="Timing" />
            <button ref={swingRef} type="button" className="button button-primary" onClick={hit}>
              Swing!
            </button>
          </>
        )}
        <p className={styles.result} aria-live="polite" data-good={outcome?.hit || undefined}>
          {phase === "result" ? outcome?.text : ""}
        </p>
        {phase === "result" && (
          <button ref={nextRef} type="button" className="button button-primary" onClick={next}>
            {pitch + 1 >= PITCHES ? "See your score" : "Next pitch"}
          </button>
        )}
      </div>
    </div>
  );
}
