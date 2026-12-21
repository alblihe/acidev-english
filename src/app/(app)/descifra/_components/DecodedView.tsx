"use client";

import Link from "next/link";
import { useEffect, useState, useTransition, type RefObject } from "react";

import { Icon } from "@/components/Icon";
import type { Decoded, DecodedExpression, DecodeSource } from "@/lib/decode/content";
import { Celebration } from "../../_components/Celebration";
import scenes from "../../expresiones/expresiones.module.css";
import { saveExpressionAction } from "../actions";
import styles from "../descifra.module.css";
import { ExpressionCard } from "./ExpressionCard";
import { MatchPractice } from "./MatchPractice";

/** La explicación de Lemon. No se guarda: solo lo que el alumno lleve al cajón. */
export function DecodedView({
  decoded,
  fragment,
  source,
  demo,
  saved,
  headingRef,
  onAgain,
}: {
  decoded: Decoded;
  fragment: string;
  source: DecodeSource;
  demo: boolean;
  saved: string[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  onAgain?: () => void;
}) {
  const { worry, meaning, tone, translation, expressions, false_friends, note } = decoded;
  const [stored, setStored] = useState(() => new Set(saved));
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState<string | null>(null);

  // El botón desaparece: el foco pasa a lo que lo sustituye.
  useEffect(() => {
    if (justSaved) document.getElementById(savedId(justSaved))?.focus();
  }, [justSaved]);
  const [, startTransition] = useTransition();

  function save(expression: DecodedExpression) {
    const key = expression.text.toLowerCase();
    setSaving(key);
    setStatus("");
    startTransition(async () => {
      try {
        const result = await saveExpressionAction(expression, source);
        if (!result.ok) return setStatus(result.error);
        setStored((current) => new Set(current).add(key));
        setJustSaved(key);
        setStatus(`«${expression.text}» está en tu cajón.`);
      } catch {
        setStatus("No hay conexión. Inténtalo otra vez.");
      } finally {
        setSaving(null);
      }
    });
  }

  const heading = (
    <h2 id="explicacion" ref={headingRef} tabIndex={-1}>
      {demo ? "Explicación de ejemplo" : "Lo que ha visto Lemon"}
    </h2>
  );

  return (
    <>
      <section className={scenes.card} aria-labelledby="explicacion">
        {demo && (
          <p>
            <span className="pixel-badge" data-tone="orange">
              Ejemplo de demostración
            </span>
          </p>
        )}
        {heading}
        {note && (
          <div className="alert alert-info" role="note">
            <p>{note}</p>
          </div>
        )}
        {!worry && meaning && (
          <>
            <blockquote lang="en" className={styles.fragment}>
              <Highlighted fragment={fragment} parts={expressions.map(({ text }) => text)} />
            </blockquote>
            <h3>Qué quiere decir</h3>
            <p>{meaning}</p>
            {tone && (
              <>
                <h3>El tono</h3>
                <p>{tone}</p>
              </>
            )}
            {translation && (
              <details className={styles.details}>
                <summary>Ver una traducción natural</summary>
                <p className={styles.translation}>{translation}</p>
              </details>
            )}
          </>
        )}
        {!worry && !demo && (
          <p className="field-hint">
            Lemon es una inteligencia artificial y puede equivocarse. Si algo no te cuadra, pregúntalo en clase o a
            Lemon.
          </p>
        )}
      </section>

      {expressions.length > 0 && (
        <section className={scenes.card} aria-labelledby="expresiones">
          <h2 id="expresiones">Expresiones</h2>
          <ul className={scenes.expressions}>
            {expressions.map((expression) => {
              const key = expression.text.toLowerCase();
              return (
                <ExpressionCard key={key} expression={expression}>
                  {stored.has(key) ? (
                    <p id={savedId(key)} tabIndex={-1} className={styles.saved}>
                      <Icon name="check" size={18} /> En tu cajón
                    </p>
                  ) : (
                    <button
                      type="button"
                      className="button button-secondary button-small"
                      disabled={saving !== null}
                      aria-label={saving === key ? undefined : `Guardar en mi cajón: ${expression.text}`}
                      onClick={() => save(expression)}
                    >
                      <Icon name="box" size={18} />
                      {saving === key ? "Guardando…" : "Guardar en mi cajón"}
                    </button>
                  )}
                </ExpressionCard>
              );
            })}
          </ul>
          <p role="status" className={styles.status}>
            {status}
          </p>
        </section>
      )}

      {false_friends.length > 0 && (
        <section className={scenes.card} aria-labelledby="falsos">
          <h2 id="falsos">Falsos amigos</h2>
          <ul className={styles.friends}>
            {false_friends.map(({ word, looks_like, means }) => (
              <li key={word}>
                <p>
                  <strong lang="en">{word}</strong>
                  {looks_like && <> no es «{looks_like}»</>}
                </p>
                <p>{means}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {expressions.length >= 2 && <MatchPractice expressions={expressions} />}

      {!worry && (
        <section className={scenes.card} aria-label="Y ahora">
          <p>
            {demo
              ? "Esto es un ejemplo: con el permiso, Lemon lo hará con los textos que traigas."
              : "Al salir de esta página, la explicación se pierde. Lo que guardes en tu cajón se queda."}
          </p>
          <div className={scenes.actions}>
            {onAgain && (
              <button type="button" className="button button-primary" onClick={onAgain}>
                <Icon name="refresh" size={18} />
                Descifrar otro texto
              </button>
            )}
            <Link href="/descifra/cajon" className="button button-secondary">
              <Icon name="box" size={18} />
              Ver mi cajón
            </Link>
            {!demo && meaning && <Celebration onRequest />}
          </div>
        </section>
      )}
    </>
  );
}

const savedId = (key: string) => `guardada-${key.replace(/[^a-z0-9]+/g, "-")}`;

/** Subraya las expresiones dentro del texto. */
function Highlighted({ fragment, parts }: { fragment: string; parts: string[] }) {
  const escaped = parts
    .toSorted((a, b) => b.length - a.length)
    .map((part) =>
      part
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replace(/['’]/g, "['’]")
        .replace(/\s+/g, "\\s+"),
    );
  if (escaped.length === 0) return fragment;
  const pattern = new RegExp(`(${escaped.join("|")})`, "gi");
  return fragment.split(pattern).map((piece, i) => (i % 2 ? <mark key={i}>{piece}</mark> : piece));
}
