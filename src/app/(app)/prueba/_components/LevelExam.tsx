"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import { Icon } from "@/components/Icon";
import { MissingVoiceHint } from "@/components/ListenButtons";
import type { ExamPart, ExamView } from "@/lib/exam/content";
import type { ExamResult } from "@/lib/exam/service";
import { startClockOnPractice } from "@/lib/practice-clock";
import { ScenePlayer } from "../../expresiones/_components/ScenePlayer";
import { useSceneAudio } from "../../expresiones/_components/useSceneAudio";
import scenes from "../../expresiones/expresiones.module.css";
import listening from "../../listening/listening.module.css";
import { MapLink } from "../../mapa/_components/MapLink";
import { submitExamAction } from "../actions";
import styles from "../prueba.module.css";
import { PassedSteps, ReviewStops } from "./Outcome";

const VOICE_URL = "/api/voz/listening";
/** Como en los exámenes oficiales, el audio suena dos veces. */
const PLAYS = 2;

const PARTS: { id: ExamPart; title: string; help: string }[] = [
  { id: "gramatica", title: "Gramática", help: "Elige lo que completa cada frase." },
  { id: "vocabulario", title: "Vocabulario", help: "Elige la palabra que encaja." },
  { id: "lectura", title: "Lectura", help: "Lee el texto y contesta. Puedes releerlo las veces que quieras." },
  { id: "audio", title: "Audio", help: "Lee primero las preguntas. El audio suena dos veces, sin pararlo." },
];

const ERRORS = {
  red: "No se ha podido entregar. Tus respuestas siguen aquí: inténtalo otra vez.",
  cambiada:
    "La prueba ha cambiado desde que la abriste. Recarga la página para empezar de nuevo: este intento no cuenta.",
  hecha: "Esta prueba ya está entregada. Recarga la página para ver el resultado.",
};

const passMark = (total: number) => Math.round(total * 0.7);

type Props = {
  /** Null si hoy no se puede hacer. */
  exam: ExamView | null;
  names: [string, string];
  naturalVoice: boolean;
  student: boolean;
  /** Cómo está la prueba: superada, para mañana, el último resultado… */
  children: ReactNode;
};

/** La presentación, la prueba por partes y el resultado (D-051). */
export function LevelExam({ exam, names, naturalVoice, student, children }: Props) {
  // Se guarda aquí porque, una vez entregada, la página deja de recibir la prueba.
  const [started, setStarted] = useState<{ exam: ExamView; names: [string, string] } | null>(null);
  const [result, setResult] = useState<ExamResult | null>(null);

  if (started && result) return <Result {...started} result={result} naturalVoice={naturalVoice} />;
  if (started) return <Questions exam={started.exam} naturalVoice={naturalVoice} onResult={setResult} />;
  return (
    <div className={styles.page}>
      {children}
      {exam && (
        <section className={styles.card} aria-labelledby="empezar">
          <h2 id="empezar">¿Te atreves con la prueba?</h2>
          <ul className={styles.rules}>
            <li>
              Son {exam.items.length} preguntas de gramática, vocabulario, lectura y un audio. Se aprueba con{" "}
              {passMark(exam.items.length)}.
            </li>
            <li>Es voluntaria y sin límite de tiempo. Si la dejas a medias no cuenta, pero se pierde lo contestado.</li>
            <li>Si no sale, te decimos qué repasar y mañana puedes hacer otra distinta.</li>
            <li>Si la superas, es el momento de subir de nivel.{student && " Tu tutor puede ver el resultado."}</li>
          </ul>
          <VoiceCheck exam={exam} naturalVoice={naturalVoice} />
          <p className="field-hint">
            La hemos preparado para esta app: te orienta, pero no es un examen ni un título oficial.
          </p>
          <button
            type="button"
            className="button button-primary"
            onClick={() => {
              startClockOnPractice();
              setStarted({ exam, names });
            }}
          >
            <Icon name="play" size={18} />
            Empezar la prueba
          </button>
        </section>
      )}
    </div>
  );
}

/** Avisa antes de empezar si el dispositivo no puede leer el audio. */
function VoiceCheck({ exam, naturalVoice }: { exam: ExamView; naturalVoice: boolean }) {
  const { missingVoice } = useSceneAudio(exam.audio, naturalVoice, VOICE_URL);
  if (!missingVoice) return null;
  return (
    <>
      <MissingVoiceHint />
      <p>Una parte de la prueba es un audio: hazla mejor en un dispositivo que pueda leerlo.</p>
    </>
  );
}

/** La frase con su hueco, que un lector de pantalla también dice. */
function Prompt({ text }: { text: string }) {
  const [before, after] = text.split("___");
  if (after === undefined) return text;
  return (
    <>
      {before}
      <span className={styles.gap}>
        <span className="visually-hidden" lang="es">
          hueco
        </span>
      </span>
      {after}
    </>
  );
}

function Questions({
  exam,
  naturalVoice,
  onResult,
}: {
  exam: ExamView;
  naturalVoice: boolean;
  onResult: (result: ExamResult) => void;
}) {
  const audio = useSceneAudio(exam.audio, naturalVoice, VOICE_URL);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => exam.items.map(() => null));
  const [plays, setPlays] = useState(0);
  const [missing, setMissing] = useState<number[]>([]);
  const [error, setError] = useState<keyof typeof ERRORS | null>(null);
  const [pending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Al cambiar de parte, el foco va al título.
  useEffect(() => headingRef.current?.focus(), [step]);

  const part = PARTS[step];
  const last = step === PARTS.length - 1;
  const items = exam.items.map((item, index) => ({ ...item, index })).filter((item) => item.part === part.id);
  const playing = audio.playing !== null;
  const noPlaysLeft = plays >= PLAYS;

  function go(to: number) {
    audio.stop();
    setMissing([]);
    setError(null);
    setStep(to);
  }

  function next() {
    const blank = items.filter(({ index }) => answers[index] === null).map(({ index }) => index);
    setMissing(blank);
    if (blank.length) {
      formRef.current?.querySelector<HTMLInputElement>(`[name="pregunta-${blank[0]}"]`)?.focus();
      return;
    }
    if (!last) return go(step + 1);
    audio.stop();
    setError(null);
    startTransition(async () => {
      try {
        const response = await submitExamAction(exam.id, answers.map(Number));
        if (response.ok) onResult(response.result);
        else setError(response.reason);
      } catch {
        // Sin conexión: las respuestas siguen en la pantalla.
        setError("red");
      }
    });
  }

  return (
    <form
      ref={formRef}
      className={`${styles.page} ${styles.card}`}
      aria-labelledby="parte"
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending) next();
      }}
    >
      <p className={styles.count}>
        Parte {step + 1} de {PARTS.length}
      </p>
      <h2 id="parte" ref={headingRef} tabIndex={-1}>
        {part.title}
      </h2>
      <p>{part.help}</p>

      {part.id === "lectura" && (
        <article className={styles.text} lang="en" aria-labelledby="lectura">
          <h3 id="lectura">{exam.reading.title}</h3>
          {exam.reading.text.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </article>
      )}

      {part.id === "audio" && (
        <div className={listening.player} role="group" aria-label="Audio">
          <p className={styles.situation}>{exam.audio.situation}</p>
          {audio.missingVoice && <MissingVoiceHint />}
          {audio.canListen && (
            <>
              <button
                type="button"
                className="button button-primary"
                aria-disabled={playing || noPlaysLeft || undefined}
                onClick={async () => {
                  if (playing || noPlaysLeft) return;
                  // Solo cuenta si ha sonado entero: un fallo de la voz no gasta una escucha.
                  if (await audio.play(0, exam.audio.lines.length - 1)) setPlays((count) => count + 1);
                }}
              >
                <Icon name={playing ? "headphones" : "play"} size={18} />
                {playing ? "Sonando…" : plays === 1 ? "Segunda vez" : "Escuchar"}
              </button>
              <p role="status">{noPlaysLeft ? "Ya ha sonado dos veces." : `Ha sonado ${plays} de ${PLAYS} veces.`}</p>
            </>
          )}
          <p role="status" className={audio.notice ? undefined : "visually-hidden"}>
            {audio.notice}
          </p>
        </div>
      )}

      <ol className={listening.questions}>
        {items.map(({ index, en, es, options }) => {
          const blank = missing.includes(index) && answers[index] === null;
          return (
            <li key={index}>
              <fieldset className={listening.question} aria-describedby={blank ? `falta-${index}` : undefined}>
                <legend>
                  {index + 1}.{" "}
                  <span lang="en">
                    <Prompt text={en} />
                  </span>
                  {es && <small>{es}</small>}
                </legend>
                {blank && (
                  <p id={`falta-${index}`} className={styles.missing}>
                    Elige una respuesta.
                  </p>
                )}
                <div className={scenes.choices}>
                  {options.map((option, value) => (
                    <label key={option} className={scenes.choice}>
                      <input
                        type="radio"
                        name={`pregunta-${index}`}
                        checked={answers[index] === value}
                        onChange={() => setAnswers(answers.with(index, value))}
                      />
                      <span lang="en">{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>

      {error && (
        <div role="alert" className="alert alert-error">
          <p>{ERRORS[error]}</p>
        </div>
      )}
      <div className={styles.actions}>
        {step > 0 && (
          <button type="button" className="button button-secondary" disabled={pending} onClick={() => go(step - 1)}>
            Parte anterior
          </button>
        )}
        <button type="submit" className="button button-primary" disabled={pending}>
          <Icon name={last ? "check" : "arrow"} size={18} />
          {pending ? "Corrigiendo…" : last ? "Entregar la prueba" : "Siguiente parte"}
        </button>
      </div>
      {last && <p className="field-hint">Antes de entregarla puedes volver a las otras partes.</p>}
    </form>
  );
}

function Result({
  exam,
  result: { review, correct, total, passed, stops, next },
  names,
  naturalVoice,
}: {
  exam: ExamView;
  result: ExamResult;
  names: [string, string];
  naturalVoice: boolean;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const failed = review.items.map((item, index) => ({ ...item, index })).filter(({ ok }) => !ok);

  return (
    <div className={styles.page}>
      <section className={styles.card} aria-labelledby="resultado">
        <h2 id="resultado" ref={headingRef} tabIndex={-1}>
          {passed ? "¡Prueba superada!" : "Esta vez no ha salido"}
        </h2>
        <p className={styles.score}>
          <strong>
            {correct} de {total}
          </strong>{" "}
          aciertos
        </p>
        <dl className={styles.parts}>
          {PARTS.map(({ id, title }) => {
            const items = review.items.filter(({ part }) => part === id);
            return (
              <div key={id}>
                <dt>{title}</dt>
                <dd>
                  {items.filter(({ ok }) => ok).length} de {items.length}
                </dd>
              </div>
            );
          })}
        </dl>
        {passed ? (
          <PassedSteps next={next} />
        ) : (
          <>
            <p>
              Se aprueba con {passMark(total)}. Mañana puedes hacer otra con preguntas distintas. No pierdes nada de lo
              que ya tienes.
            </p>
            <ReviewStops stops={stops} />
          </>
        )}
      </section>

      {failed.length > 0 && (
        <section className={styles.card} aria-labelledby="fallos">
          <h2 id="fallos">Para repasar</h2>
          <ol className={listening.review}>
            {failed.map(({ index, chosen, right, why }) => (
              <li key={index}>
                <h3>
                  {index + 1}.{" "}
                  <span lang="en">
                    <Prompt text={exam.items[index].en} />
                  </span>
                </h3>
                <p>
                  Has elegido: <span lang="en">{chosen}</span>
                </p>
                <p>
                  Respuesta correcta: <strong lang="en">{right}</strong>
                </p>
                <p>{why}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className={styles.card} aria-labelledby="texto">
        <h2 id="texto">El texto del audio</h2>
        <ScenePlayer
          scene={{ slug: exam.audio.slug, cast: exam.audio.cast, lines: review.lines, expressions: [] }}
          names={names}
          naturalVoice={naturalVoice}
          voiceUrl={VOICE_URL}
          listenLabel="Escuchar el audio"
        />
        <div className={styles.actions}>
          <MapLink />
        </div>
      </section>
    </div>
  );
}
