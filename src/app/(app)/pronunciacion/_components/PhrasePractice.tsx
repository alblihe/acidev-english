"use client";

import { useEffect, useRef, useState } from "react";

import { ListenButtons } from "@/components/ListenButtons";
import { Icon } from "@/components/Icon";
import { CLOSE_SCORE, GOOD_SCORE, MAX_SECONDS } from "@/lib/pronunciation/content";
import { startRecording, type Recording } from "@/lib/pronunciation/recorder";
import { startClockOnPractice } from "@/lib/practice-clock";
import type { PronunciationScores } from "@/lib/voice/azure";
import styles from "../pronunciacion.module.css";

type State =
  | { name: "idle" }
  | { name: "recording"; seconds: number }
  | { name: "sending" }
  | { name: "done"; scores: PronunciationScores | null };

function level(score: number) {
  return score >= GOOD_SCORE ? "bien" : score >= CLOSE_SCORE ? "casi" : "repite";
}

const WORD_LABEL = { bien: "bien", casi: "casi", repite: "repítela" } as const;
const PHRASE_LABEL = { bien: "¡Muy bien!", casi: "¡Casi!", repite: "Sigue practicando" } as const;

/** Una frase: escucharla, grabarse y ver la nota de cada palabra (D-064). */
export function PhrasePractice({
  id,
  en,
  es,
  number,
  best,
}: {
  id: string;
  en: string;
  es: string;
  number: number;
  best: number | null;
}) {
  const [state, setState] = useState<State>({ name: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [bestScore, setBestScore] = useState(best);
  const recordingRef = useRef<Recording | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const resultRef = useRef<HTMLParagraphElement>(null);

  // Al salir de la página se apaga el micrófono.
  useEffect(
    () => () => {
      window.clearInterval(timerRef.current);
      recordingRef.current?.cancel();
    },
    [],
  );

  useEffect(() => {
    if (state.name === "done") resultRef.current?.focus();
  }, [state.name]);

  async function start() {
    setError(null);
    startClockOnPractice();
    if (!navigator.mediaDevices?.getUserMedia || typeof AudioContext === "undefined") {
      setError("Este navegador no puede grabar audio.");
      return;
    }
    try {
      recordingRef.current = await startRecording();
    } catch (cause) {
      const name = cause instanceof DOMException ? cause.name : "";
      setError(
        name === "NotAllowedError" || name === "SecurityError"
          ? "El navegador no deja usar el micrófono. Dale permiso en el candado de la barra de direcciones y vuelve a pulsar «Grabar»."
          : "No se encuentra ningún micrófono.",
      );
      return;
    }
    const startedAt = Date.now();
    setState({ name: "recording", seconds: 0 });
    timerRef.current = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000);
      if (seconds >= MAX_SECONDS) void stop();
      else setState({ name: "recording", seconds });
    }, 250);
  }

  async function stop() {
    window.clearInterval(timerRef.current);
    const recording = recordingRef.current;
    recordingRef.current = null;
    if (!recording) return;
    setState({ name: "sending" });
    const wav = await recording.stop();
    const form = new FormData();
    form.set("frase", id);
    form.set("audio", wav, "frase.wav");
    try {
      const response = await fetch("/api/pronunciacion", { method: "POST", body: form });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        setError(body?.error ?? "No se ha podido evaluar la grabación. Inténtalo otra vez.");
        setState({ name: "idle" });
        return;
      }
      const scores = body.scores as PronunciationScores | null;
      if (scores) setBestScore((current) => Math.max(current ?? 0, scores.score));
      setState({ name: "done", scores });
    } catch {
      setError("Se ha cortado la conexión. Inténtalo otra vez.");
      setState({ name: "idle" });
    }
  }

  const recording = state.name === "recording";
  const scores = state.name === "done" ? state.scores : null;

  return (
    <li className={styles.phrase}>
      <p className={styles.phraseNumber}>Frase {number}</p>
      <p className={styles.phraseText} lang="en">
        {en}
      </p>
      <p className={styles.phraseEs}>{es}</p>
      <div className={styles.phraseActions}>
        <ListenButtons text={en} className={styles.listen} />
        {recording ? (
          <button type="button" className="button button-primary" onClick={() => void stop()}>
            <Icon name="stop" />
            Terminar ({state.seconds}s de {MAX_SECONDS}s)
          </button>
        ) : (
          <button
            type="button"
            className="button button-secondary"
            disabled={state.name === "sending"}
            onClick={() => void start()}
          >
            <Icon name="mic" />
            {state.name === "sending" ? "Escuchando tu voz…" : state.name === "done" ? "Grabar otra vez" : "Grabar"}
            <span className="visually-hidden"> la frase {number}</span>
          </button>
        )}
        {bestScore !== null && <span className={styles.best}>Tu mejor nota: {bestScore}</span>}
      </div>
      <p role="status" className="visually-hidden">
        {recording ? "Grabando. Di la frase y pulsa Terminar." : ""}
      </p>
      {error && (
        <p role="alert" className={`alert alert-error ${styles.phraseError}`}>
          {error}
        </p>
      )}
      {state.name === "done" && (
        <div className={styles.result}>
          {scores ? (
            <>
              <p ref={resultRef} tabIndex={-1} className={styles.score} data-level={level(scores.score)}>
                {PHRASE_LABEL[level(scores.score)]} Nota: {scores.score} de 100
              </p>
              <p className={styles.details}>
                Precisión {scores.accuracy} · Fluidez {scores.fluency} · Frase completa {scores.completeness}
              </p>
              <ul className={styles.words} aria-label="Nota de cada palabra">
                {scores.words
                  .filter((word) => word.error !== "Insertion")
                  .map((word, i) => {
                    const missing = word.error === "Omission";
                    const value = missing ? "repite" : level(word.score);
                    return (
                      <li key={`${word.word}-${i}`} data-level={value}>
                        <span lang="en">{word.word}</span>{" "}
                        <small>{missing ? "no se oye" : `${word.score}, ${WORD_LABEL[value]}`}</small>
                      </li>
                    );
                  })}
              </ul>
            </>
          ) : (
            <p ref={resultRef} tabIndex={-1} className={styles.score}>
              No se ha oído ninguna frase. Acércate al micrófono y vuelve a intentarlo.
            </p>
          )}
        </div>
      )}
    </li>
  );
}
