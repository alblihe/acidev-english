"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../arcade.module.css";
import type { GameProps } from "./types";

/** Marcianitos: dibujos propios en píxeles. «#» es un píxel pintado. */
const SHIP = [".....#.....", "....###....", "....#.#....", ".#.#####.#.", "###########", "##.#####.##", "#...#.#...#"];
const BUGS = [
  // Medusa
  [
    ["...#####...", ".#########.", "##..###..##", "###########", ".#.#.#.#.#.", ".#.#.#.#.#.", "#..#...#..#"],
    ["...#####...", ".#########.", "##..###..##", "###########", "#.#.#.#.#.#", "#.#.#.#.#.#", ".#...#...#."],
  ],
  // Platillo con patas
  [
    ["....###....", "..#######..", ".##.#.#.##.", "###########", "..##...##..", ".##.....##.", "##.......##"],
    ["....###....", "..#######..", ".##.#.#.##.", "###########", "..##...##..", "...##.##...", "....#.#...."],
  ],
  // Estrella con pinchos
  [
    [".....#.....", "..#.###.#..", "...#####...", "####.#.####", "...#####...", "..#.###.#..", ".....#....."],
    [".....#.....", "...#.#.#...", "..#######..", "###.#.#.###", "..#######..", "...#.#.#...", ".....#....."],
  ],
];
const BUG_COLORS = ["#c6f135", "#4fd9ff", "#ff9a3d", "#c79bff"];
const BUG_POINTS = [30, 20, 10, 10];

const W = 320;
const H = 400;
const PIXEL = 2;
const SHIP_Y = 366;
const GAME_SECONDS = 90;

type Bug = { x: number; y: number; row: number; alive: boolean };
type Shot = { x: number; y: number };
type Spark = { x: number; y: number; life: number; color: string };

function drawSprite(ctx: CanvasRenderingContext2D, sprite: string[], x: number, y: number, color: string) {
  ctx.fillStyle = color;
  sprite.forEach((line, row) => {
    for (let col = 0; col < line.length; col++) {
      if (line[col] === "#") ctx.fillRect(x + col * PIXEL, y + row * PIXEL, PIXEL, PIXEL);
    }
  });
}

/** Marcianitos: mover la nave, disparar y atrapar estrellas. 90 segundos y tres vidas. */
export function SpaceGame({ calm, play, player, host, onEnd }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const keys = useRef({ left: false, right: false, fire: false });
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [autoFire, setAutoFire] = useState(calm);
  const autoFireRef = useRef(calm);
  const [announce, setAnnounce] = useState("Wave 1. Fire at the space bugs!");
  const onEndRef = useRef(onEnd);
  const playRef = useRef(play);

  useEffect(() => {
    onEndRef.current = onEnd;
    playRef.current = play;
  }, [onEnd, play]);

  useEffect(() => {
    autoFireRef.current = autoFire;
  }, [autoFire]);

  function togglePause(value = !pausedRef.current) {
    pausedRef.current = value;
    setPaused(value);
    setAnnounce(value ? "Paused." : "Go!");
  }

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const speed = calm ? 0.6 : 1;
    const pilot = new Image();
    pilot.src = `/avatares/${player ?? host}.svg`;

    let ship = W / 2 - 11;
    let shots: Shot[] = [];
    let bombs: Shot[] = [];
    let stars: Shot[] = [];
    let sparks: Spark[] = [];
    let bugs: Bug[] = [];
    let dir = 1;
    let wave = 0;
    let score = 0;
    let lives = 3;
    let time = GAME_SECONDS;
    let cooldown = 0;
    let safe = 0;
    let frame = 0;
    let animation = 0;
    let banner = { text: "Wave 1", until: 1.5 };
    let ended = false;
    let last = performance.now();

    function newWave() {
      wave += 1;
      const rows = Math.min(2 + wave, 4);
      bugs = [];
      for (let row = 0; row < rows; row++)
        for (let col = 0; col < 6; col++) bugs.push({ x: 34 + col * 42, y: 48 + row * 30, row, alive: true });
      dir = 1;
      if (wave > 1) {
        banner = { text: `Wave ${wave}!`, until: 1.5 };
        setAnnounce(`Wave ${wave}!`);
        playRef.current("win");
      }
    }
    newWave();

    function loseLife(text: string) {
      lives -= 1;
      safe = 1.5;
      playRef.current("hit");
      banner = { text, until: 1.2 };
      setAnnounce(lives > 0 ? `${text} ${lives} ${lives === 1 ? "life" : "lives"} left.` : "Game over!");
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
      cooldown -= dt;
      safe -= dt;
      banner.until -= dt;
      frame += dt;
      const k = keys.current;
      ship += ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * 170 * speed * dt;
      ship = Math.max(4, Math.min(W - 26, ship));
      if ((k.fire || autoFireRef.current) && cooldown <= 0 && shots.length < 2) {
        shots.push({ x: ship + 10, y: SHIP_Y - 4 });
        cooldown = 0.32;
        playRef.current("shoot");
      }
      shots = shots.map((s) => ({ ...s, y: s.y - 320 * dt })).filter((s) => s.y > 0);

      // La formación va de lado a lado y baja al tocar el borde.
      const alive = bugs.filter((b) => b.alive);
      const pace = (18 + wave * 6 + (24 - alive.length) * 1.5) * speed;
      const edge = alive.some((b) => (dir > 0 ? b.x + 22 >= W - 6 : b.x <= 6));
      if (edge) {
        dir = -dir;
        for (const b of alive) b.y += 12;
      }
      for (const b of alive) b.x += dir * pace * dt;

      // Bombas desde los bichos de más abajo de cada columna.
      const rate = (0.55 + wave * 0.12) * (calm ? 0.55 : 1);
      if (alive.length && Math.random() < rate * dt) {
        const shooter = alive[Math.floor(Math.random() * alive.length)];
        bombs.push({ x: shooter.x + 10, y: shooter.y + 14 });
      }
      bombs = bombs.map((b) => ({ ...b, y: b.y + 120 * speed * dt })).filter((b) => b.y < H);
      stars = stars.map((s) => ({ ...s, y: s.y + 70 * speed * dt })).filter((s) => s.y < H);
      sparks = sparks.map((s) => ({ ...s, y: s.y + 20 * dt, life: s.life - dt })).filter((s) => s.life > 0);

      for (const shot of shots) {
        const hit = alive.find((b) => shot.x >= b.x && shot.x <= b.x + 22 && shot.y >= b.y && shot.y <= b.y + 14);
        if (!hit) continue;
        hit.alive = false;
        shot.y = -10;
        score += BUG_POINTS[hit.row];
        playRef.current("hit");
        if (!reduced)
          for (let i = 0; i < 6; i++)
            sparks.push({
              x: hit.x + 11 + (Math.random() - 0.5) * 20,
              y: hit.y + 7 + (Math.random() - 0.5) * 12,
              life: 0.4,
              color: BUG_COLORS[hit.row],
            });
        if (Math.random() < 0.18) stars.push({ x: hit.x + 11, y: hit.y + 7 });
      }

      const inShip = (x: number, y: number) => x >= ship && x <= ship + 22 && y >= SHIP_Y && y <= SHIP_Y + 14;
      for (const star of stars) {
        if (inShip(star.x, star.y + 4)) {
          star.y = H + 10;
          score += 50;
          playRef.current("coin");
          banner = { text: "+50 star!", until: 0.8 };
        }
      }
      if (safe <= 0) {
        for (const bomb of bombs) {
          if (inShip(bomb.x, bomb.y + 6)) {
            bomb.y = H + 10;
            loseLife("Watch out!");
            break;
          }
        }
        if (alive.some((b) => b.y + 14 >= SHIP_Y - 6)) {
          loseLife("They landed!");
          for (const b of alive) b.y -= 90;
        }
      }

      if (!bugs.some((b) => b.alive)) {
        score += 100;
        newWave();
      }
      if (lives <= 0) return finish("Game over!");
      if (time <= 0) return finish("Time's up!");
    }

    function draw(overlay?: string) {
      ctx.fillStyle = "#0b1226";
      ctx.fillRect(0, 0, W, H);
      // Estrellas de fondo, quietas.
      ctx.fillStyle = "#2c3a66";
      for (let i = 0; i < 40; i++) ctx.fillRect((i * 73) % W, (i * 151) % H, 2, 2);
      const step = Math.floor(Math.max(0, frame) * 2) % 2;
      for (const b of bugs)
        if (b.alive) drawSprite(ctx, BUGS[b.row % 3][reduced ? 0 : step], b.x, b.y, BUG_COLORS[b.row]);
      ctx.globalAlpha = safe > 0 ? 0.45 : 1;
      drawSprite(ctx, SHIP, ship, SHIP_Y, "#f5f7ff");
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#c6f135";
      for (const s of shots) ctx.fillRect(s.x - 1, s.y, 2, 8);
      ctx.fillStyle = "#ff6b7a";
      for (const b of bombs) ctx.fillRect(b.x - 2, b.y, 4, 8);
      ctx.fillStyle = "#ffd84a";
      for (const s of stars) {
        ctx.fillRect(s.x - 1, s.y - 4, 2, 10);
        ctx.fillRect(s.x - 5, s.y, 10, 2);
      }
      for (const s of sparks) {
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, 2, 2);
      }
      // Marcador
      if (pilot.complete && pilot.naturalWidth) ctx.drawImage(pilot, 6, 6, 22, 22);
      ctx.fillStyle = "#f5f7ff";
      ctx.font = "bold 14px system-ui, sans-serif";
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      ctx.fillText(`Score ${score}`, 34, 10);
      ctx.textAlign = "center";
      ctx.fillText(`${Math.max(0, Math.ceil(time))}s`, W / 2, 10);
      ctx.textAlign = "right";
      ctx.fillStyle = "#ff6b7a";
      ctx.fillText("♥".repeat(Math.max(lives, 0)), W - 8, 10);
      const text = overlay ?? (pausedRef.current ? "Paused" : banner.until > 0 ? banner.text : "");
      if (text) {
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffd84a";
        ctx.font = "bold 26px system-ui, sans-serif";
        ctx.fillText(text, W / 2, H / 2 - 14);
      }
    }

    const loop = (now: number) => {
      // El primer instante de requestAnimationFrame puede ser anterior a «last».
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
      ArrowLeft: "left",
      a: "left",
      A: "left",
      ArrowRight: "right",
      d: "right",
      D: "right",
      " ": "fire",
      ArrowUp: "fire",
    };
    const down = (event: KeyboardEvent) => {
      if (event.key === "p" || event.key === "P" || event.key === "Escape") {
        togglePause();
        return;
      }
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
  const hold = (key: "left" | "right" | "fire") => ({
    onPointerDown: (event: React.PointerEvent) => {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Sin un puntero real (por ejemplo, un evento simulado), basta con soltar al salir.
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
        aria-label="Star Defenders. Move with the left and right arrows, fire with the space bar, pause with P."
      />
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
      <div className={styles.pad}>
        <button type="button" className={styles.padButton} aria-label="Move left" {...hold("left")}>
          ◀
        </button>
        <button type="button" className={styles.padButton} aria-label="Fire" {...hold("fire")}>
          FIRE
        </button>
        <button type="button" className={styles.padButton} aria-label="Move right" {...hold("right")}>
          ▶
        </button>
      </div>
      <div className={styles.options}>
        <button type="button" className="button button-secondary button-small" onClick={() => togglePause()}>
          {paused ? "Resume" : "Pause"}
        </button>
        <label className={styles.toggle}>
          <input type="checkbox" checked={autoFire} onChange={(event) => setAutoFire(event.target.checked)} />
          Auto-fire
        </label>
      </div>
      <p className={styles.keys}>Keys: ← → to move · Space to fire · P to pause</p>
    </div>
  );
}
