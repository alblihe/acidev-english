"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";

import { Icon } from "@/components/Icon";
import { MissingVoiceHint } from "@/components/ListenButtons";
import type { ListeningReview, ListeningView } from "@/lib/listening/content";
import { startClockOnPractice } from "@/lib/practice-clock";
import { ScenePlayer } from "../../expresiones/_components/ScenePlayer";
import { useSceneAudio } from "../../expresiones/_components/useSceneAudio";
import scenes from "../../expresiones/expresiones.module.css";
import { Gems } from "../../juegos/_components/Gems";
import games from "../../juegos/juegos.module.css";
import { Celebration } from "../../_components/Celebration";
import { MapLink } from "../../mapa/_components/MapLink";
import { correctListeningAction } from "../actions";
import styles from "../listening.module.css";

const VOICE_URL = "/api/voz/listening";
/** En los exámenes oficiales, cada audio suena dos veces. */
const EXAM_PLAYS = 2;

/** Escuchar, contestar las cuatro preguntas y ver la corrección con el texto del audio. */
export function ListeningTest({
  listening,
  names,
  naturalVoice,
  student,
}: {
  listening: ListeningView;
  names: [string, string];
  naturalVoice: boolean;
  student: boolean;
}) {
  const { slug, cast, lines, questions } = listening;
  const audio = useSceneAudio(listening, naturalVoice, VOICE_URL);
  const [mode, setMode] = useState<"practica" | "examen" | null>(null);
  const [slow, setSlow] = useState(false);
  const [plays, setPlays] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const [result, setResult] = useState<{ review: ListeningReview; saved: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Al cambiar de pantalla, el foco va al título.
  useEffect(() => {
    if (mode) headingRef.current?.focus();
  }, [mode, result?.review]);

  const exam = mode === "examen";

  function start(next: typeof mode) {
    audio.stop();
    setMode(next);
    setSlow(false);
    setPlays(0);
    setAnswers(questions.map(() => null));
    setResult(null);
    setFailed(false);
    if (next) startClockOnPractice();
  }

  async function listen() {
    // Solo cuenta si ha sonado entero: un fallo de la voz no gasta una escucha.
    if (await audio.play(0, lines.length - 1, !exam && slow)) setPlays((count) => count + 1);
  }

  function send() {
    audio.stop();
    startTransition(async () => {
      let next: typeof result = null;
      try {
        next = await correctListeningAction(slug, answers.map(Number), exam);
      } catch {
        // Sin conexión: las respuestas siguen en la pantalla.
      }
      setFailed(!next);
      // Al reintentar el guardado se conserva la misma corrección, para no mover el foco.
      if (next) setResult((previous) => ({ saved: next.saved, review: previous?.review ?? next.review }));
    });
  }

  if (!mode) {
    return (
      <section className={`${styles.page} ${styles.card}`} aria-labelledby="modo">
        <div>
          <h2 id="modo">¿Cómo quieres hacerlo?</h2>
          <p>Lee primero las preguntas y después escucha. El texto del audio aparece al final, con la traducción.</p>
          {audio.missingVoice && <MissingVoiceHint />}
          <div className={styles.modes}>
            <div className={styles.mode}>
              <h3>Práctica</h3>
              <p>Escúchalo las veces que quieras, también más despacio.</p>
              <button type="button" className="button button-primary" onClick={() => start("practica")}>
                <Icon name="play" size={18} />
                Practicar
              </button>
            </div>
            <div className={styles.mode}>
              <h3>Como en un examen</h3>
              <p>Suena dos veces, a velocidad normal y sin pararlo.</p>
              <button type="button" className="button button-secondary" onClick={() => start("examen")}>
                <Icon name="clock" size={18} />
                Modo examen
              </button>
            </div>
          </div>
          {student && <p className="field-hint">Tu tutor puede ver tus aciertos.</p>}
        </div>
      </section>
    );
  }

  if (result) {
    const { review, saved } = result;
    const right = review.questions.filter(({ ok }) => ok).length;
    const total = review.questions.length;
    return (
      <div className={styles.page}>
        <section className={styles.card} aria-labelledby="final">
          <h2 id="final" ref={headingRef} tabIndex={-1}>
            Tu resultado
          </h2>
          <Gems won={right} total={total} />
          <div className={games.score}>
            <p>
              <strong>
                {right} de {total}
              </strong>
              .{" "}
              {right === total
                ? "¡Perfecto!"
                : right >= total / 2
                  ? "¡Buen trabajo!"
                  : "Vuelve a escucharlo con el texto delante: ayuda mucho."}
            </p>
          </div>
          {saved ? (
            <p role="status" className={`field-hint ${styles.saved}`}>
              Resultado guardado. En un mismo día, cada audio solo suma puntos la primera vez.
            </p>
          ) : (
            <div role="alert" className="alert alert-error">
              <p>
                No se ha podido guardar el resultado.{" "}
                <button type="button" className="link-button" disabled={pending} onClick={send}>
                  Guardar otra vez
                </button>
              </p>
            </div>
          )}
        </section>

        <section className={styles.card} aria-labelledby="respuestas">
          <h2 id="respuestas">Las respuestas</h2>
          <ol className={styles.review}>
            {review.questions.map(({ es, ok, chosen, right, quote, why }, i) => (
              <li key={i} data-ok={ok || undefined}>
                <p className={styles.state}>{ok ? "Bien" : "Para repasar"}</p>
                <h3>
                  {i + 1}. <span lang="en">{questions[i].en}</span>
                </h3>
                <p>{es}</p>
                {!ok && (
                  <p>
                    Has elegido: <span lang="en">{chosen}</span>
                  </p>
                )}
                <p>
                  Respuesta correcta: <strong lang="en">{right}</strong>
                </p>
                <blockquote>
                  <strong lang="en">{quote[1]}</strong>
                  <span>{quote[2]}</span>
                </blockquote>
                <p>{why}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.card} aria-labelledby="texto">
          <h2 id="texto">El texto del audio</h2>
          <ScenePlayer
            scene={{ slug, cast, lines: review.lines, expressions: [] }}
            names={names}
            naturalVoice={naturalVoice}
            voiceUrl={VOICE_URL}
            listenLabel="Escuchar el audio"
          />
          <div className={games.actions}>
            <button type="button" className="button button-primary" onClick={() => start(null)}>
              <Icon name="refresh" size={18} />
              Hacerlo otra vez
            </button>
            <Link href="/listening" className="button button-secondary">
              <Icon name="headphones" size={18} />
              Todos los audios
            </Link>
            <MapLink />
            <Celebration onRequest />
          </div>
        </section>
      </div>
    );
  }

  const missing = answers.filter((answer) => answer === null).length;
  const playing = audio.playing !== null;
  const noPlaysLeft = exam && plays >= EXAM_PLAYS;
  return (
    <section className={`${styles.page} ${styles.card}`} aria-labelledby="preguntas">
      <div>
        <p className={games.count}>{exam ? "Modo examen" : "Práctica"}</p>
        <h2 id="preguntas" ref={headingRef} tabIndex={-1}>
          Lee las preguntas y escucha
        </h2>
        {audio.missingVoice && <MissingVoiceHint />}
        {audio.canListen && (
          <div className={styles.player} role="group" aria-label="Audio">
            <div className={scenes.controls}>
              <button
                type="button"
                className="button button-primary"
                aria-disabled={(exam && playing) || noPlaysLeft || undefined}
                onClick={() => {
                  if (noPlaysLeft || (exam && playing)) return;
                  if (playing) audio.stop();
                  else void listen();
                }}
              >
                <Icon name={playing ? (exam ? "headphones" : "stop") : "play"} size={18} />
                {playing ? (exam ? "Sonando…" : "Parar") : exam && plays === 1 ? "Segunda vez" : "Escuchar"}
              </button>
              {!exam && (
                <button
                  type="button"
                  className="button button-secondary"
                  aria-pressed={slow}
                  onClick={() => {
                    audio.stop();
                    setSlow(!slow);
                  }}
                >
                  <Icon name={slow ? "check" : "clock"} size={18} />
                  Más despacio
                </button>
              )}
            </div>
            {exam && (
              <p role="status">
                {noPlaysLeft ? "Ya ha sonado dos veces. Repasa y corrige." : `Ha sonado ${plays} de ${EXAM_PLAYS} veces.`}
              </p>
            )}
            <p role="status" className={audio.notice ? undefined : "visually-hidden"}>
              {audio.notice}
            </p>
          </div>
        )}

        <ol className={styles.questions}>
          {questions.map(({ en, es, options }, i) => (
            <li key={i}>
              <fieldset className={styles.question}>
                <legend>
                  {i + 1}. <span lang="en">{en}</span>
                  {es && <small>{es}</small>}
                </legend>
                <div className={scenes.choices}>
                  {options.map((option, value) => (
                    <label key={option} className={scenes.choice}>
                      <input
                        type="radio"
                        name={`pregunta-${i}`}
                        checked={answers[i] === value}
                        onChange={() => setAnswers(answers.with(i, value))}
                      />
                      <span lang="en">{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </li>
          ))}
        </ol>

        {failed && (
          <div role="alert" className="alert alert-error">
            <p>No se han podido corregir. Tus respuestas siguen aquí: inténtalo otra vez.</p>
          </div>
        )}
        <div className={games.actions}>
          <button type="button" className="button button-primary" disabled={missing > 0 || pending} onClick={send}>
            <Icon name="check" size={18} />
            {pending ? "Corrigiendo…" : "Corregir"}
          </button>
        </div>
        {missing > 0 && (
          <p className="field-hint">{missing === 1 ? "Te falta una pregunta." : `Te faltan ${missing} preguntas.`}</p>
        )}
      </div>
    </section>
  );
}
