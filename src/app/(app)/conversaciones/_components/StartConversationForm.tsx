"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { TextField } from "@/components/forms/TextField";
import { MAX_TOPIC_LENGTH, TOPIC_IDEAS } from "@/lib/conversations/constants";
import { startConversationAction, type StartState } from "../actions";
import styles from "../conversaciones.module.css";

/** Tema libre o una idea. Las dos formas usan la misma acción. */
export function StartConversationForm() {
  const [state, action, pending] = useActionState<StartState, FormData>(startConversationAction, {});

  return (
    <div className={styles.start}>
      <FormError message={state.error} state={state} />

      {/* La key vuelve a montar el campo con el texto enviado, que React vacía al enviar. */}
      <form action={action} key={state.topic ?? ""} className={styles.topicForm}>
        <TextField
          name="tema"
          label="¿De qué quieres hablar?"
          hint="Escribe un tema o una situación, en español o en inglés."
          defaultValue={state.topic}
          maxLength={MAX_TOPIC_LENGTH}
          autoComplete="off"
          required
        />
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Lemon se está preparando…" : "Empezar a hablar"}
        </button>
      </form>

      <form action={action} aria-labelledby="ideas-titulo">
        <h2 id="ideas-titulo" className={styles.ideasTitle}>
          O elige una idea
        </h2>
        <ul className={styles.ideas}>
          {TOPIC_IDEAS.map((idea) => (
            <li key={idea}>
              <button type="submit" name="tema" value={idea} className="button button-secondary" disabled={pending}>
                {idea}
              </button>
            </li>
          ))}
        </ul>
      </form>
    </div>
  );
}
