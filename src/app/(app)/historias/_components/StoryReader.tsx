"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { MissingVoiceHint } from "@/components/ListenButtons";
import { startClockOnPractice } from "@/lib/practice-clock";
import type { StoryView } from "@/lib/stories/content";
import { useSceneAudio } from "../../expresiones/_components/useSceneAudio";
import scenes from "../../expresiones/expresiones.module.css";
import { Gems } from "../../juegos/_components/Gems";
import games from "../../juegos/juegos.module.css";
import listening from "../../listening/listening.module.css";
import { Celebration } from "../../_components/Celebration";
import { checkStoryAction, finishStoryAction } from "../actions";
import styles from "../historias.module.css";

const VOICE_URL = "/api/voz/listening";

type Feedback = { ok: boolean; right: string; why: string };

/** La historia avanza frase a frase; las preguntas salen por el camino y se corrigen al momento (D-065). */
export function StoryReader({
  story,
  naturalVoice,
  student,
}: {
  story: StoryView;
  naturalVoice: boolean;
  student: boolean;
}) {
  const { slug, cast, names, lines, checks } = story;
  const audio = useSceneAudio(story, naturalVoice, VOICE_URL);
  const [shown, setShown] = useState(0);
  const [aloud, setAloud] = useState(true);
  const [translated, setTranslated] = useState(false);
  const [choices, setChoices] = useState<(number | null)[]>(() =>
    checks.map(() => null),
  );
  const [feedback, setFeedback] = useState<(Feedback | null)[]>(() =>
    checks.map(() => null),
  );
  const [saved, setSaved] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const focusRef = useRef<HTMLElement | null>(null);
  const [focusKey, setFocusKey] = useState("");

  // Cada pregunta, su corrección y el final se llevan el foco.
  useEffect(() => {
    if (focusKey) focusRef.current?.focus();
  }, [focusKey]);

  const finished = saved !== null;
  // La pregunta que toca, si la frase que se acaba de leer lleva una sin contestar.
  const open = checks.findIndex(
    ({ after }, i) => after < shown && feedback[i] === null,
  );
  const atEnd = shown === lines.length && open === -1;

  function reveal(index: number) {
    setShown(index + 1);
    if (index === 0) startClockOnPractice();
    if (aloud && audio.canListen) void audio.play(index, index);
    if (checks.some(({ after }, i) => after === index && feedback[i] === null))
      setFocusKey(`q${index}`);
  }

  function restart() {
    audio.stop();
    setShown(0);
    setChoices(checks.map(() => null));
    setFeedback(checks.map(() => null));
    setSaved(null);
    setFailed(false);
    setFocusKey("");
  }

  function check(index: number) {
    const choice = choices[index];
    if (choice === null) return;
    startTransition(async () => {
      let result: Feedback | null = null;
      try {
        result = await checkStoryAction(slug, index, choice);
      } catch {
        // Sin conexión: la respuesta sigue marcada.
      }
      setFailed(!result);
      if (result) {
        setFeedback(feedback.with(index, result));
        setFocusKey(`f${index}`);
      }
    });
  }

  function finish() {
    audio.stop();
    startTransition(async () => {
      let next: boolean | null = null;
      try {
        next = await finishStoryAction(slug, choices.map(Number));
      } catch {
        // Sin conexión: se puede volver a intentar.
      }
      setFailed(next === null);
      if (next !== null) {
        setSaved(next);
        setFocusKey(`fin${Date.now()}`);
      }
    });
  }

  const right = feedback.filter((item) => item?.ok).length;
  const last = shown > 0 ? lines[shown - 1] : null;

  return (
    <div className={listening.page}>
      <section className={listening.card} aria-labelledby="historia">
        <h2 id="historia" className="visually-hidden">
          La historia
        </h2>
        <div className={scenes.controls}>
          {audio.canListen && (
            <button
              type="button"
              className="button button-secondary"
              aria-pressed={aloud}
              onClick={() => setAloud(!aloud)}
            >
              <Icon name={aloud ? "check" : "headphones"} size={18} />
              Leer en voz alta
            </button>
          )}
          <button
            type="button"
            className="button button-secondary"
            aria-pressed={translated}
            onClick={() => setTranslated(!translated)}
          >
            <Icon name={translated ? "check" : "doc"} size={18} />
            Ver la traducción
          </button>
        </div>
        {audio.missingVoice && <MissingVoiceHint />}
        <p
          role="status"
          className={audio.notice ? "field-hint" : "visually-hidden"}
        >
          {audio.notice}
        </p>
        {/* Lo que se acaba de leer, para los lectores de pantalla. */}
        <p role="status" className="visually-hidden">
          {last && `${names[last[0]]}: ${last[1]}`}
        </p>

        {shown === 0 ? (
          <div className={styles.start}>
            <p>
              Lee cada frase y pulsa «Continuar». Hay {checks.length} preguntas
              por el camino: contesta y mira si aciertas.
            </p>
            {student && (
              <p className="field-hint">Tu tutor puede ver tus aciertos.</p>
            )}
            <button
              type="button"
              className="button button-primary"
              onClick={() => reveal(0)}
            >
              <Icon name="play" size={18} />
              Empezar la historia
            </button>
          </div>
        ) : (
          <ol
            className={`${scenes.lines} ${styles.lines}`}
            aria-label="Historia"
          >
            {lines.slice(0, shown).map(([speaker, english, spanish], index) => {
              const active = audio.playing?.index === index;
              const q = checks.findIndex(({ after }) => after === index);
              return [
                <li
                  key={index}
                  data-speaker={speaker}
                  data-active={active || undefined}
                >
                  <Avatar id={cast[speaker]} size={56} />
                  <div className={scenes.bubble}>
                    <p className={scenes.speaker}>{names[speaker]}</p>
                    <p lang="en" className={scenes.english}>
                      {english}
                    </p>
                    {translated && <p className={scenes.spanish}>{spanish}</p>}
                  </div>
                  {audio.canListen && (
                    <button
                      type="button"
                      className={scenes.lineButton}
                      aria-label={active ? "Parar" : `Escuchar: ${english}`}
                      onClick={() =>
                        active ? audio.stop() : audio.play(index, index)
                      }
                    >
                      <Icon name={active ? "stop" : "play"} size={20} />
                    </button>
                  )}
                </li>,
                q >= 0 && (
                  <li key={`q${index}`} className={styles.check}>
                    <Question
                      number={q + 1}
                      total={checks.length}
                      check={checks[q]}
                      choice={choices[q]}
                      feedback={feedback[q]}
                      pending={pending}
                      onChoose={(value) => setChoices(choices.with(q, value))}
                      onCheck={() => check(q)}
                      focusRef={focusKey === `q${index}` ? focusRef : null}
                      feedbackRef={focusKey === `f${q}` ? focusRef : null}
                    />
                  </li>
                ),
              ];
            })}
          </ol>
        )}

        {failed && (
          <div role="alert" className="alert alert-error">
            <p>
              No se ha podido corregir. Tu respuesta sigue aquí: inténtalo otra
              vez.
            </p>
          </div>
        )}

        {shown > 0 && !finished && open === -1 && (
          <div className={games.actions}>
            {atEnd ? (
              <button
                type="button"
                className="button button-primary"
                disabled={pending}
                onClick={finish}
              >
                <Icon name="check" size={18} />
                {pending ? "Guardando…" : "Terminar la historia"}
              </button>
            ) : (
              <button
                type="button"
                className="button button-primary"
                onClick={() => reveal(shown)}
              >
                <Icon name="arrow" size={18} />
                Continuar
              </button>
            )}
            <p className="field-hint">
              Frase {shown} de {lines.length}
            </p>
          </div>
        )}
      </section>

      {finished && (
        <section className={listening.card} aria-labelledby="final">
          <h2
            id="final"
            ref={(node) => void (focusRef.current = node)}
            tabIndex={-1}
          >
            ¡Fin!
          </h2>
          <Gems won={right} total={checks.length} />
          <p>
            <strong>
              {right} de {checks.length}
            </strong>
            .{" "}
            {right === checks.length
              ? "¡Lo has entendido todo!"
              : "Puedes leerla otra vez con la traducción."}
          </p>
          {saved ? (
            <p role="status" className="field-hint">
              Resultado guardado. En un mismo día, cada historia solo suma
              puntos la primera vez.
            </p>
          ) : (
            <div role="alert" className="alert alert-error">
              <p>
                No se ha podido guardar el resultado.{" "}
                <button
                  type="button"
                  className="link-button"
                  disabled={pending}
                  onClick={finish}
                >
                  Guardar otra vez
                </button>
              </p>
            </div>
          )}
          <div className={games.actions}>
            <button
              type="button"
              className="button button-primary"
              onClick={restart}
            >
              <Icon name="refresh" size={18} />
              Leerla otra vez
            </button>
            <Link href="/historias" className="button button-secondary">
              <Icon name="book" size={18} />
              Todas las historias
            </Link>
            <Celebration onRequest />
          </div>
        </section>
      )}
    </div>
  );
}

function Question({
  number,
  total,
  check,
  choice,
  feedback,
  pending,
  onChoose,
  onCheck,
  focusRef,
  feedbackRef,
}: {
  number: number;
  total: number;
  check: StoryView["checks"][number];
  choice: number | null;
  feedback: Feedback | null;
  pending: boolean;
  onChoose: (value: number) => void;
  onCheck: () => void;
  focusRef: React.RefObject<HTMLElement | null> | null;
  feedbackRef: React.RefObject<HTMLElement | null> | null;
}) {
  const id = `pregunta-${number}`;
  return (
    <div
      className={styles.question}
      data-ok={feedback?.ok || undefined}
      data-done={feedback ? true : undefined}
    >
      <h3
        id={id}
        ref={focusRef ? (node) => void (focusRef.current = node) : undefined}
        tabIndex={-1}
      >
        Pregunta {number} de {total}
      </h3>
      <fieldset
        className={listening.question}
        aria-describedby={id}
        disabled={feedback !== null}
      >
        <legend>
          <span lang="en">{check.en}</span>
          {check.es && <small>{check.es}</small>}
        </legend>
        <div className={scenes.choices}>
          {check.options.map((option, value) => (
            <label key={option} className={scenes.choice}>
              <input
                type="radio"
                name={id}
                checked={choice === value}
                onChange={() => onChoose(value)}
              />
              <span lang="en">{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {feedback ? (
        <div
          className={styles.feedback}
          ref={
            feedbackRef
              ? (node) => void (feedbackRef.current = node)
              : undefined
          }
          tabIndex={-1}
        >
          <p className={styles.state}>{feedback.ok ? "¡Bien!" : "Casi"}</p>
          {!feedback.ok && (
            <p>
              Era: <strong lang="en">{feedback.right}</strong>
            </p>
          )}
          <p>{feedback.why}</p>
        </div>
      ) : (
        <button
          type="button"
          className="button button-primary"
          disabled={choice === null || pending}
          onClick={onCheck}
        >
          <Icon name="check" size={18} />
          {pending ? "Comprobando…" : "Comprobar"}
        </button>
      )}
    </div>
  );
}
