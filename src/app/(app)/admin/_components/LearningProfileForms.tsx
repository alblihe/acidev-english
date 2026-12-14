"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { LEVELS } from "@/lib/learning";
import { resetOnboardingAction, setLevelAction, type AdminFormState } from "../actions";
import { CancelButton } from "./ActionMenu";
import styles from "./admin-forms.module.css";

/** El nivel de inglés del alumno (D-032). Manda sobre el que eligió o sugirió el test. */
export function LevelForm({ id, level }: { id: string; level: string | null }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(setLevelAction.bind(null, id), {});

  return (
    <form action={action}>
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
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name="check" size={18} />
          {pending ? "Guardando…" : "Guardar nivel"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}

export function ResetOnboardingForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(resetOnboardingAction.bind(null, id), {});

  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <p>
        Cuando vuelva a entrar, repetirá el perfil inicial y podrá hacer el test de nivel. Lo que eligió saldrá ya
        marcado.
      </p>
      <div className={styles.actions}>
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name="refresh" size={18} />
          {pending ? "Guardando…" : "Pedir que lo repita"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}
