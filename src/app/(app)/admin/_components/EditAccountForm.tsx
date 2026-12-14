"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { TextField } from "@/components/forms/TextField";
import { Icon } from "@/components/Icon";
import type { ConsentPurpose } from "@/lib/consent";
import { updateAccountAction, type AdminFormState } from "../actions";
import { CancelButton } from "./ActionMenu";
import { AgeBandFieldset } from "./AgeBandFieldset";
import styles from "./admin-forms.module.css";

type Props = {
  id: string;
  username: string;
  ageBand: string | null;
  managed: ConsentPurpose[];
};

export function EditAccountForm({ id, username, ageBand, managed }: Props) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    updateAccountAction.bind(null, id),
    {},
  );
  const values = state.values ?? { username, ageBand: ageBand ?? undefined };

  return (
    <form action={action} noValidate>
      <FormError message={state.error} state={state} />

      <div key={JSON.stringify(values)}>
        <TextField
          name="usuario"
          label="Nombre de usuario"
          hint="Distingue mayúsculas y minúsculas. Si lo cambias, el alumno tendrá que entrar con el nuevo. La contraseña no cambia."
          error={state.fieldErrors?.username}
          defaultValue={values.username}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
        />

        <AgeBandFieldset
          defaultValue={values.ageBand}
          defaultConsent={state.values?.consent}
          managed={managed}
          error={state.fieldErrors?.ageBand}
          consentError={state.fieldErrors?.consent}
        />
      </div>

      <div className={styles.actions}>
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name="check" size={18} />
          {pending ? "Guardando…" : "Guardar cambios"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}
