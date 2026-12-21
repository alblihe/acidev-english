"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type RefObject } from "react";

import { Icon } from "@/components/Icon";
import { ListenButtons } from "@/components/ListenButtons";
import { GAP, KIND_TITLES, speakable } from "@/lib/exercises/content";
import type { RoundItemView, RoundView } from "@/lib/exercises/service";
import type { Ficha } from "@/lib/levels/ficha";
import { startClockOnPractice } from "@/lib/practice-clock";
import { Gems } from "../../juegos/_components/Gems";
import { startJokeRoundAction } from "../../juegos/actions";
import { Celebration } from "../../_components/Celebration";
import { MapLink } from "../../mapa/_components/MapLink";
import { SceneRoundForm } from "../../expresiones/_components/SceneRoundForm";
import { answerAction, startTopicPracticeAction, type PracticeState } from "../actions";
import styles from "../practicar.module.css";
import { FichaView } from "./FichaView";
import { PackForm } from "./PackForm";

const LETTERS = ["A", "B", "C"];

const countRight = (items: RoundItemView[]) =>
  items.filter(({ result }) => result && result.chosenIndex === result.correctIndex).length;

/** Para poner una opción dentro de una frase, sin repetir el punto. */
const withoutDot = (option: string) => option.replace(/\.$/, "");

/** En estos retos las opciones están en español. */
const hasSpanishOptions = (item: RoundItemView) => item.kind === "significado" || item.kind === "broma";

/** La pregunta y el remate de una broma, con la clave resaltada. */
function Joke({ prompt }: { prompt: string }) {
  return prompt.split("\n").map((line) => (
    <span key={line} className={styles.jokeLine}>
      {line.split("*").map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))}{" "}
    </span>
  ));
}

/** La frase con el hueco resaltado, vacío o con la opción elegida. */
function Prompt({ item, filling }: { item: RoundItemView; filling?: string }) {
  if (item.kind === "broma") return <Joke prompt={item.prompt} />;
  if (item.kind !== "completar") return <>{item.prompt}</>;
  const [before, after] = item.prompt.split(GAP);
  return (
    <>
      {before}
      <span className={styles.gap}>{filling ?? <span className="visually-hidden">hueco</span>}</span>
      {after}
    </>
  );
}

export function ExerciseRound({ round, ficha = null }: { round: RoundView; ficha?: Ficha | null }) {
  const [items, setItems] = useState(round.items);
  const firstOpen = items.findIndex((item) => !item.result);
  const [index, setIndex] = useState(firstOpen === -1 ? items.length : firstOpen);
  const [choice, setChoice] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Al pasar de reto, el foco va al título para que se lea el nuevo.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [index]);

  if (index >= items.length) {
    return <Summary round={round} items={items} headingRef={headingRef} hasFicha={Boolean(ficha)} />;
  }

  const item = items[index];
  const result = item.result;
  const optionsLang = hasSpanishOptions(item) ? undefined : "en";
  const isGame = round.source === "juego";
  const answered = items.filter((row) => row.result).length;

  async function check() {
    if (choice === null) return;
    setPending(true);
    setError("");
    try {
      const answer = await answerAction(round.id, item.position, choice);
      if (!answer.ok) {
        setError(answer.error);
        return;
      }
      setItems((current) =>
        current.map((row, i) =>
          i === index
            ? {
                ...row,
                result: {
                  chosenIndex: choice,
                  correctIndex: answer.correctIndex,
                  explanation: answer.explanation,
                  feedback: answer.feedback,
                },
              }
            : row,
        ),
      );
    } catch {
      setError("No se ha podido comprobar. Revisa la conexión e inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  function next() {
    setChoice(null);
    setShowHint(false);
    setIndex(index + 1);
  }

  const correct = result && result.chosenIndex === result.correctIndex;
  // Se ve y se escucha la opción elegida; una vez comprobada, la correcta.
  const shownIndex = result ? result.correctIndex : choice;
  const shown = shownIndex === null ? undefined : item.options[shownIndex];
  const spoken = speakable(item, shown);

  return (
    <div className={styles.layout}>
      <section className={styles.card} aria-labelledby={`reto-${round.id}`}>
        <p className={styles.eyebrow}>
          {isGame ? "Broma" : "Reto"} {index + 1} de {items.length}
          {round.source !== "conversacion" && ` · ${round.topic}`}
        </p>
        <h1 id={`reto-${round.id}`} ref={headingRef} tabIndex={-1} className={styles.title}>
          {KIND_TITLES[item.kind]}
        </h1>
        {isGame ? (
          <Gems won={countRight(items)} total={items.length} />
        ) : (
          <div
            className={styles.progress}
            role="progressbar"
            aria-label="Retos contestados"
            aria-valuemin={0}
            aria-valuemax={items.length}
            aria-valuenow={answered}
          >
            <span style={{ width: `${(answered / items.length) * 100}%` }} />
          </div>
        )}

        {ficha && <FichaButton ficha={ficha} topic={round.topic} />}

        {round.isAi && index === 0 && (
          <p className={styles.demo}>
            <strong>Preparados por Lemon, una inteligencia artificial.</strong> Puede equivocarse: si un reto no te
            cuadra, pregúntalo.
          </p>
        )}
        {round.isDemo && index === 0 && (
          <p className={styles.demo}>
            <strong>Retos de ejemplo.</strong> No son sobre tu conversación: Lemon todavía no puede prepararlos.
          </p>
        )}

        {item.context && <p className={styles.context}>{item.context}</p>}

        {/* Fuera del fieldset: se puede escuchar también después de contestar.
            Se ve lo mismo que se oye: con la respuesta elegida y, al comprobar, la correcta. */}
        <div className={styles.english}>
          <div className={styles.englishText}>
            <p lang="en">
              <Prompt item={item} filling={shown} />
            </p>
            {shown && (item.kind === "respuesta" || item.kind === "equivale") && (
              <p lang="en" className={styles.answerLine}>
                <span className="visually-hidden">{result ? "Respuesta correcta: " : "Tu respuesta: "}</span>
                {shown}
              </p>
            )}
          </div>
          <ListenButtons key={spoken} text={spoken} className={styles.listen} />
        </div>

        <fieldset className={styles.fieldset} disabled={Boolean(result) || pending}>
          <legend className="visually-hidden">Elige una opción</legend>

          <div className={styles.options}>
            {item.options.map((option, i) => {
              const isRight = result?.correctIndex === i;
              const isWrongChoice = result && result.chosenIndex === i && !isRight;
              return (
                <label
                  key={`${item.position}-${i}`}
                  className={`${styles.option} ${isRight ? styles.right : ""} ${isWrongChoice ? styles.wrong : ""}`}
                >
                  <input
                    type="radio"
                    name={`reto-${round.id}-${item.position}`}
                    checked={result ? result.chosenIndex === i : choice === i}
                    onChange={() => {
                      startClockOnPractice();
                      setChoice(i);
                    }}
                  />
                  <span className={styles.letter} aria-hidden="true">
                    {LETTERS[i]}
                  </span>
                  <span lang={optionsLang}>{option}</span>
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

        {item.hint && !result && (
          <div className={styles.hintBox}>
            <button
              type="button"
              className="button button-secondary button-small"
              aria-expanded={showHint}
              onClick={() => setShowHint(!showHint)}
            >
              <Icon name="spark" size={18} />
              Ayuda en español
            </button>
            {showHint && <p className={styles.hint}>{item.hint}</p>}
          </div>
        )}

        {error && (
          <div role="alert" className="alert alert-error">
            {error}
          </div>
        )}

        <div role="status">
          {result && (
            <div className={`${styles.feedback} ${correct ? styles.feedbackRight : styles.feedbackWrong}`}>
              <p className={styles.feedbackTitle}>{correct ? "¡Muy bien!" : "Casi. ¡Sigue así!"}</p>
              {!correct && (
                <>
                  <p>
                    Has elegido <strong lang={optionsLang}>{withoutDot(item.options[result.chosenIndex])}</strong>
                    {result.feedback ? `: ${result.feedback}` : "."}
                  </p>
                  <p>
                    La correcta es <strong lang={optionsLang}>{withoutDot(item.options[result.correctIndex])}</strong>.
                  </p>
                </>
              )}
              <p className={styles.rule}>{result.explanation}</p>
            </div>
          )}
        </div>

        <div className={styles.actions}>
          {result ? (
            <button type="button" className="button button-primary" onClick={next}>
              {index + 1 === items.length ? "Ver el resultado" : isGame ? "Siguiente broma" : "Siguiente reto"}
              <Icon name="arrow" size={18} />
            </button>
          ) : (
            <button
              type="button"
              className="button button-primary"
              disabled={choice === null || pending}
              onClick={check}
            >
              <Icon name="check" size={18} />
              {pending ? "Comprobando…" : "Comprobar respuesta"}
            </button>
          )}
        </div>
      </section>

      <aside className={styles.companion} aria-label="Lemon">
        <Image src="/mascota/lemon.png" alt="" width={96} height={95} />
        <span className="pixel-badge" data-tone="cyan">
          Lemon dice
        </span>
        <p>¡No pasa nada si dudas! Prueba una opción: aprender también es explorar.</p>
      </aside>
    </div>
  );
}

function Summary({
  round,
  items,
  headingRef,
  hasFicha,
}: {
  round: RoundView;
  items: RoundItemView[];
  headingRef: RefObject<HTMLHeadingElement | null>;
  hasFicha: boolean;
}) {
  const right = countRight(items);
  const message =
    right === items.length
      ? "¡Perfecto! Lo tienes dominado."
      : right >= items.length / 2
        ? `¡Buen trabajo! Repasa ${round.source === "juego" ? "las" : "los"} que has fallado.`
        : "Cada reto te ayuda a aprender. Repasa las explicaciones y vuelve a intentarlo.";

  return (
    <div className={styles.summary}>
      <section className={styles.card} aria-labelledby={`resultado-${round.id}`}>
        <p className={styles.eyebrow}>
          {round.source === "conversacion"
            ? round.topic
            : `${{ tema: "Tema:", escena: "Escena:", nivel: "Nivel", juego: "Entiende la broma:" }[round.source]} ${round.topic}`}
        </p>
        <h1 id={`resultado-${round.id}`} ref={headingRef} tabIndex={-1} className={styles.title}>
          {round.source === "juego" ? "Ronda terminada" : "Retos completados"}
        </h1>
        {round.source === "juego" && <Gems won={right} total={items.length} />}
        <div className={styles.score}>
          <Image src="/mascota/lemon.png" alt="" width={80} height={79} />
          <p>
            <strong>
              {right} de {items.length}
            </strong>{" "}
            aciertos. {message}
          </p>
        </div>
        {round.isDemo && <p className={styles.demo}>Eran retos de ejemplo, no sobre tu conversación.</p>}

        <h2 className={styles.subtitle}>Repasa {round.source === "juego" ? "las bromas" : "los retos"}</h2>
        <ol className={styles.review}>
          {items.map((item) => {
            const result = item.result!;
            const ok = result.chosenIndex === result.correctIndex;
            const lang = hasSpanishOptions(item) ? undefined : "en";
            return (
              <li key={item.position} className={ok ? styles.reviewRight : styles.reviewWrong}>
                <p className={styles.reviewHead}>
                  <span className={styles.badge}>{ok ? "Acertado" : "Para repasar"}</span>
                  <span lang="en">
                    <Prompt item={item} />
                  </span>
                </p>
                <p>
                  Respuesta: <strong lang={lang}>{item.options[result.correctIndex]}</strong>
                  {!ok && (
                    <>
                      {" "}
                      · Elegiste: <span lang={lang}>{item.options[result.chosenIndex]}</span>
                    </>
                  )}
                </p>
                {!ok && result.feedback && <p>{result.feedback}</p>}
                <p className={styles.reviewExplanation}>{result.explanation}</p>
              </li>
            );
          })}
        </ol>

        <div className={styles.actions}>
          {round.source === "escena" ? (
            <>
              <Link href={`/expresiones/${round.scene}`} className="button button-primary">
                <Icon name="play" size={18} />
                Volver a la escena
              </Link>
              <SceneRoundForm slug={round.scene!} label="Repetir los retos" secondary />
              <Link href="/expresiones" className="button button-secondary">
                <Icon name="spark" size={18} />
                Elegir otra escena
              </Link>
            </>
          ) : round.source === "juego" ? (
            <>
              <Link href="/juegos" className="button button-primary">
                <Icon name="game" size={18} />
                Elegir otra ronda
              </Link>
              <PackForm slug={round.scene!} label="Repetir la ronda" start={startJokeRoundAction} />
            </>
          ) : round.source === "nivel" ? (
            <>
              <Link href="/practicar#niveles" className="button button-primary">
                <Icon name="level" size={18} />
                Elegir otros retos
              </Link>
              <PackForm slug={round.scene!} label="Repetir los retos" />
              {hasFicha && (
                <Link href={`/practicar/ficha/${round.scene}`} className="button button-secondary">
                  <Icon name="doc" size={18} />
                  Repasa la ficha
                </Link>
              )}
            </>
          ) : round.source === "tema" ? (
            <>
              <AnotherRound topic={round.topic} size={items.length} />
              <Link href="/practicar" className="button button-secondary">
                <Icon name="edit" size={18} />
                Cambiar de tema
              </Link>
            </>
          ) : (
            <>
              <Link href={`/conversaciones/${round.conversationId}`} className="button button-primary">
                <Icon name="chat" size={18} />
                Seguir con la conversación
              </Link>
              <Link href="/" className="button button-secondary">
                <Icon name="home" size={18} />
                Terminar por hoy
              </Link>
            </>
          )}
          {round.scene && <MapLink />}
          <Celebration onRequest />
        </div>
      </section>
    </div>
  );
}

/** Nuevas preguntas sobre el mismo tema, útil para preparar un examen. */
function AnotherRound({ topic, size }: { topic: string; size: number }) {
  const [state, action, pending] = useActionState<PracticeState, FormData>(startTopicPracticeAction, {});
  return (
    <form action={action} className={styles.inlineForm}>
      <input type="hidden" name="tema" value={topic} />
      <input type="hidden" name="retos" value={size} />
      <button type="submit" className="button button-primary" disabled={pending}>
        <Icon name="refresh" size={18} />
        {pending ? "Lemon está preparando los retos…" : "Otra ronda del mismo tema"}
      </button>
      {state.error && (
        <p role="alert" className="alert alert-error">
          {state.error}
        </p>
      )}
    </form>
  );
}

/** «Ficha del tema»: se consulta sin salir de la ronda ni perder lo que llevas (D-056). */
function FichaButton({ ficha, topic }: { ficha: Ficha; topic: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const title = topic.split(": ").at(-1);
  return (
    <>
      <button
        type="button"
        className={`button button-secondary button-small ${styles.fichaButton}`}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        <Icon name="doc" size={18} />
        Ficha del tema
      </button>
      <dialog ref={dialogRef} className={styles.fichaDialog} aria-labelledby="ficha-titulo">
        <div className={styles.fichaDialogHead}>
          <h2 id="ficha-titulo">Ficha: {title}</h2>
          <button type="button" className="link-button" onClick={() => dialogRef.current?.close()}>
            Cerrar
          </button>
        </div>
        <FichaView ficha={ficha} level={3} />
        <button type="button" className="button button-primary" onClick={() => dialogRef.current?.close()}>
          Volver a los retos
        </button>
      </dialog>
    </>
  );
}
