import type { ReactNode } from "react";

import { EXPRESSION_KINDS, type DecodedExpression } from "@/lib/decode/content";
import scenes from "../../expresiones/expresiones.module.css";
import styles from "../descifra.module.css";

/** Una expresión con su explicación y ejemplos. En la explicación y en el cajón. */
export function ExpressionCard({
  expression: { kind, text, meaning, usage, examples },
  hideMeaning = false,
  extra,
  children,
}: {
  expression: DecodedExpression;
  /** Repaso: el significado se abre al pulsar. */
  hideMeaning?: boolean;
  /** Debajo del tipo, por ejemplo de dónde salió. */
  extra?: ReactNode;
  children?: ReactNode;
}) {
  const body = (
    <>
      <p className={scenes.meaning}>{meaning}</p>
      {usage && <p>{usage}</p>}
      <ul className={scenes.examples} aria-label="Ejemplos">
        {examples.map(({ en, es }) => (
          <li key={en}>
            <span lang="en">{en}</span>
            <small>{es}</small>
          </li>
        ))}
      </ul>
    </>
  );
  return (
    <li>
      <h3 lang="en">{text}</h3>
      <p className={styles.kind}>
        {EXPRESSION_KINDS[kind]}
        {extra}
      </p>
      {hideMeaning ? (
        <details className={styles.details}>
          <summary>
            Ver qué significa<span className="visually-hidden"> «{text}»</span>
          </summary>
          {body}
        </details>
      ) : (
        body
      )}
      {children}
    </li>
  );
}
