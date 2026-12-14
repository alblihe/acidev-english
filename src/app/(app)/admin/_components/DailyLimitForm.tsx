"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { TextField } from "@/components/forms/TextField";
import { Icon } from "@/components/Icon";
import { setDailyLimitAction, type AdminFormState } from "../actions";
import { CancelButton } from "./ActionMenu";
import styles from "./admin-forms.module.css";

type Props = { id: string; customLimit: number | null; ageDefault: number };

export function DailyLimitForm({ id, customLimit, ageDefault }: Props) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    setDailyLimitAction.bind(null, id),
    {},
  );
  const value = state.values?.limit ?? customLimit?.toString() ?? "";

  return (
    <form action={action} noValidate key={value}>
      <FormError message={state.error} state={state} />
      <TextField
        name="limite"
        label="Respuestas de Lemon al día"
        hint={`Déjalo vacío para usar el de su edad: ${ageDefault}. También cuentan el saludo, las explicaciones y los repasos.`}
        inputMode="numeric"
        autoComplete="off"
        defaultValue={value}
        error={state.fieldErrors?.limit}
      />
      <div className={styles.actions}>
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name="check" size={18} />
          {pending ? "Guardando…" : "Guardar límite"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}
