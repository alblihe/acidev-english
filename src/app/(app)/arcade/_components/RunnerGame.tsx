"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../arcade.module.css";
import type { GameProps } from "./types";

const W = 320;
const H = 240;
const GROUND = 200;
const RUNNER_X = 46;
const SIZE = 32;
const DUCKED = 18;
const GAME_SECONDS = 60;
const CHECKPOINT = 15;

type Kind = "cone" | "box" | "kite";
type Obstacle = { kind: Kind; x: number; cleared: boolean };
type Coin = { x: number; y: number };

const SHAPES: Record<Kind, { w: number; top: number; bottom: number }> = {
  // «top» y «bottom»: altura sobre el suelo.
  cone: { w: 16, top: 22, bottom: 0 },
  box: { w: 24, top: 26, bottom: 0 },
  kite: { w: 26, top: 46, bottom: 22 },
};

/** Parque: saltar conos y cajas, agacharse bajo las cometas y coger monedas. 60 segundos y tres vidas. */
export function RunnerGame({ calm, play, player, host, onEnd }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef({ jump: false, duck: false });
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

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pace = calm ? 0.65 : 1;
    const runner = new Image();
    runner.src = `/avatares/${player ?? host}.svg`;
    const buddy = new Image();
    buddy.src = `/avatares/${host}.svg`;

    let height = 0;
    let velocity = 0;
    let speed = 170;
    let ground = 0;
    let obstacles: Obstacle[] = [];
    let coins: Coin[] = [];
    let gap = 200;
    let score = 0;
    let lives = 3;
    let streak = 0;
    let time = GAME_SECONDS;
    let nextCheckpoint = GAME_SECONDS - CHECKPOINT;
    let safe = 0;
    let frame = 0;
    let animation = 0;
    let banner = { text: "Go!", until: 1.2 };
    let ended = false;
    let last = performance.now();

    function say(text: string, seconds = 0.8) {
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
      frame += dt;
      banner.until -= dt;
      speed = Math.min(320, speed + 2.5 * dt);
      const v = speed * pace;
      ground = (ground + v * dt) % 24;

      // Salto: más flotante en modo tranquilo.
      const gravity = calm ? 1000 : 1350;
      if (keys.current.jump && height === 0) {
        velocity = calm ? 470 : 520;
        playRef.current("shoot");
      }
      velocity -= gravity * dt;
      height = Math.max(0, height + velocity * dt);
      if (height === 0) velocity = 0;
      const ducking = keys.current.duck && height === 0;
      const tall = ducking ? DUCKED : SIZE;

      // Un obstáculo o una moneda cada cierta distancia, con más hueco en modo tranquilo.
      gap -= v * dt;
      if (gap <= 0) {
        const roll = Math.random();
        const kind: Kind = roll < 0.4 ? "cone" : roll < 0.7 ? "box" : "kite";
        obstacles.push({ kind, x: W + 10, cleared: false });
        if (Math.random() < 0.5) coins.push({ x: W + 90, y: Math.random() < 0.5 ? 70 : 16 });
        gap = (190 + Math.random() * 150) * (calm ? 1.35 : 1) * (speed / 200);
      }
      obstacles = obstacles.map((o) => ({ ...o, x: o.x - v * dt })).filter((o) => o.x > -40);
      coins = coins.map((c) => ({ ...c, x: c.x - v * dt })).filter((c) => c.x > -20);

      const left = RUNNER_X + 6;
      const right = RUNNER_X + SIZE - 6;
      for (const o of obstacles) {
        const shape = SHAPES[o.kind];
        const touching = o.x < right && o.x + shape.w > left && height < shape.top && height + tall > shape.bottom;
        if (touching && safe <= 0 && !o.cleared) {
          o.cleared = true;
          lives -= 1;
          streak = 0;
          safe = 1.4;
          playRef.current("hit");
          const tip = o.kind === "kite" ? "Duck!" : "Jump!";
          say(`Ouch! ${tip}`, 1.2);
          setAnnounce(lives > 0 ? `Ouch! ${lives} ${lives === 1 ? "life" : "lives"} left.` : "Game over!");
        } else if (!o.cleared && o.x + shape.w < left) {
          o.cleared = true;
          streak += 1;
          score += 10;
          if (streak % 5 === 0) {
            score += 50;
            playRef.current("win");
            say(`${streak} in a row! +50`, 1.2);
            setAnnounce(`${streak} in a row!`);
          } else {
            say(o.kind === "kite" ? "Nice duck! +10" : "Nice jump! +10", 0.6);
          }
        }
      }
      for (const coin of coins) {
        if (coin.x > left - 8 && coin.x < right + 8 && coin.y > height - 8 && coin.y < height + tall + 8) {
          coin.x = -100;
          score += 25;
          playRef.current("coin");
          say("Coin! +25", 0.6);
        }
      }
      if (time <= nextCheckpoint && time > 0) {
        nextCheckpoint -= CHECKPOINT;
        score += 50;
        say("Checkpoint! +50", 1.2);
        setAnnounce(`Checkpoint! ${Math.ceil(time)} seconds left.`);
      }
      if (lives <= 0) return finish("Game over!");
      if (time <= 0) return finish("You made it!");
    }

    function draw(overlay?: string) {
      ctx.fillStyle = "#16305c";
      ctx.fillRect(0, 0, W, H);
      // Colinas y árboles quietos, para no marear.
      ctx.fillStyle = "#24497a";
      ctx.beginPath();
      ctx.ellipse(80, GROUND, 120, 60, 0, Math.PI, 0);
      ctx.ellipse(260, GROUND, 140, 80, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "#2f7d32";
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = "#3d9440";
      for (let x = -ground; x < W; x += 24) ctx.fillRect(x, GROUND + 6, 12, 4);

      for (const o of obstacles) {
        const shape = SHAPES[o.kind];
        if (o.kind === "cone") {
          ctx.fillStyle = "#ff9a3d";
          ctx.beginPath();
          ctx.moveTo(o.x, GROUND);
          ctx.lineTo(o.x + shape.w / 2, GROUND - shape.top);
          ctx.lineTo(o.x + shape.w, GROUND);
          ctx.fill();
          ctx.fillStyle = "#f5f7ff";
          ctx.fillRect(o.x + 4, GROUND - 10, shape.w - 8, 3);
        } else if (o.kind === "box") {
          ctx.fillStyle = "#c08a4a";
          ctx.fillRect(o.x, GROUND - shape.top, shape.w, shape.top);
          ctx.strokeStyle = "#7a5228";
          ctx.lineWidth = 2;
          ctx.strokeRect(o.x + 1, GROUND - shape.top + 1, shape.w - 2, shape.top - 2);
        } else {
          const top = GROUND - shape.top;
          ctx.fillStyle = "#c79bff";
          ctx.beginPath();
          ctx.moveTo(o.x + shape.w / 2, top);
          ctx.lineTo(o.x + shape.w, top + 12);
          ctx.lineTo(o.x + shape.w / 2, top + 24);
          ctx.lineTo(o.x, top + 12);
          ctx.fill();
          ctx.strokeStyle = "#f5f7ff";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(o.x + shape.w / 2, top + 24);
          ctx.lineTo(o.x + shape.w / 2 + 6, top - 30);
          ctx.stroke();
        }
      }
      for (const coin of coins) {
        ctx.fillStyle = "#ffd84a";
        ctx.beginPath();
        ctx.arc(coin.x, GROUND - coin.y, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      const ducking = keys.current.duck && height === 0;
      const tall = ducking ? DUCKED : SIZE;
      const bob = reduced || height > 0 || ducking ? 0 : Math.floor(Math.max(0, frame) * 8) % 2;
      ctx.globalAlpha = safe > 0 ? 0.5 : 1;
      if (runner.complete && runner.naturalWidth)
        ctx.drawImage(runner, RUNNER_X, GROUND - height - tall - bob, SIZE, tall);
      ctx.fillStyle = "#ff9a3d";
      ctx.fillRect(RUNNER_X + 8, GROUND - height - 3 - bob, SIZE - 16, 3);
      ctx.globalAlpha = 1;

      ctx.fillStyle = "rgb(11 18 38 / 70%)";
      ctx.fillRect(0, 0, W, 30);
      if (buddy.complete && buddy.naturalWidth) ctx.drawImage(buddy, 6, 4, 22, 22);
      ctx.fillStyle = "#f5f7ff";
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.fillText(`Score ${score}`, 34, 8);
      ctx.textAlign = "center";
      ctx.fillText(`${Math.max(0, Math.ceil(time))}s`, W / 2 + 20, 8);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ff6b7a";
      ctx.fillText("♥".repeat(Math.max(lives, 0)), W - 8, 8);
      const text = overlay ?? (pausedRef.current ? "Paused" : banner.until > 0 ? banner.text : "");
      if (text) {
        ctx.textAlign = "center";
        ctx.font = "bold 22px system-ui, sans-serif";
        ctx.fillStyle = "#ffd84a";
        ctx.fillText(text, W / 2, 56);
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

    const map: Record<string, keyof typeof keys.current> = {
      " ": "jump",
      ArrowUp: "jump",
      w: "jump",
      W: "jump",
      ArrowDown: "duck",
      s: "duck",
      S: "duck",
    };
    const down = (event: KeyboardEvent) => {
      if (event.key === "p" || event.key === "P" || event.key === "Escape") return togglePause();
      const key = map[event.key];
      if (!key) return;
      // Con el foco en un botón, la barra espaciadora sigue pulsándolo.
      if (event.key === " " && event.target instanceof HTMLButtonElement) return;
      keys.current[key] = true;
      event.preventDefault();
    };
    const up = (event: KeyboardEvent) => {
      const key = map[event.key];
      if (key) keys.current[key] = false;
    };
    const hidden = () => {
      if (document.hidden) togglePause(true);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      cancelAnimationFrame(animation);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [calm, host, player]);

  /** Botones de la pantalla: mientras se mantienen pulsados. */
  const hold = (key: "jump" | "duck") => ({
    onPointerDown: (event: React.PointerEvent) => {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Sin un puntero real, basta con soltar al salir.
      }
      keys.current[key] = true;
    },
    onPointerUp: () => (keys.current[key] = false),
    onPointerCancel: () => (keys.current[key] = false),
    onPointerLeave: () => (keys.current[key] = false),
    onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
  });

  return (
    <div className={styles.game}>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className={styles.canvas}
        role="img"
        aria-label="Park Dash. Jump with the space bar or the up arrow, duck with the down arrow, pause with P."
      />
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
      <div className={styles.pad} data-two="">
        <button type="button" className={styles.padButton} aria-label="Jump" {...hold("jump")}>
          JUMP
        </button>
        <button type="button" className={styles.padButton} aria-label="Duck" {...hold("duck")}>
          DUCK
        </button>
      </div>
      <div className={styles.options}>
        <button type="button" className="button button-secondary button-small" onClick={() => togglePause()}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      <p className={styles.keys}>Keys: Space or Up arrow to jump · Down arrow to duck · P to pause</p>
    </div>
  );
}
