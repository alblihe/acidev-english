"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { startSceneRoundAction, type SceneRoundState } from "../actions";

/** Abre los retos de una escena. */
export function SceneRoundForm({ slug, label, secondary = false }: { slug: string; label: string; secondary?: boolean }) {
  const [state, action, pending] = useActionState<SceneRoundState, FormData>(startSceneRoundAction.bind(null, slug), {});
  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <button type="submit" className={`button ${secondary ? "button-secondary" : "button-primary"}`} disabled={pending}>
        <Icon name={secondary ? "refresh" : "check"} size={18} />
        {pending ? "Abriendo los retos…" : label}
      </button>
    </form>
  );
}
