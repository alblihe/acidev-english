"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { LEVELS } from "@/lib/learning";
import { resetOnboardingAction, setLevelAction, type AdminFormState } from "../actions";
import styles from "./admin-forms.module.css";

/** El nivel de inglés del alumno (D-032). Manda sobre el que eligió o sugirió el test. */
export function LevelForm({ id, level }: { id: string; level: string | null }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(setLevelAction.bind(null, id), {});

  return (
    <form action={action} className={styles.spaced}>
      <FormError message={state.error} state={state} />
      <div className="field">
        <label htmlFor="nivel-ingles">Nivel de inglés</label>
        <select id="nivel-ingles" name="nivel" className="input" defaultValue={level ?? ""} required>
          <option value="" disabled>
            Sin indicar
          </option>
          {LEVELS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label} ({item.detail})
            </option>
          ))}
        </select>
      </div>
      <div className={styles.actions}>
        <button type="submit" className="button button-secondary" disabled={pending}>
          {pending ? "Guardando…" : "Guardar nivel"}
        </button>
      </div>
    </form>
  );
}

export function ResetOnboardingForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(resetOnboardingAction.bind(null, id), {});

  return (
    <form action={action} className={styles.spaced}>
      <FormError message={state.error} state={state} />
      <button type="submit" className="button button-secondary" disabled={pending}>
        {pending ? "Guardando…" : "Pedir que repita el perfil inicial"}
      </button>
    </form>
  );
}
