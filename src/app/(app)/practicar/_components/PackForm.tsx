"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { startPackAction, type PracticeState } from "../actions";

/** Abre un grupo de «Retos por nivel». Con `name`, el botón es pequeño y el lector de pantalla dice de cuál es. */
export function PackForm({ slug, label, name }: { slug: string; label: string; name?: string }) {
  const [state, action, pending] = useActionState<PracticeState, FormData>(startPackAction.bind(null, slug), {});
  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <button
        type="submit"
        className={`button button-secondary ${name ? "button-small" : ""}`}
        aria-label={name && `${label}: ${name}`}
        disabled={pending}
      >
        {pending ? "Abriendo…" : label}
      </button>
    </form>
  );
}
