"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../arcade.module.css";
import type { GameProps } from "./types";

const W = 320;
const H = 400;
const LANES = [80, 160, 240];
const CAR_W = 28;
const CAR_H = 46;
const CAR_Y = 318;
const GAME_SECONDS = 60;
const CHECKPOINT = 20;
const RIVAL_COLORS = ["#4fd9ff", "#ff9a3d", "#c79bff", "#ff6b7a"];

type Rival = { lane: number; y: number; color: string; passed: boolean };
type Coin = { lane: number; y: number };

function drawCar(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = "#111827";
  ctx.fillRect(x - 3, y + 6, 4, 10);
  ctx.fillRect(x + CAR_W - 1, y + 6, 4, 10);
  ctx.fillRect(x - 3, y + CAR_H - 16, 4, 10);
  ctx.fillRect(x + CAR_W - 1, y + CAR_H - 16, 4, 10);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, CAR_W, CAR_H, 6);
  ctx.fill();
  ctx.fillStyle = "#0b1226";
  ctx.fillRect(x + 5, y + 8, CAR_W - 10, 8);
  ctx.fillRect(x + 5, y + CAR_H - 12, CAR_W - 10, 6);
}

/** Carrera: cambiar de carril, adelantar, coger monedas y no chocar. 60 segundos y tres vidas. */
export function RacingGame({ calm, play, player, host, onEnd }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const laneRef = useRef(1);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [announce, setAnnounce] = useState("Ready, steady, go!");
  const onEndRef = useRef(onEnd);
  const playRef = useRef(play);

  useEffect(() => {
    onEndRef.current = onEnd;
    playRef.current = play;
  }, [onEnd, play]);

  function togglePause(value = !pausedRef.current) {
    pausedRef.current = value;
    setPaused(value);
    setAnnounce(value ? "Paused." : "Go!");
  }

  function steer(direction: -1 | 1) {
    if (pausedRef.current) return;
    laneRef.current = Math.max(0, Math.min(2, laneRef.current + direction));
    setAnnounce(["Left lane.", "Middle lane.", "Right lane."][laneRef.current]);
  }

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pace = calm ? 0.6 : 1;
    const driver = new Image();
    driver.src = `/avatares/${player ?? host}.svg`;

    let x = LANES[1] - CAR_W / 2;
    let speed = 170;
    let road = 0;
    let rivals: Rival[] = [];
    let coins: Coin[] = [];
    let spawn = 0.8;
    let coinSpawn = 1.6;
    let score = 0;
    let lives = 3;
    let time = GAME_SECONDS;
    let nextCheckpoint = GAME_SECONDS - CHECKPOINT;
    let safe = 0;
    let animation = 0;
    let banner = { text: "Go!", until: 1.2 };
    let ended = false;
    let last = performance.now();

    function say(text: string, seconds = 1) {
      banner = { text, until: seconds };
    }

    function finish(text: string) {
      if (ended) return;
      ended = true;
      playRef.current(lives > 0 ? "win" : "lose");
      setAnnounce(`${text} Your score: ${score}.`);
      draw(text);
      setTimeout(() => onEndRef.current(score), 1200);
    }

    function update(dt: number) {
      time -= dt;
      safe -= dt;
      banner.until -= dt;
      speed = Math.min(330, speed + 3 * dt);
      const v = speed * pace;
      road = (road + v * dt) % 40;

      // El coche va hacia su carril. Con el movimiento reducido, salta.
      const target = LANES[laneRef.current] - CAR_W / 2;
      x = reduced ? target : x + (target - x) * Math.min(1, dt * 12);

      // Coches más lentos que vienen por delante. Nunca se tapan los tres carriles.
      spawn -= dt;
      if (spawn <= 0) {
        const busy = new Set(rivals.filter((r) => r.y < 60).map((r) => r.lane));
        const free = [0, 1, 2].filter((lane) => !busy.has(lane));
        if (free.length > 1) {
          const lane = free[Math.floor(Math.random() * free.length)];
          rivals.push({ lane, y: -CAR_H, color: RIVAL_COLORS[Math.floor(Math.random() * 4)], passed: false });
        }
        spawn = (0.7 + Math.random() * 0.7) * (calm ? 1.4 : 1) * (240 / Math.max(speed, 240));
      }
      coinSpawn -= dt;
      if (coinSpawn <= 0) {
        coins.push({ lane: Math.floor(Math.random() * 3), y: -20 });
        coinSpawn = 1 + Math.random() * 1.2;
      }
      rivals = rivals.map((r) => ({ ...r, y: r.y + v * 0.55 * dt })).filter((r) => r.y < H + 10);
      coins = coins.map((c) => ({ ...c, y: c.y + v * dt })).filter((c) => c.y < H + 10);

      const overlaps = (rx: number, ry: number, rw: number, rh: number) =>
        rx < x + CAR_W - 3 && rx + rw > x + 3 && ry < CAR_Y + CAR_H - 3 && ry + rh > CAR_Y + 3;
      for (const rival of rivals) {
        const rx = LANES[rival.lane] - CAR_W / 2;
        if (safe <= 0 && overlaps(rx, rival.y, CAR_W, CAR_H)) {
          lives -= 1;
          safe = 1.6;
          speed = Math.max(150, speed * 0.7);
          rival.passed = true;
          playRef.current("hit");
          say("Crash! Careful!", 1.2);
          setAnnounce(lives > 0 ? `Crash! ${lives} ${lives === 1 ? "life" : "lives"} left.` : "Game over!");
        } else if (!rival.passed && rival.y > CAR_Y + CAR_H) {
          rival.passed = true;
          score += 10;
          say("Overtake! +10", 0.7);
        }
      }
      for (const coin of coins) {
        if (overlaps(LANES[coin.lane] - 8, coin.y - 8, 16, 16)) {
          coin.y = H + 20;
          score += 25;
          playRef.current("coin");
          say("Coin! +25", 0.7);
        }
      }
      if (time <= nextCheckpoint && time > 0) {
        nextCheckpoint -= CHECKPOINT;
        score += 50;
        playRef.current("win");
        say("Checkpoint! +50", 1.2);
        setAnnounce(`Checkpoint! ${Math.ceil(time)} seconds left.`);
      }
      if (lives <= 0) return finish("Game over!");
      if (time <= 0) return finish("Finish line!");
    }

    function draw(overlay?: string) {
      ctx.fillStyle = "#2f7d32";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#3a3f4b";
      ctx.fillRect(40, 0, 240, H);
      ctx.fillStyle = "#f5f7ff";
      ctx.fillRect(36, 0, 4, H);
      ctx.fillRect(280, 0, 4, H);
      ctx.fillStyle = "#c9ced8";
      for (const lineX of [120, 200]) for (let y = -40 + road; y < H; y += 40) ctx.fillRect(lineX - 2, y, 4, 22);

      for (const coin of coins) {
        ctx.fillStyle = "#ffd84a";
        ctx.beginPath();
        ctx.arc(LANES[coin.lane], coin.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#b8860b";
        ctx.fillRect(LANES[coin.lane] - 1, coin.y - 5, 2, 10);
      }
      for (const rival of rivals) drawCar(ctx, LANES[rival.lane] - CAR_W / 2, rival.y, rival.color);
      ctx.globalAlpha = safe > 0 ? 0.5 : 1;
      drawCar(ctx, x, CAR_Y, "#c6f135");
      if (driver.complete && driver.naturalWidth) ctx.drawImage(driver, x + 3, CAR_Y + 14, 22, 22);
      ctx.globalAlpha = 1;

      ctx.fillStyle = "rgb(11 18 38 / 70%)";
      ctx.fillRect(0, 0, W, 30);
      ctx.fillStyle = "#f5f7ff";
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.fillText(`Score ${score}`, 8, 8);
      ctx.textAlign = "center";
      ctx.fillText(`${Math.max(0, Math.ceil(time))}s`, W / 2, 8);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ff6b7a";
      ctx.fillText("♥".repeat(Math.max(lives, 0)), W - 8, 8);
      const text = overlay ?? (pausedRef.current ? "Paused" : banner.until > 0 ? banner.text : "");
      if (text) {
        ctx.textAlign = "center";
        ctx.font = "bold 24px system-ui, sans-serif";
        ctx.fillStyle = "rgb(11 18 38 / 75%)";
        ctx.fillRect(30, H / 2 - 24, W - 60, 40);
        ctx.fillStyle = "#ffd84a";
        ctx.fillText(text, W / 2, H / 2 - 16);
      }
    }

    const loop = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      if (!pausedRef.current && !ended) update(dt);
      if (!ended) {
        draw();
        animation = requestAnimationFrame(loop);
      }
    };
    animation = requestAnimationFrame(loop);

    const down = (event: KeyboardEvent) => {
      if (event.key === "p" || event.key === "P" || event.key === "Escape") return togglePause();
      if (event.repeat) return;
      if (["ArrowLeft", "a", "A"].includes(event.key)) steer(-1);
      else if (["ArrowRight", "d", "D"].includes(event.key)) steer(1);
      else return;
      event.preventDefault();
    };
    const hidden = () => {
      if (document.hidden) togglePause(true);
    };
    window.addEventListener("keydown", down);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      cancelAnimationFrame(animation);
      window.removeEventListener("keydown", down);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [calm, host, player]);

  return (
    <div className={styles.game}>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className={styles.canvas}
        role="img"
        aria-label="Rally Rush. Change lanes with the left and right arrows, pause with P."
      />
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
      <div className={styles.pad} data-two="">
        <button type="button" className={styles.padButton} aria-label="Left lane" onClick={() => steer(-1)}>
          ◀
        </button>
        <button type="button" className={styles.padButton} aria-label="Right lane" onClick={() => steer(1)}>
          ▶
        </button>
      </div>
      <div className={styles.options}>
        <button type="button" className="button button-secondary button-small" onClick={() => togglePause()}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      <p className={styles.keys}>Keys: ← → to change lanes · P to pause</p>
    </div>
  );
}
