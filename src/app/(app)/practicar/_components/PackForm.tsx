"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { startPackAction, type PracticeState } from "../actions";

/** Abre un grupo de «Retos por nivel» o, con otra acción en `start`, una ronda de un juego. Con `name`, el botón es pequeño y el lector de pantalla dice de cuál es. */
export function PackForm({
  slug,
  label,
  name,
  start = startPackAction,
  primary = false,
}: {
  slug: string;
  label: string;
  name?: string;
  start?: typeof startPackAction;
  primary?: boolean;
}) {
  const [state, action, pending] = useActionState<PracticeState, FormData>(start.bind(null, slug), {});
  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <button
        type="submit"
        className={`button ${primary ? "button-primary" : "button-secondary"} ${name ? "button-small" : ""}`}
        aria-label={name && `${label}: ${name}`}
        disabled={pending}
      >
        {pending ? "Abriendo…" : label}
      </button>
    </form>
  );
}
