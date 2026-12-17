"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { Icon, type IconName } from "@/components/Icon";
import { Celebration } from "../../_components/Celebration";
import { MapLink } from "../../mapa/_components/MapLink";
import styles from "../juegos.module.css";
import { Gems } from "./Gems";

export type ReviewLine = { en: string; es: string; ok: boolean };

/** El final de «Ordena la frase», «Parejas» y la práctica de una canción. Al aparecer, guarda el resultado una sola vez. */
export function GameResult({
  lines,
  save: saveResult,
  onAgain,
  back = { href: "/juegos", label: "Todos los juegos", icon: "game" },
}: {
  lines: ReviewLine[];
  /** Guarda los aciertos y dice si ha podido. */
  save: (correct: number) => Promise<boolean>;
  onAgain: () => void;
  back?: { href: string; label: string; icon: IconName };
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sent = useRef(false);
  const [state, setState] = useState<"guardando" | "guardado" | "error">("guardando");
  const right = lines.filter(({ ok }) => ok).length;

  async function save() {
    setState("guardando");
    try {
      setState((await saveResult(right)) ? "guardado" : "error");
    } catch {
      setState("error");
    }
  }

  useEffect(() => {
    headingRef.current?.focus();
    // También evita guardarlo dos veces si Next vuelve a enseñar esta página.
    if (sent.current) return;
    sent.current = true;
    void save();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al terminar la partida
  }, []);

  return (
    <section className={styles.board} aria-labelledby="final">
      <h2 id="final" ref={headingRef} tabIndex={-1}>
        Partida terminada
      </h2>
      {state === "guardado" && <Celebration />}
      <Gems won={right} total={lines.length} />
      <div className={styles.score}>
        <Image src="/mascota/lemon.png" alt="" width={80} height={79} />
        <p>
          <strong>
            {right} de {lines.length}
          </strong>{" "}
          a la primera.{" "}
          {right === lines.length ? "¡Perfecto!" : right >= lines.length / 2 ? "¡Buen trabajo!" : "Cada partida te ayuda a aprender."}
        </p>
      </div>
      {state === "error" ? (
        <div role="alert" className="alert alert-error">
          <p>
            No se ha podido guardar el resultado.{" "}
            <button type="button" className="link-button" onClick={() => void save()}>
              Guardar otra vez
            </button>
          </p>
        </div>
      ) : (
        <p role="status" className="field-hint">
          {state === "guardado" ? "Resultado guardado." : "Guardando el resultado…"}
        </p>
      )}

      <h3>Repasa</h3>
      <ul className={styles.review} aria-label="Repaso de la partida">
        {lines.map(({ en, es, ok }) => (
          <li key={en} data-ok={ok || undefined}>
            <span>
              <strong lang="en">{en}</strong>
              <span>{es}</span>
            </span>
            <small>{ok ? "Bien" : "Para repasar"}</small>
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <button type="button" className="button button-primary" onClick={onAgain}>
          <Icon name="refresh" size={18} />
          Jugar otra vez
        </button>
        <Link href={back.href} className="button button-secondary">
          <Icon name={back.icon} size={18} />
          {back.label}
        </Link>
        <MapLink />
      </div>
    </section>
  );
}
