"use client";

import { useEffect, useRef, useState } from "react";

import styles from "../arcade.module.css";

/**
 * Barra de fuerza que va y viene. Quien juega la para con un botón.
 * En modo tranquilo va más despacio y avisa por voz cuando está en la zona verde.
 */
export function usePowerMeter(running: boolean, cyclesPerSecond: number) {
  const [value, setValue] = useState(0);
  const valueRef = useRef(0);
  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const started = performance.now();
    const step = (now: number) => {
      // Un triángulo de 0 a 1 y vuelta.
      const phase = (((now - started) / 1000) * cyclesPerSecond) % 1;
      const next = phase < 0.5 ? phase * 2 : 2 - phase * 2;
      valueRef.current = next;
      setValue(next);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [running, cyclesPerSecond]);
  return { value, read: () => valueRef.current };
}

export function PowerMeter({
  value,
  zone,
  calm,
  label = "Power",
}: {
  value: number;
  zone: [number, number];
  calm: boolean;
  label?: string;
}) {
  const inside = value >= zone[0] && value <= zone[1];
  return (
    <div className={styles.meterBox}>
      <div className={styles.meter} aria-hidden="true">
        <span className={styles.zone} style={{ left: `${zone[0] * 100}%`, width: `${(zone[1] - zone[0]) * 100}%` }} />
        <span className={styles.marker} style={{ left: `${value * 100}%` }} data-in={inside || undefined} />
      </div>
      <p className={styles.meterLabel} aria-hidden="true">
        {label}
      </p>
      {/* En modo tranquilo, un lector de pantalla oye «Now!» al entrar en la zona verde. */}
      {calm && (
        <p className="visually-hidden" aria-live="assertive">
          {inside ? "Now!" : ""}
        </p>
      )}
    </div>
  );
}
