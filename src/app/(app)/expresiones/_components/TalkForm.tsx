"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { startConversationAction, type StartState } from "../../conversaciones/actions";

/** Empieza una conversación normal con la escena como tema. */
export function TalkForm({ topic }: { topic: string }) {
  const [state, action, pending] = useActionState<StartState, FormData>(startConversationAction, {});
  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <input type="hidden" name="tema" value={topic} />
      <button type="submit" className="button button-secondary" disabled={pending}>
        <Icon name="chat" size={18} />
        {pending ? "Un momento…" : "Hablar de esto con Lemon"}
      </button>
    </form>
  );
}
