"use client";

import { useState } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { AVATARS } from "@/lib/avatars";
import styles from "./WelcomeBack.module.css";

/** Un avatar anima al entrar (D-050). Cambia cada día, o al pedir otro. */
export function AvatarSays({
  phrases,
  start,
}: {
  phrases: { avatar: number; en: string; es: string }[];
  start: number;
}) {
  const [index, setIndex] = useState(start);
  const { avatar, en, es } = phrases[index];
  return (
    <div className={styles.says}>
      <Avatar id={avatar} size={64} />
      <div className={styles.bubble}>
        <p aria-live="polite">
          <strong>{AVATARS[avatar - 1].name}</strong> <span lang="en">{en}</span>
        </p>
        <details key={index}>
          <summary>Ver la traducción</summary>
          <p>{es}</p>
        </details>
      </div>
      <button
        type="button"
        className={styles.another}
        aria-label="Otra frase"
        // El paso no comparte divisores con casi ningún total: no se repite personaje seguido.
        onClick={() => setIndex((index + 7) % phrases.length)}
      >
        <Icon name="refresh" size={20} />
      </button>
    </div>
  );
}
