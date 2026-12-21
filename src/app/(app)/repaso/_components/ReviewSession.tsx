"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/Icon";
import { ListenButtons } from "@/components/ListenButtons";
import { GAP } from "@/lib/exercises/content";
import type { ReviewQuestion } from "@/lib/review/service";
import { startClockOnPractice } from "@/lib/practice-clock";
import styles from "../../practicar/practicar.module.css";
import { answerReviewAction } from "../actions";

const LETTERS = ["A", "B", "C"];

type Result = { correct: boolean; correctIndex: number | null; explanation: string; nextDays: number; chosen: number };

const when = (days: number) => (days === 1 ? "mañana" : `dentro de ${days} días`);

/** Lo que se lee en voz alta: en «completar», con la opción que se ve en el hueco. */
function spoken(question: ReviewQuestion, filling?: string) {
  if (question.kind !== "reto" || !question.prompt.includes(GAP)) return question.prompt;
  return question.prompt.replace(GAP, () => filling ?? "…");
}

function Prompt({ text, filling }: { text: string; filling?: string }) {
  if (!text.includes(GAP)) return <>{text}</>;
  const [before, after] = text.split(GAP);
  return (
    <>
      {before}
      <span className={styles.gap}>{filling ?? <span className="visually-hidden">hueco</span>}</span>
      {after}
    </>
  );
}

/** El repaso de hoy, de uno en uno (D-058). */
export function ReviewSession({ questions, more }: { questions: ReviewQuestion[]; more: number }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [right, setRight] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const router = useRouter();

  // Al pasar de uno a otro, el foco va al título para que se lea el nuevo.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [index]);

  if (index >= questions.length) {
    return (
      <section className={styles.card} aria-labelledby="repaso-hecho">
        <p className={styles.eyebrow}>Repaso de hoy</p>
        <h2 id="repaso-hecho" ref={headingRef} tabIndex={-1} className={styles.title}>
          ¡Repaso hecho!
        </h2>
        <p>
          Has acertado {right} de {questions.length}. Lo que has acertado vuelve más adelante; lo que no, mañana.
        </p>
        <div className={styles.actions}>
          {more > 0 ? (
            // La página trae los siguientes y, con otra `key`, el repaso empieza de nuevo.
            <button type="button" className="button button-primary" onClick={() => router.refresh()}>
              <Icon name="refresh" size={18} />
              Seguir repasando ({more} más)
            </button>
          ) : (
            <Link href="/" className="button button-primary">
              <Icon name="home" size={18} />
              Volver a Inicio
            </Link>
          )}
          <Link href="/mapa" className="button button-secondary">
            <Icon name="map" size={18} />
            Ir al mapa
          </Link>
        </div>
      </section>
    );
  }

  const question = questions[index];
  const shown =
    question.kind === "expresion"
      ? undefined
      : result?.correctIndex != null
        ? question.options[result.correctIndex]
        : choice === null
          ? undefined
          : question.options[choice];

  async function answer(value: number) {
    startClockOnPractice();
    setPending(true);
    setError("");
    try {
      const reply = await answerReviewAction(question.id, value);
      if (!reply.ok) {
        setError(reply.error);
        return;
      }
      setResult({ ...reply, chosen: value });
      if (reply.correct) setRight((count) => count + 1);
    } catch {
      setError("No se ha podido comprobar. Revisa la conexión e inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  function next() {
    setChoice(null);
    setRevealed(false);
    setResult(null);
    setIndex(index + 1);
  }

  return (
    <section className={styles.card} aria-labelledby="repaso-titulo">
      <p className={styles.eyebrow}>
        Repaso {index + 1} de {questions.length}
      </p>
      <h2 id="repaso-titulo" ref={headingRef} tabIndex={-1} className={styles.title}>
        {question.title}
      </h2>
      <div
        className={styles.progress}
        role="progressbar"
        aria-label="Repasados"
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index + (result ? 1 : 0)}
      >
        <span style={{ width: `${((index + (result ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      {question.kind !== "expresion" && question.context && <p className={styles.context}>{question.context}</p>}

      <div className={styles.english}>
        <div className={styles.englishText}>
          <p lang="en">
            <Prompt text={question.prompt} filling={shown} />
          </p>
        </div>
        <ListenButtons key={spoken(question, shown)} text={spoken(question, shown)} className={styles.listen} />
      </div>

      {question.kind === "expresion" ? (
        <>
          {revealed ? (
            <div className={styles.feedback}>
              <p>
                <strong>Significa:</strong> {question.meaning}
              </p>
              {question.usage && <p>{question.usage}</p>}
              {question.examples.map((example) => (
                <p key={example.en}>
                  <span lang="en">{example.en}</span> ({example.es})
                </p>
              ))}
            </div>
          ) : (
            <p>Piensa qué significa y cuándo se usa. Después, compruébalo.</p>
          )}
        </>
      ) : (
        <fieldset className={styles.fieldset} disabled={Boolean(result) || pending}>
          <legend className="visually-hidden">Elige una opción</legend>
          <div className={styles.options}>
            {question.options.map((option, i) => {
              const isRight = result?.correctIndex === i;
              const isWrongChoice = result && result.chosen === i && !isRight;
              return (
                <label
                  key={`${question.id}-${i}`}
                  className={`${styles.option} ${isRight ? styles.right : ""} ${isWrongChoice ? styles.wrong : ""}`}
                >
                  <input
                    type="radio"
                    name={`repaso-${question.id}`}
                    checked={result ? result.chosen === i : choice === i}
                    onChange={() => setChoice(i)}
                  />
                  <span className={styles.letter} aria-hidden="true">
                    {LETTERS[i]}
                  </span>
                  <span lang={question.optionsInEnglish ? "en" : undefined}>{option}</span>
                  {isRight && (
                    <span className={styles.mark}>
                      <Icon name="check" size={18} /> Correcta
                    </span>
                  )}
                  {isWrongChoice && (
                    <span className={styles.mark}>
                      <Icon name="close" size={18} /> Tu respuesta
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {error && (
        <div role="alert" className="alert alert-error">
          {error}
        </div>
      )}

      <div role="status">
        {result && (
          <div className={`${styles.feedback} ${result.correct ? styles.feedbackRight : styles.feedbackWrong}`}>
            <p className={styles.feedbackTitle}>{result.correct ? "¡Lo recuerdas!" : "Casi. Lo repasamos mañana."}</p>
            {question.kind !== "expresion" && <p className={styles.rule}>{result.explanation}</p>}
            <p>Vuelve {when(result.nextDays)}.</p>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        {result ? (
          <button type="button" className="button button-primary" onClick={next}>
            {index + 1 === questions.length ? "Terminar" : "Siguiente"}
            <Icon name="arrow" size={18} />
          </button>
        ) : question.kind === "expresion" ? (
          revealed ? (
            <>
              <button type="button" className="button button-primary" disabled={pending} onClick={() => answer(1)}>
                <Icon name="check" size={18} />
                La sabía
              </button>
              <button type="button" className="button button-secondary" disabled={pending} onClick={() => answer(0)}>
                No la sabía
              </button>
            </>
          ) : (
            <button type="button" className="button button-primary" onClick={() => setRevealed(true)}>
              Ver el significado
            </button>
          )
        ) : (
          <button
            type="button"
            className="button button-primary"
            disabled={choice === null || pending}
            onClick={() => choice !== null && answer(choice)}
          >
            <Icon name="check" size={18} />
            {pending ? "Comprobando…" : "Comprobar respuesta"}
          </button>
        )}
      </div>
    </section>
  );
}
