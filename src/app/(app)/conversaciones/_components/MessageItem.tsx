"use client";

import type { ReactNode } from "react";

import { ListenButtons } from "@/components/ListenButtons";
import styles from "../conversaciones.module.css";

export type ChatMessage = {
  id: number | string;
  role: "alumno" | "tutor";
  kind: "mensaje" | "explicacion" | "repaso" | "mision";
  content: string;
  demo: boolean;
};

const KIND_LABEL: Record<ChatMessage["kind"], string> = {
  mensaje: "",
  explicacion: "Explicación en español",
  repaso: "Repaso",
  mision: "Resultado de la misión",
};

/** Un mensaje, en el chat del alumno y en la vista del tutor. */
export function MessageItem({
  message,
  studentLabel = "Tú",
  audioUrl,
  children,
}: {
  message: ChatMessage;
  studentLabel?: string;
  /** Audio con la voz natural, si la cuenta puede usarla. */
  audioUrl?: string;
  children?: ReactNode;
}) {
  const fromTutor = message.role === "tutor";
  return (
    <li className={fromTutor ? styles.tutorMessage : styles.studentMessage}>
      <p className={styles.speaker}>
        {fromTutor ? "Lemon" : <span className={styles.speakerName}>{studentLabel}</span>}
        {KIND_LABEL[message.kind] && <span> · {KIND_LABEL[message.kind]}</span>}
        {message.demo && <span className={styles.demoTag}> · Ejemplo</span>}
      </p>
      <p className={styles.messageText}>{message.content}</p>
      {/* Las explicaciones y los repasos mezclan español: una voz inglesa los leería mal. */}
      {fromTutor && message.kind === "mensaje" && (
        <ListenButtons text={message.content} audioUrl={audioUrl} className={styles.listen} />
      )}
      {children}
    </li>
  );
}
