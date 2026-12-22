"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";

import { VoiceHint } from "@/components/ListenButtons";
import { MAX_MESSAGE_LENGTH, REVIEW_EVERY, REVIEW_POSTPONE } from "@/lib/conversations/constants";
import { startClockOnPractice } from "@/lib/practice-clock";
import { finishMissionAction, reviewChoiceAction } from "../actions";
import styles from "../conversaciones.module.css";
import { MessageItem, type ChatMessage } from "./MessageItem";
import { MicButton } from "./MicButton";
import { MissionPanel, type ChatMission } from "./MissionPanel";

type TurnKind = "mensaje" | "explicacion" | "repaso";

type ServerEvent =
  | { type: "text"; text: string }
  | { type: "saved"; message: { id: number; kind: ChatMessage["kind"]; content: string; provider: string | null } }
  | { type: "error"; error: string };

export function Chat({
  conversationId,
  initialMessages,
  initialNextReviewAt,
  naturalVoice,
  microphone,
  notice,
  ai,
  mission,
}: {
  /** Misión (D-062): sus objetivos y, si ya se terminó, cuáles se cumplieron. */
  mission?: ChatMission;
  /** Responde la IA (no el modo demostración): se dice desde el principio (D-055). */
  ai: boolean;
  conversationId: string;
  initialMessages: ChatMessage[];
  initialNextReviewAt: number | null;
  naturalVoice: boolean;
  /** Puede usar el micrófono (D-031). */
  microphone: boolean;
  /** Quién puede leerla: siempre a la vista, encima de los mensajes. */
  notice: ReactNode;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [nextReviewAt, setNextReviewAt] = useState(initialNextReviewAt);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [missionDone, setMissionDone] = useState(mission?.done ?? null);
  const finished = missionDone !== null;

  const inputId = useId();
  const hintId = `${inputId}-pista`;
  const errorRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const lastMessage = messages.at(-1);
  const studentCount = messages.filter((message) => message.role === "alumno").length;
  const awaitingReply = lastMessage?.role === "alumno";
  // En una misión no se ofrece el repaso: el resultado ya lo hace.
  const reviewDue = !mission && !pending && !awaitingReply && nextReviewAt !== null && studentCount >= nextReviewAt;

  const isStreaming = streaming !== null;

  // Lleva la vista al último mensaje sin animación (respeta reduced-motion).
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length, isStreaming]);

  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  async function runTurn(kind: TurnKind, content?: string) {
    startClockOnPractice();
    setPending(true);
    setError(null);
    setAnnouncement("");
    let optimisticId: string | null = null;

    if (content) {
      optimisticId = `local-${Date.now()}`;
      const local: ChatMessage = { id: optimisticId, role: "alumno", kind: "mensaje", content, demo: false };
      setMessages((current) => [...current, local]);
      setDraft("");
    }

    try {
      const response = await fetch(`/api/conversaciones/${conversationId}/turno`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content ? { kind, content } : { kind }),
      });

      if (!response.ok || !response.headers.get("Content-Type")?.includes("ndjson") || !response.body) {
        const body = await response.json().catch(() => null);
        // El mensaje no se ha guardado: se devuelve al cuadro de texto.
        if (optimisticId) {
          setMessages((current) => current.filter((message) => message.id !== optimisticId));
          setDraft(content ?? "");
        }
        setError(body?.error ?? "No se ha podido enviar. Revisa tu conexión e inténtalo otra vez.");
        return;
      }

      setStreaming("");
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as ServerEvent;
          if (event.type === "text") {
            setStreaming((current) => (current ?? "") + event.text);
          } else if (event.type === "saved") {
            const saved = event.message;
            setMessages((current) => [
              ...current,
              {
                id: saved.id,
                role: "tutor",
                kind: saved.kind,
                content: saved.content,
                demo: saved.provider === "demo",
              },
            ]);
            setAnnouncement(`Lemon: ${saved.content}`);
            if (kind === "repaso") setNextReviewAt(studentCount + REVIEW_EVERY);
          } else {
            setError(event.error);
          }
        }
      }
    } catch {
      setError("Se ha cortado la conexión. Inténtalo otra vez.");
    } finally {
      setStreaming(null);
      setPending(false);
      textareaRef.current?.focus();
    }
  }

  // El texto del micrófono se añade a lo escrito, para revisarlo antes de enviar.
  function addSpokenText(text: string) {
    setDraft((current) => (current.trim() ? `${current.trimEnd()} ${text}` : text).slice(0, MAX_MESSAGE_LENGTH));
    setAnnouncement("Texto añadido al mensaje. Revísalo y pulsa Enviar.");
    textareaRef.current?.focus();
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) {
      setError("Escribe un mensaje antes de enviarlo.");
      return;
    }
    void runTurn("mensaje", content);
  }

  // Intro envía; Mayús+Intro hace una línea nueva.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!pending) event.currentTarget.form?.requestSubmit();
    }
  }

  async function finishMission() {
    startClockOnPractice();
    setPending(true);
    setError(null);
    setAnnouncement("");
    try {
      const result = await finishMissionAction(conversationId);
      if (result.error || !result.message || !result.goals) {
        setError(result.error ?? "Lemon no ha podido revisar la misión. Inténtalo otra vez.");
        return;
      }
      const saved = result.message;
      setMessages((current) => [
        ...current,
        { id: saved.id, role: "tutor", kind: "mision", content: saved.content, demo: saved.provider === "demo" },
      ]);
      setMissionDone(result.goals);
      setAnnouncement(`Misión terminada. ${saved.content}`);
    } catch {
      setError("Se ha cortado la conexión. Inténtalo otra vez.");
    } finally {
      setPending(false);
    }
  }

  async function chooseReview(choice: "later" | "never") {
    setError(null);
    const result = await reviewChoiceAction(conversationId, choice);
    if (result.error) {
      setError(result.error);
      return;
    }
    setNextReviewAt(choice === "never" ? null : studentCount + REVIEW_POSTPONE);
    setAnnouncement(choice === "never" ? "Seguimos sin repasos." : "Repaso pospuesto.");
    textareaRef.current?.focus();
  }

  return (
    <section className={styles.chat} aria-label="Chat con Lemon">
      <div className={styles.chatTop}>
        <Image src="/mascota/lemon.png" alt="" width={48} height={47} />
        <p>
          <strong>Lemon, tu tutor</strong>
          <span>
            {ai
              ? "Lemon es una inteligencia artificial, no una persona. Puede equivocarse."
              : "Escribe con calma: equivocarse también es aprender."}
          </span>
        </p>
        <VoiceHint naturalVoice={naturalVoice} />
      </div>
      {notice && <div className={styles.notice}>{notice}</div>}
      {mission && (
        <MissionPanel
          mission={mission}
          done={missionDone}
          canFinish={!pending && !finished && studentCount > 0 && !awaitingReply}
          pending={pending}
          onFinish={() => void finishMission()}
        />
      )}

      <div className={styles.conversation}>
        <ol className={styles.messages} aria-label="Mensajes de la conversación">
          {messages.map((message) => (
            <MessageItem
              key={message.id}
              message={message}
              audioUrl={naturalVoice ? `/api/conversaciones/${conversationId}/voz/${message.id}` : undefined}
            >
              {message === lastMessage && message.role === "tutor" && message.kind === "mensaje" && (
                <button
                  type="button"
                  className={`link-button ${styles.explain}`}
                  disabled={pending}
                  onClick={() => void runTurn("explicacion")}
                >
                  Explícamelo en español
                </button>
              )}
            </MessageItem>
          ))}
          {streaming !== null && (
            <li className={styles.tutorMessage} aria-hidden="true">
              <p className={styles.speaker}>Lemon</p>
              <p className={styles.messageText}>{streaming || "…"}</p>
            </li>
          )}
        </ol>
        {reviewDue && (
          <section className={styles.review} aria-labelledby="repaso-titulo">
            <span className="pixel-badge" data-tone="orange">
              Pausa opcional
            </span>
            <h2 id="repaso-titulo" className={styles.reviewTitle}>
              ¿Hacemos un repaso rápido?
            </h2>
            <p>Lemon resume lo que has practicado. Tardarás menos de un minuto.</p>
            <div className={styles.actions}>
              <button type="button" className="button button-primary" onClick={() => void runTurn("repaso")}>
                Sí, repasar
              </button>
              <button type="button" className="button button-secondary" onClick={() => void chooseReview("later")}>
                Más tarde
              </button>
              <button type="button" className="link-button" onClick={() => void chooseReview("never")}>
                Seguir sin repasar
              </button>
            </div>
          </section>
        )}
        <div ref={endRef} />
      </div>

      <p role="status" className="visually-hidden">
        {pending ? "Lemon está escribiendo…" : announcement}
      </p>

      {error && (
        <div ref={errorRef} tabIndex={-1} role="alert" className={`alert alert-error ${styles.error}`}>
          <p>{error}</p>
          {awaitingReply && !pending && (
            <button type="button" className="button button-secondary" onClick={() => void runTurn("mensaje")}>
              Reintentar la respuesta de Lemon
            </button>
          )}
        </div>
      )}

      {finished ? null : (
        <form onSubmit={handleSubmit} className={styles.composer}>
          <div className="field">
            <label htmlFor={inputId}>Tu mensaje (en inglés si puedes)</label>
            <p id={hintId} className="field-hint">
              {microphone && "También puedes pulsar «Hablar»: lo que digas aparecerá aquí para que lo revises. "}
              Intro envía y Mayús+Intro añade una línea. {draft.length}/{MAX_MESSAGE_LENGTH} caracteres.
            </p>
            <textarea
              ref={textareaRef}
              id={inputId}
              className={`input ${styles.textarea}`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={MAX_MESSAGE_LENGTH}
              rows={2}
              aria-describedby={hintId}
            />
          </div>
          <div className={styles.actions}>
            <button type="submit" className="button button-primary" disabled={pending}>
              {pending ? "Lemon está escribiendo…" : "Enviar"}
            </button>
            {microphone && <MicButton disabled={pending} onText={addSpokenText} onError={setError} />}
          </div>
        </form>
      )}
    </section>
  );
}
