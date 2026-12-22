"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import { Icon } from "@/components/Icon";
import type { Classic } from "@/lib/decode/classics";
import {
  DECODE_SOURCES,
  DEMO_DECODED,
  DEMO_FRAGMENT,
  MAX_FRAGMENT_LENGTH,
  MIN_FRAGMENT_WORDS,
  type Decoded,
  type DecodeSource,
} from "@/lib/decode/content";
import { startClockOnPractice } from "@/lib/practice-clock";
import { countWords } from "@/lib/writing/words";
import { MicButton } from "../../conversaciones/_components/MicButton";
import scenes from "../../expresiones/expresiones.module.css";
import { decodeAction } from "../actions";
import styles from "../descifra.module.css";
import { DecodedView } from "./DecodedView";

type Shown = { decoded: Decoded; fragment: string; source: DecodeSource; demo: boolean };

/** Pegar o dictar el fragmento y ver la explicación de Lemon. Sin IA, un ejemplo fijo. */
export function Decoder({
  explains,
  microphone,
  saved,
  notice,
  classics = [],
}: {
  explains: boolean;
  /** Textos de dominio público para practicar (C1 y C2). */
  classics?: Classic[];
  microphone: boolean;
  /** Lo que ya está en el cajón, en minúsculas. */
  saved: string[];
  notice: ReactNode;
}) {
  const [source, setSource] = useState<DecodeSource>("cancion");
  const [text, setText] = useState("");
  const [spoken, setSpoken] = useState(false);
  const [error, setError] = useState("");
  const [shown, setShown] = useState<Shown | null>(null);
  const [pending, startTransition] = useTransition();
  const textRef = useRef<HTMLTextAreaElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (shown) resultRef.current?.focus();
  }, [shown]);

  function fail(message: string) {
    setError(message);
    textRef.current?.focus();
  }

  function addSpoken(said: string) {
    setText((current) => (current.trim() ? `${current.trimEnd()} ${said}` : said).slice(0, MAX_FRAGMENT_LENGTH));
    setSpoken(true);
    textRef.current?.focus();
  }

  function decode() {
    if (countWords(text) < MIN_FRAGMENT_WORDS) return fail("Escribe al menos unas palabras en inglés.");
    setError("");
    const fragment = text;
    startTransition(async () => {
      try {
        const result = await decodeAction(fragment, source, spoken);
        if (!result.ok) return fail(result.error);
        setShown({ decoded: result.decoded, fragment: fragment.trim(), source, demo: false });
      } catch {
        fail("No hay conexión. Tu texto sigue aquí: inténtalo otra vez.");
      }
    });
  }

  function again() {
    setShown(null);
    if (explains) {
      setText("");
      setSpoken(false);
      // Después de pintar el formulario otra vez.
      setTimeout(() => textRef.current?.focus());
    }
  }

  return (
    <div className={scenes.page}>
      <section className={scenes.card} aria-labelledby="trae">
        <h2 id="trae">{explains ? "Trae un fragmento" : "Así funciona"}</h2>
        {notice}
        {explains ? (
          <>
            <fieldset className={scenes.choices} disabled={pending}>
              <legend className={styles.legend}>¿De dónde es?</legend>
              {(Object.entries(DECODE_SOURCES) as [DecodeSource, string][]).map(([value, label]) => (
                <label key={value} className={scenes.choice}>
                  <input type="radio" name="fuente" checked={source === value} onChange={() => setSource(value)} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            {classics.length > 0 && (
              <details className={styles.classics}>
                <summary>¿Te animas con un clásico? Elige un fragmento</summary>
                <ul>
                  {classics.map((classic) => (
                    <li key={classic.id}>
                      <button
                        type="button"
                        className="button button-secondary button-small"
                        disabled={pending}
                        onClick={() => {
                          startClockOnPractice();
                          setSource("libro");
                          setText(classic.text);
                          setSpoken(false);
                          setError("");
                          textRef.current?.focus();
                        }}
                      >
                        <span lang="en">{classic.title}</span>
                      </button>{" "}
                      <span className="field-hint">
                        {classic.author}, {classic.year}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="field-hint">Son obras de dominio público. El texto se copia aquí abajo: después pulsa «Explicar con Lemon».</p>
              </details>
            )}
            <label htmlFor="fragmento" className={styles.label}>
              Tu texto, en inglés
            </label>
            <textarea
              ref={textRef}
              id="fragmento"
              lang="en"
              className={`input ${styles.editor}`}
              rows={6}
              maxLength={MAX_FRAGMENT_LENGTH}
              spellCheck={false}
              value={text}
              readOnly={pending}
              aria-invalid={error ? true : undefined}
              aria-describedby="caracteres error-fragmento"
              onChange={(event) => {
                startClockOnPractice();
                setText(event.target.value);
                if (!event.target.value.trim()) setSpoken(false);
                setError("");
              }}
            />
            <p id="caracteres" className={styles.count}>
              {text.length} de {MAX_FRAGMENT_LENGTH} caracteres · Unas pocas líneas, no el texto entero
            </p>
            {microphone && (
              <>
                <div className={styles.mic}>
                  <MicButton
                    disabled={pending}
                    onStart={startClockOnPractice}
                    onText={addSpoken}
                    onError={(message) => setError(message ?? "")}
                  />
                </div>
                <p className="field-hint">
                  {spoken
                    ? "Lee lo que ha entendido la app y corrígelo si hace falta."
                    : "También puedes decirlo en voz alta: tu voz se envía para pasarla a texto y no se guarda."}
                </p>
              </>
            )}
            <p id="error-fragmento" role="alert" className="field-error">
              {error}
            </p>
            <div className={scenes.actions}>
              <button type="button" className="button button-primary" disabled={pending} onClick={decode}>
                <Icon name="search" size={18} />
                {pending ? "Lemon está leyendo tu texto…" : "Explicar con Lemon"}
              </button>
            </div>
            <p className="field-hint">Gasta una de tus respuestas de Lemon de hoy.</p>
          </>
        ) : (
          <>
            <blockquote lang="en" className={styles.fragment}>
              {DEMO_FRAGMENT}
            </blockquote>
            <div className={scenes.actions}>
              <button
                type="button"
                className="button button-primary"
                disabled={shown !== null}
                onClick={() =>
                  setShown({ decoded: DEMO_DECODED, fragment: DEMO_FRAGMENT, source: "cancion", demo: true })
                }
              >
                <Icon name="search" size={18} />
                Ver la explicación de ejemplo
              </button>
            </div>
          </>
        )}
      </section>

      {shown && (
        <DecodedView
          key={shown.fragment}
          {...shown}
          saved={saved}
          headingRef={resultRef}
          onAgain={explains ? again : undefined}
        />
      )}
    </div>
  );
}
