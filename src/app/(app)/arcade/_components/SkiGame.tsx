"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../arcade.module.css";
import type { GameProps } from "./types";

const W = 320;
const H = 240;
const SKIER_X = 84;
const SIZE = 28;
const GAME_SECONDS = 60;
const RAMP_LENGTH = 70;
const RAMP_HEIGHT = 28;

/** Medallas al terminar, según los puntos. */
export const SKI_MEDALS = [
  { name: "Gold", points: 2200 },
  { name: "Silver", points: 1200 },
  { name: "Bronze", points: 500 },
] as const;

type Pickup = { x: number; y: number; medal: boolean; taken: boolean };

/** La nieve: lomas suaves. */
function hills(x: number) {
  return 168 + 20 * Math.sin(x * 0.006) + 9 * Math.sin(x * 0.017 + 1);
}

/** Esquí: saltar en las rampas, dar volteretas manteniendo pulsado y aterrizar recto. 60 segundos y tres vidas. */
export function SkiGame({ calm, play, player, host, onEnd }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const holding = useRef(false);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [announce, setAnnounce] = useState("Ready? Let's ski!");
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
    const pace = calm ? 0.7 : 1;
    // Cuánto se puede estar torcido al aterrizar, en grados.
    const window_ = calm ? 60 : 40;
    const skier = new Image();
    skier.src = `/avatares/${player ?? host}.svg`;
    const coach = new Image();
    coach.src = `/avatares/${host}.svg`;

    // Rampas cada cierta distancia, con monedas en el arco del salto y a veces una medalla arriba.
    const ramps: number[] = [];
    const pickups: Pickup[] = [];
    for (let x = 420; x < 20000; x += 520 + ((x * 7) % 220)) {
      ramps.push(x);
      for (let i = 1; i <= 4; i++)
        pickups.push({ x: x + i * 38, y: -60 - 18 * Math.sin((i / 5) * Math.PI), medal: false, taken: false });
      // Solo se alcanza saltando justo en el borde de la rampa.
      if (ramps.length % 3 === 0) pickups.push({ x: x + 90, y: -165, medal: true, taken: false });
      pickups.push({ x: x + 300, y: -10, medal: false, taken: false });
    }

    const ground = (x: number) => {
      const ramp = ramps.find((r) => x > r - RAMP_LENGTH && x <= r);
      const lift = ramp === undefined ? 0 : ((x - (ramp - RAMP_LENGTH)) / RAMP_LENGTH) * RAMP_HEIGHT;
      return hills(x) - lift;
    };

    let distance = 0;
    let speed = 150;
    let y = ground(SKIER_X);
    let vy = 0;
    let airborne = false;
    let angle = 0;
    let spun = 0;
    let wiped = 0;
    let fromRamp = false;
    let boostReady = false;
    const gravity = calm ? 650 : 820;
    // Velocidad para subir una altura dada: en modo tranquilo se sube lo mismo, pero más despacio.
    const launch = (height: number) => -Math.sqrt(2 * gravity * height);
    let score = 0;
    let lives = 3;
    let time = GAME_SECONDS;
    let animation = 0;
    let banner = { text: "Let's ski!", until: 1.2 };
    let ended = false;
    let wasHolding = false;
    let last = performance.now();

    function say(text: string, seconds = 1) {
      banner = { text, until: seconds };
    }

    function medalFor(points: number) {
      return SKI_MEDALS.find((medal) => points >= medal.points)?.name;
    }

    function finish(text: string) {
      if (ended) return;
      ended = true;
      const medal = medalFor(score);
      const full = medal ? `${text} ${medal} medal!` : text;
      playRef.current(medal ? "win" : "lose");
      setAnnounce(`${full} Your score: ${score}.`);
      draw(full);
      setTimeout(() => onEndRef.current(score), 1500);
    }

    function land() {
      const tilt = ((((angle % 360) + 540) % 360) - 180) * -1;
      const flips = Math.round(spun / 360);
      airborne = false;
      vy = 0;
      if (Math.abs(tilt) > window_) {
        lives -= 1;
        wiped = 1;
        speed = 150;
        playRef.current("hit");
        say("Wipeout!", 1.2);
        setAnnounce(lives > 0 ? `Wipeout! ${lives} ${lives === 1 ? "life" : "lives"} left.` : "Game over!");
      } else if (flips > 0) {
        const points = [0, 100, 250, 500][Math.min(flips, 3)];
        const clean = Math.abs(tilt) <= 15 ? 20 : 0;
        score += points + clean;
        playRef.current("win");
        const name = ["", "Backflip!", "Double flip!", "Triple flip!"][Math.min(flips, 3)];
        say(`${name} +${points + clean}`, 1.3);
        setAnnounce(`${name} Nice landing!`);
      } else if (fromRamp && Math.abs(tilt) <= 15) {
        say("Nice landing!", 0.6);
      }
      angle = 0;
      spun = 0;
    }

    function update(dt: number) {
      time -= dt;
      banner.until -= dt;
      if (wiped > 0) {
        // Tras una caída, un momento para levantarse.
        wiped -= dt;
        if (lives <= 0) return finish("Game over!");
        if (time <= 0) return finish("Time's up!");
        return;
      }
      speed = Math.min(240, speed + 2 * dt);
      const v = speed * pace;
      const before = distance + SKIER_X;
      distance += v * dt;
      const at = distance + SKIER_X;
      const press = holding.current && !wasHolding;
      wasHolding = holding.current;

      if (!airborne) {
        // Al pasar el borde de una rampa, el salto es solo. Pulsar en la rampa lo hace más alto.
        const onRamp = ramps.some((r) => at > r - RAMP_LENGTH && at <= r);
        if (press && onRamp) boostReady = true;
        const lip = ramps.find((r) => before <= r && at > r);
        if (lip !== undefined) {
          airborne = true;
          fromRamp = true;
          vy = launch(boostReady ? 130 : 80);
          playRef.current("shoot");
          say(boostReady ? "Perfect timing! Big air!" : "Big air!", 0.7);
          boostReady = false;
        } else if (press && !onRamp) {
          // Fuera de las rampas, un saltito sin volteretas.
          airborne = true;
          fromRamp = false;
          vy = launch(36);
          playRef.current("shoot");
        } else {
          y = ground(at);
        }
      }
      if (airborne) {
        vy += gravity * dt;
        y += vy * dt;
        if (fromRamp && holding.current) {
          // Mantener pulsado en el aire: voltereta hacia atrás.
          const turn = (calm ? 380 : 650) * dt;
          angle -= turn;
          spun += turn;
        } else {
          // Al soltar, se endereza poco a poco.
          const upright = Math.round(angle / 360) * 360;
          const step = 160 * dt;
          angle = Math.abs(upright - angle) <= step ? upright : angle + Math.sign(upright - angle) * step;
        }
        if (y >= ground(at) && vy > 0) {
          y = ground(at);
          land();
        }
      }

      for (const item of pickups) {
        if (item.taken) continue;
        const screenX = item.x - distance;
        if (screenX < SKIER_X - 14 || screenX > SKIER_X + 14) continue;
        const itemY = hills(item.x) + item.y;
        if (Math.abs(itemY - (y - SIZE / 2)) < 20) {
          item.taken = true;
          score += item.medal ? 100 : 5;
          playRef.current("coin");
          if (item.medal) {
            say("Medal! +100", 1);
            setAnnounce("You got a medal!");
          }
        }
      }
      if (lives <= 0) return finish("Game over!");
      if (time <= 0) return finish("Time's up!");
    }

    function draw(overlay?: string) {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#141c3d");
      sky.addColorStop(1, "#3b3f78");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
      // Montañas al fondo, que se mueven muy despacio (quietas con el movimiento reducido).
      const far = reduced ? 0 : (distance * 0.1) % 160;
      ctx.fillStyle = "#4a4f8f";
      ctx.beginPath();
      ctx.moveTo(0, 150);
      for (let x = -far; x <= W + 160; x += 160) {
        ctx.lineTo(x + 80, 70);
        ctx.lineTo(x + 160, 150);
      }
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.fill();

      // La nieve.
      ctx.fillStyle = "#e8f0ff";
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let sx = 0; sx <= W; sx += 4) ctx.lineTo(sx, ground(distance + sx));
      ctx.lineTo(W, H);
      ctx.fill();
      ctx.strokeStyle = "#9fb4d8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let sx = 0; sx <= W; sx += 4) ctx.lineTo(sx, ground(distance + sx));
      ctx.stroke();
      // Pinos de adorno.
      ctx.fillStyle = "#1d6b4a";
      for (let x = Math.floor(distance / 230) * 230 + 115; x < distance + W + 40; x += 230) {
        const sx = x - distance;
        const base = hills(x);
        ctx.beginPath();
        ctx.moveTo(sx - 10, base + 2);
        ctx.lineTo(sx, base - 30);
        ctx.lineTo(sx + 10, base + 2);
        ctx.fill();
      }

      for (const item of pickups) {
        const sx = item.x - distance;
        if (item.taken || sx < -20 || sx > W + 20) continue;
        const sy = hills(item.x) + item.y;
        ctx.fillStyle = "#ffd84a";
        ctx.beginPath();
        ctx.arc(sx, sy, item.medal ? 9 : 6, 0, Math.PI * 2);
        ctx.fill();
        if (item.medal) {
          ctx.fillStyle = "#ff6b7a";
          ctx.fillRect(sx - 5, sy - 18, 4, 9);
          ctx.fillStyle = "#4fd9ff";
          ctx.fillRect(sx + 1, sy - 18, 4, 9);
          ctx.fillStyle = "#b8860b";
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }
      }

      // Quien esquía: su avatar y los esquís, girando con la voltereta.
      ctx.save();
      ctx.translate(SKIER_X, y);
      ctx.rotate((angle * Math.PI) / 180);
      ctx.globalAlpha = wiped > 0 ? 0.5 : 1;
      ctx.fillStyle = "#ff9a3d";
      ctx.fillRect(-18, -3, 36, 3);
      if (skier.complete && skier.naturalWidth) ctx.drawImage(skier, -SIZE / 2, -SIZE - 3, SIZE, SIZE);
      ctx.restore();

      ctx.fillStyle = "rgb(11 18 38 / 70%)";
      ctx.fillRect(0, 0, W, 30);
      if (coach.complete && coach.naturalWidth) ctx.drawImage(coach, 6, 4, 22, 22);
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
        ctx.font = "bold 20px system-ui, sans-serif";
        ctx.fillStyle = "rgb(11 18 38 / 75%)";
        ctx.fillRect(16, 42, W - 32, 32);
        ctx.fillStyle = "#ffd84a";
        ctx.fillText(text, W / 2, 49);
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

    const isAction = (key: string) => key === " " || key === "ArrowUp" || key === "w" || key === "W";
    const down = (event: KeyboardEvent) => {
      if (event.key === "p" || event.key === "P" || event.key === "Escape") return togglePause();
      if (!isAction(event.key)) return;
      // Con el foco en un botón, la barra espaciadora sigue pulsándolo.
      if (event.key === " " && event.target instanceof HTMLButtonElement) return;
      holding.current = true;
      event.preventDefault();
    };
    const up = (event: KeyboardEvent) => {
      if (isAction(event.key)) holding.current = false;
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

  return (
    <div className={styles.game}>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className={styles.canvas}
        role="img"
        aria-label="Snow Flip. Press the space bar to jump and hold it in the air to flip. Pause with P."
      />
      <p className="visually-hidden" aria-live="polite">
        {announce}
      </p>
      <div className={styles.pad} data-one="">
        <button
          type="button"
          className={styles.padButton}
          aria-label="Jump and flip"
          onPointerDown={(event) => {
            try {
              event.currentTarget.setPointerCapture(event.pointerId);
            } catch {
              // Sin un puntero real, basta con soltar al salir.
            }
            holding.current = true;
          }}
          onPointerUp={() => (holding.current = false)}
          onPointerCancel={() => (holding.current = false)}
          onPointerLeave={() => (holding.current = false)}
          onContextMenu={(event) => event.preventDefault()}
        >
          JUMP · hold to FLIP
        </button>
      </div>
      <div className={styles.options}>
        <button type="button" className="button button-secondary button-small" onClick={() => togglePause()}>
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      <p className={styles.keys}>Keys: Space or Up arrow to jump · hold it in the air to flip · P to pause</p>
    </div>
  );
}
