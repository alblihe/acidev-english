"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { Icon } from "@/components/Icon";
import {
  adjustClock,
  canAdjust,
  CLOCK_STEP,
  clockSnapshot,
  extendClock,
  loadClock,
  reportPracticeTime,
  resetClock,
  subscribeToClock,
  tickClock,
  toggleClock,
} from "@/lib/practice-clock";
import styles from "./PracticeClock.module.css";

/** Lo máximo que suma un tic: si el equipo se suspende, ese rato no cuenta. */
const MAX_TICK_MS = 5_000;

function format(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Cuenta atrás de la práctica (D-036). Solo cuenta con esta página a la vista. */
export function PracticeClock({ ownerId, defaultMinutes }: { ownerId: string; defaultMinutes: number }) {
  const clock = useSyncExternalStore(subscribeToClock, clockSnapshot, () => null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const focusToggle = useRef(false);

  useEffect(() => {
    loadClock(ownerId, defaultMinutes);
  }, [ownerId, defaultMinutes]);

  const status = clock?.status ?? "idle";
  const running = status === "running";

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const count = () => {
      const now = Date.now();
      tickClock(Math.min(Math.max(now - last, 0), MAX_TICK_MS));
      last = now;
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") count();
    }, 1000);
    const onVisibility = () => {
      // Al irse se suma lo pendiente; al volver se empieza a contar desde ahora.
      if (document.visibilityState === "hidden") {
        count();
        reportPracticeTime();
      } else {
        last = Date.now();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      reportPracticeTime();
    };
  }, [running]);

  // «5 minutos más» desaparece al pulsarlo: el foco pasa a «Pausar».
  useEffect(() => {
    if (running && focusToggle.current) {
      focusToggle.current = false;
      toggleRef.current?.focus();
    }
  }, [running]);

  const minutes = clock?.minutes ?? defaultMinutes;
  const elapsedMs = clock?.elapsedMs ?? 0;
  const done = status === "done";

  return (
    <section className={styles.clock} aria-label="Reloj de práctica" data-practice-clock data-status={status}>
      <p role="status" className={done ? styles.message : "visually-hidden"}>
        {done && (
          <>
            <Image src="/mascota/lemon.png" alt="" width={40} height={40} className={styles.mascot} />
            <span>
              <strong>¡{minutes} minutos practicados!</strong>
              <span className={styles.praise}> Buen trabajo.</span>
            </span>
          </>
        )}
      </p>

      {done ? (
        <div className={styles.controls}>
          {clock && canAdjust(clock, CLOCK_STEP) && (
            <button
              type="button"
              className="button button-secondary button-small"
              onClick={() => {
                focusToggle.current = true;
                extendClock();
              }}
            >
              <Icon name="plus" size={18} />5 minutos más
            </button>
          )}
          <Link href="/" className="button button-secondary button-small" onClick={resetClock}>
            <Icon name="home" size={18} />
            Terminar por hoy
          </Link>
        </div>
      ) : (
        <>
          <div className={styles.time}>
            <Icon name="clock" size={24} />
            <p>
              <strong role="timer" aria-label="Tiempo que queda">
                {format(minutes * 60_000 - elapsedMs)}
              </strong>
              <span>
                {status === "paused" && "En pausa · "}
                {status === "idle" ? "Empieza al practicar" : `Llevas ${Math.floor(elapsedMs / 60_000)} min`}
              </span>
            </p>
          </div>
          <div className={styles.controls}>
            <button
              ref={toggleRef}
              type="button"
              className="button button-secondary button-small"
              aria-label={running ? "Pausar el reloj" : status === "paused" ? "Seguir con el reloj" : "Iniciar el reloj"}
              onClick={toggleClock}
              disabled={!clock}
            >
              <Icon name={running ? "pause" : "play"} size={18} />
              <span className={styles.label}>{running ? "Pausar" : status === "paused" ? "Seguir" : "Iniciar"}</span>
            </button>
            <button
              type="button"
              className="button button-secondary button-small"
              aria-label={`Quitar ${CLOCK_STEP} minutos`}
              title={`Quitar ${CLOCK_STEP} minutos`}
              onClick={() => adjustClock(-CLOCK_STEP)}
              disabled={!clock || !canAdjust(clock, -CLOCK_STEP)}
            >
              −{CLOCK_STEP}
            </button>
            <button
              type="button"
              className="button button-secondary button-small"
              aria-label={`Añadir ${CLOCK_STEP} minutos`}
              title={`Añadir ${CLOCK_STEP} minutos`}
              onClick={() => adjustClock(CLOCK_STEP)}
              disabled={!clock || !canAdjust(clock, CLOCK_STEP)}
            >
              +{CLOCK_STEP}
            </button>
            <button
              type="button"
              className="button button-secondary button-small"
              aria-label="Reiniciar el reloj"
              title="Reiniciar el reloj"
              onClick={resetClock}
              disabled={!clock || status === "idle"}
            >
              <Icon name="refresh" size={18} />
              <span className={styles.label}>Reiniciar</span>
            </button>
          </div>
        </>
      )}
      <span className={styles.bar} aria-hidden="true">
        <span style={{ width: `${(elapsedMs / (minutes * 60_000)) * 100}%` }} />
      </span>
    </section>
  );
}
