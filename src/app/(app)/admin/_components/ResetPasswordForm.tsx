"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { PasswordField } from "@/components/forms/PasswordField";
import { Icon } from "@/components/Icon";
import { PASSWORD_RULES_TEXT } from "@/lib/auth/password";
import { resetPasswordAction, type AdminFormState } from "../actions";
import { CancelButton } from "./ActionMenu";
import styles from "./admin-forms.module.css";

export function ResetPasswordForm({ id, username }: { id: string; username: string }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    resetPasswordAction.bind(null, id, username),
    {},
  );

  return (
    <form action={action} noValidate>
      <FormError message={state.error} state={state} />
      <PasswordField
        name="contrasena"
        label="Nueva contraseña temporal"
        autoComplete="new-password"
        hint={`${PASSWORD_RULES_TEXT} La anterior dejará de funcionar y tendrá que cambiar esta al entrar.`}
        error={state.fieldErrors?.password}
      />
      <div className={styles.actions}>
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name="key" size={18} />
          {pending ? "Restableciendo…" : "Restablecer contraseña"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}
