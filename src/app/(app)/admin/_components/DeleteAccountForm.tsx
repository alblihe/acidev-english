"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { TextField } from "@/components/forms/TextField";
import { Icon } from "@/components/Icon";
import { deleteAccountAction, type AdminFormState } from "../actions";
import { CancelButton } from "./ActionMenu";
import styles from "./admin-forms.module.css";

/** Borrado definitivo. Hay que escribir el nombre de usuario para confirmarlo. */
export function DeleteAccountForm({ id, username }: { id: string; username: string }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    deleteAccountAction.bind(null, id),
    {},
  );

  return (
    <form action={action} noValidate>
      <FormError message={state.error} state={state} />
      <p>
        Se borran la cuenta, sus conversaciones y sus permisos. <strong>No se puede deshacer.</strong> Las
        cifras de uso se conservan sin nada que las una a {username}, para no perder la cuenta del gasto.
      </p>
      <TextField
        name="confirmacion"
        label={`Escribe ${username} para confirmar`}
        error={state.fieldErrors?.confirmation}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
      />
      <div className={styles.actions}>
        <button type="submit" className="button button-secondary button-small button-danger" disabled={pending}>
          <Icon name="trash" size={18} />
          {pending ? "Borrando…" : "Borrar para siempre"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}
