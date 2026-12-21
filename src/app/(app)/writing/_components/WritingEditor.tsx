"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import { Icon } from "@/components/Icon";
import { startClockOnPractice } from "@/lib/practice-clock";
import type { WritingModel } from "@/lib/writing/content";
import { countWords, MAX_WRITING_LENGTH, MAX_WRITING_TOPIC, wordsError } from "@/lib/writing/words";
import { Celebration } from "../../_components/Celebration";
import { MapLink } from "../../mapa/_components/MapLink";
import { MicButton } from "../../conversaciones/_components/MicButton";
import scenes from "../../expresiones/expresiones.module.css";
import { correctWritingAction, finishWritingAction } from "../actions";
import styles from "../writing.module.css";
import { ModelText } from "./ModelText";

/** Escribir y terminar: con la corrección de Lemon o, sin ella, con una lista de repaso y el ejemplo. */
export function WritingEditor({
  slug,
  words: range,
  start,
  corrects,
  free,
  microphone,
  checklist,
  notice,
}: {
  slug: string;
  words: [number, number];
  /** El texto de partida, al mejorar uno anterior. */
  start: { text: string; topic: string };
  corrects: boolean;
  /** Texto libre: con un tema propio, si quiere. */
  free: boolean;
  /** Puede dictar (D-031). */
  microphone: boolean;
  checklist: string[];
  notice: ReactNode;
}) {
  const router = useRouter();
  const [text, setText] = useState(start.text);
  const [topic, setTopic] = useState(start.topic);
  const [spoken, setSpoken] = useState(false);
  const [error, setError] = useState("");
  const [model, setModel] = useState<WritingModel | null>(null);
  const [pending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const modelRef = useRef<HTMLHeadingElement>(null);
  const words = countWords(text);
  const unsaved = text.trim() !== "" && text !== start.text && !sent;

  // Cerrar o recargar la pestaña perdería el texto: el navegador pregunta antes.
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  useEffect(() => {
    if (model) modelRef.current?.focus();
  }, [model]);

  function fail(message: string) {
    setError(message);
    textRef.current?.focus();
  }

  /** Lo dictado va al final, separado de lo que ya había. */
  function addSpoken(said: string) {
    setText((current) => (current.trim() ? `${current.trimEnd()} ${said}` : said).slice(0, MAX_WRITING_LENGTH));
    setSpoken(true);
    setSent(false);
    textRef.current?.focus();
  }

  function finish() {
    const problem = wordsError(range, words);
    if (problem) return fail(problem);
    setError("");
    startTransition(async () => {
      try {
        if (corrects) {
          const result = await correctWritingAction(slug, text, { spoken, topic });
          if (!result.ok) return fail(result.error);
          setSent(true);
          router.push(`/writing/texto/${result.id}`);
        } else {
          const next = await finishWritingAction(slug, words);
          if (!next) return fail("No se ha podido terminar la tarea. Recarga la página.");
          setModel(next);
        }
      } catch {
        fail("No hay conexión. Tu texto sigue aquí: inténtalo otra vez.");
      }
    });
  }

  return (
    <>
      <section className={scenes.card} aria-labelledby="escribe">
        <h2 id="escribe">
          <label htmlFor="texto">Tu texto, en inglés</label>
        </h2>
        {notice}
        {free && corrects && (
          <div className={`field ${styles.topic}`}>
            <label htmlFor="tema">¿De qué va? (opcional)</label>
            <input
              id="tema"
              className="input"
              maxLength={MAX_WRITING_TOPIC}
              value={topic}
              readOnly={pending}
              onChange={(event) => setTopic(event.target.value)}
            />
          </div>
        )}
        <textarea
          ref={textRef}
          id="texto"
          lang="en"
          className={`input ${styles.editor}`}
          rows={range[1] > 100 ? 16 : range[1] > 30 ? 9 : 6}
          maxLength={MAX_WRITING_LENGTH}
          spellCheck={false}
          autoCorrect="off"
          value={text}
          readOnly={pending}
          aria-invalid={error ? true : undefined}
          aria-describedby="palabras error-texto"
          onChange={(event) => {
            startClockOnPractice();
            setText(event.target.value);
            if (!event.target.value.trim()) setSpoken(false);
            setError("");
            setSent(false);
          }}
        />
        <p id="palabras" className={styles.count} data-ok={(words >= range[0] && words <= range[1]) || undefined}>
          <strong>
            {words} {words === 1 ? "palabra" : "palabras"}
          </strong>{" "}
          · Recomendado: de {range[0]} a {range[1]}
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
                ? "Lee lo que ha entendido la app y corrígelo si hace falta. Puedes seguir hablando o escribiendo."
                : "También puedes decirlo en voz alta, de minuto en minuto: tu voz se envía para pasarla a texto y no se guarda."}
            </p>
          </>
        )}

        <details className={styles.help}>
          <summary>Antes de terminar, repasa</summary>
          <Checklist items={checklist} />
        </details>

        <p id="error-texto" role="alert" className="field-error">
          {error}
        </p>
        <div className={scenes.actions}>
          <button type="button" className="button button-primary" disabled={pending} onClick={finish}>
            <Icon name="check" size={18} />
            {corrects
              ? pending
                ? "Lemon está leyendo tu texto…"
                : "Pedir a Lemon que lo corrija"
              : pending
                ? "Un momento…"
                : "He terminado"}
          </button>
        </div>
        {corrects && <p className="field-hint">Gasta una de tus respuestas de Lemon de hoy.</p>}
      </section>

      {model && (
        <section className={scenes.card} aria-labelledby="ejemplo">
          <h2 id="ejemplo" ref={modelRef} tabIndex={-1} className={styles.heading}>
            {model.model ? "¡Tarea hecha! Compara tu texto" : "¡Tarea hecha!"}
          </h2>
          <p>
            Repasa tu texto con la lista{model.model && " y míralo junto al ejemplo"}. Puedes cambiarlo ahí arriba las
            veces que quieras.
          </p>
          <Checklist items={checklist} />
          {model.model && <ModelText {...model} />}
          <div className={scenes.actions}>
            <MapLink />
            <Celebration onRequest />
          </div>
        </section>
      )}
    </>
  );
}

function Checklist({ items }: { items: string[] }) {
  return (
    <ul className={styles.checklist}>
      {items.map((item) => (
        <li key={item}>
          <label>
            <input type="checkbox" />
            <span>{item}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}
