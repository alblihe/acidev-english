"use client";

import { useActionState, useId } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { MAX_TOPIC_LENGTH } from "@/lib/conversations/constants";
import { startConversationAction, type StartState } from "../conversaciones/actions";
import styles from "../page.module.css";

/** El tema de la tarjeta de inicio: empieza la conversación sin pasar por otra pantalla. */
export function QuickTopicForm() {
  const id = useId();
  const [state, action, pending] = useActionState<StartState, FormData>(startConversationAction, {});

  return (
    <>
      <FormError message={state.error} state={state} />
      <form action={action} key={state.topic ?? ""} className={styles.topicForm}>
        <label htmlFor={id} className="visually-hidden">
          Tema o situación
        </label>
        <input
          id={id}
          name="tema"
          defaultValue={state.topic}
          placeholder="Escribe un tema o una situación…"
          maxLength={MAX_TOPIC_LENGTH}
          autoComplete="off"
          required
        />
        <button type="submit" disabled={pending}>
          <span>{pending ? "Un momento…" : "Empezar"}</span>
          <Icon name="arrow" size={20} />
        </button>
      </form>
    </>
  );
}
