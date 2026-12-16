"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/Icon";
import { MAX_RECORDING_SECONDS } from "@/lib/conversations/constants";
import styles from "../conversaciones.module.css";

/**
 * Micrófono (D-031): graba, pasa la voz a texto en el servidor y deja el texto
 * en el cuadro para que el alumno lo revise antes de enviarlo. El audio no se
 * guarda en ningún sitio.
 */

/** Formatos que admite OpenAI, por orden de preferencia. Safari solo graba en mp4. */
const FORMATS = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];

type State = { name: "idle" } | { name: "recording"; seconds: number } | { name: "transcribing" };

function format(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function MicButton({
  disabled,
  onStart,
  onText,
  onError,
}: {
  disabled: boolean;
  /** Al pulsar «Hablar», antes de grabar. */
  onStart?: () => void;
  onText: (text: string) => void;
  onError: (message: string | null) => void;
}) {
  const [state, setState] = useState<State>({ name: "idle" });
  const recorderRef = useRef<MediaRecorder | null>(null);
  const cancelledRef = useRef(false);
  const startedAtRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);

  // Al salir de la página se apaga el micrófono.
  useEffect(
    () => () => {
      cancelledRef.current = true;
      window.clearInterval(timerRef.current);
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") recorder.stop();
    },
    [],
  );

  async function start() {
    onError(null);
    onStart?.();
    const mimeType = typeof MediaRecorder === "undefined" ? undefined : FORMATS.find((f) => MediaRecorder.isTypeSupported(f));
    if (!navigator.mediaDevices?.getUserMedia || !mimeType) {
      onError("Este navegador no puede grabar audio. Puedes escribir.");
      return;
    }

    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      onError(
        name === "NotAllowedError" || name === "SecurityError"
          ? "El navegador no deja usar el micrófono. Dale permiso en el candado de la barra de direcciones y vuelve a pulsar «Hablar»."
          : "No se encuentra ningún micrófono. Conecta uno o escribe.",
      );
      return;
    }

    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: Blob[] = [];
    cancelledRef.current = false;
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      window.clearInterval(timerRef.current);
      stream.getTracks().forEach((track) => track.stop());
      recorderRef.current = null;
      if (cancelledRef.current) {
        setState({ name: "idle" });
        return;
      }
      const seconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      void send(new Blob(chunks, { type: recorder.mimeType || mimeType }), seconds);
    };

    recorderRef.current = recorder;
    startedAtRef.current = Date.now();
    recorder.start();
    setState({ name: "recording", seconds: 0 });
    timerRef.current = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAtRef.current) / 1000);
      if (seconds >= MAX_RECORDING_SECONDS) stop();
      else setState({ name: "recording", seconds });
    }, 250);
  }

  function stop() {
    window.clearInterval(timerRef.current);
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  function cancel() {
    cancelledRef.current = true;
    stop();
  }

  async function send(audio: Blob, seconds: number) {
    setState({ name: "transcribing" });
    const form = new FormData();
    form.append("audio", audio);
    form.append("segundos", String(seconds));
    try {
      const response = await fetch("/api/transcripcion", { method: "POST", body: form });
      const body = (await response.json().catch(() => null)) as { text?: string; error?: string } | null;
      if (response.ok && body?.text) onText(body.text);
      else onError(body?.error ?? "No se ha podido pasar tu voz a texto. Inténtalo otra vez o escribe.");
    } catch {
      onError("Se ha cortado la conexión. Inténtalo otra vez o escribe.");
    } finally {
      setState({ name: "idle" });
    }
  }

  const recording = state.name === "recording";
  const status =
    state.name === "recording"
      ? `Escuchando… ${format(state.seconds)} de ${format(MAX_RECORDING_SECONDS)}`
      : state.name === "transcribing"
        ? "Pasando tu voz a texto…"
        : null;

  return (
    <>
      <button
        type="button"
        className={`button ${recording ? styles.micRecording : "button-secondary"} ${styles.micButton}`}
        disabled={state.name === "transcribing" || (disabled && !recording)}
        onClick={() => (recording ? stop() : void start())}
      >
        <Icon name={recording ? "stop" : "mic"} />
        {recording ? "Terminar" : "Hablar"}
      </button>
      {recording && (
        <button type="button" className="link-button" onClick={cancel}>
          Cancelar
        </button>
      )}
      <p role="status" className={styles.micStatus}>
        {status && (
          <>
            <span className={styles.micDot} data-recording={recording || undefined} aria-hidden="true" />
            {status}
          </>
        )}
      </p>
    </>
  );
}
