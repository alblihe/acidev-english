"use client";

import { useRef, useState } from "react";

import { Icon } from "@/components/Icon";
import type { DecodedExpression } from "@/lib/decode/content";
import scenes from "../../expresiones/expresiones.module.css";
import styles from "../descifra.module.css";

/** Las opciones de cada expresión: su significado y hasta dos de las demás, en un orden que cambia. */
function optionsFor(expressions: DecodedExpression[], index: number) {
  const others = expressions.filter((_, i) => i !== index).map(({ meaning }) => meaning);
  const rotated = [...others.slice(index % others.length), ...others.slice(0, index % others.length)];
  const options = [expressions[index].meaning, ...rotated.slice(0, 2)];
  const shift = index % options.length;
  return [...options.slice(shift), ...options.slice(0, shift)];
}

/** Comprueba si se ha entendido: qué significa cada expresión. No gasta respuestas ni se guarda. */
export function MatchPractice({ expressions }: { expressions: DecodedExpression[] }) {
  const [chosen, setChosen] = useState<(string | null)[]>(() => expressions.map(() => null));
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLParagraphElement>(null);
  const correct = expressions.filter(({ meaning }, i) => chosen[i] === meaning).length;

  function check() {
    const missing = chosen.findIndex((value) => value === null);
    if (missing >= 0) {
      setError("Elige un significado en cada una.");
      document.querySelector<HTMLInputElement>(`[name="pareja-${missing}"]`)?.focus();
      return;
    }
    setError("");
    setChecked(true);
    setTimeout(() => resultRef.current?.focus());
  }

  return (
    <section className={scenes.card} aria-labelledby="comprueba">
      <h2 id="comprueba">Comprueba si lo has entendido</h2>
      {expressions.map((expression, i) => {
        const right = chosen[i] === expression.meaning;
        return (
          <fieldset key={expression.text} className={styles.question} disabled={checked}>
            <legend>
              ¿Qué significa <strong lang="en">{expression.text}</strong>?
            </legend>
            <div className={scenes.choices}>
              {optionsFor(expressions, i).map((option) => (
                <label key={option} className={scenes.choice}>
                  <input
                    type="radio"
                    name={`pareja-${i}`}
                    checked={chosen[i] === option}
                    onChange={() => {
                      setChosen((current) => current.with(i, option));
                      setError("");
                    }}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
            {checked && (
              <p className={styles.answer} data-right={right || undefined}>
                <Icon name={right ? "check" : "close"} size={18} />
                {right ? "¡Bien!" : `No. Significa: ${expression.meaning}`}
              </p>
            )}
          </fieldset>
        );
      })}
      <p role="alert" className="field-error">
        {error}
      </p>
      {checked ? (
        <>
          <p ref={resultRef} tabIndex={-1} className={styles.score}>
            {correct} de {expressions.length}
            {correct === expressions.length ? ". ¡Todas bien!" : "."}
          </p>
          <div className={scenes.actions}>
            <button
              type="button"
              className="button button-secondary"
              onClick={() => {
                setChosen(expressions.map(() => null));
                setChecked(false);
              }}
            >
              <Icon name="refresh" size={18} />
              Otra vez
            </button>
          </div>
        </>
      ) : (
        <div className={scenes.actions}>
          <button type="button" className="button button-primary" onClick={check}>
            <Icon name="check" size={18} />
            Comprobar
          </button>
        </div>
      )}
    </section>
  );
}
