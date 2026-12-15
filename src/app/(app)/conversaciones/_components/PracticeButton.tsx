"use client";

import { useActionState } from "react";

import { Icon } from "@/components/Icon";
import { startConversationPracticeAction, type PracticeState } from "../../practicar/actions";
import styles from "../conversaciones.module.css";

/** «Practicar lo de hoy»: 4 retos sobre esta conversación (D-035). */
export function PracticeButton({ conversationId, isDemo }: { conversationId: string; isDemo: boolean }) {
  const [state, action, pending] = useActionState<PracticeState, FormData>(
    startConversationPracticeAction.bind(null, conversationId),
    {},
  );

  return (
    <section className={styles.practice} aria-labelledby="practicar">
      <span className="pixel-badge" data-tone="lime">
        Tu reto
      </span>
      <h2 id="practicar">Practicar lo de hoy</h2>
      <p>
        {isDemo
          ? "4 retos rápidos de ejemplo. Cuando Lemon pueda, los preparará con esta conversación."
          : "4 retos rápidos sobre lo que has practicado en esta conversación."}
      </p>
      <form action={action}>
        <button type="submit" className="button button-primary button-wide" disabled={pending}>
          <Icon name="spark" size={18} />
          {pending ? "Lemon está preparando los retos…" : "Practicar lo de hoy"}
        </button>
      </form>
      {state.error && (
        <p role="alert" className="alert alert-error">
          {state.error}
        </p>
      )}
    </section>
  );
}
