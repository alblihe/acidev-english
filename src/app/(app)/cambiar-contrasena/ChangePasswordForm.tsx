"use client";

import { useActionState, useEffect, useRef } from "react";

import { PasswordField } from "@/components/forms/PasswordField";
import { PASSWORD_RULES_TEXT } from "@/lib/auth/password";
import { changePassword, type ChangePasswordState } from "./actions";

export function ChangePasswordForm({ forced }: { forced: boolean }) {
  const [state, action, pending] = useActionState<ChangePasswordState, FormData>(changePassword, {});
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.error) errorRef.current?.focus();
  }, [state]);

  return (
    <form action={action} noValidate>
      {state.error && (
        <div ref={errorRef} tabIndex={-1} role="alert" className="alert alert-error">
          {state.error}
        </div>
      )}

      {!forced && (
        <PasswordField
          name="actual"
          label="Contraseña actual"
          autoComplete="current-password"
          error={state.fieldErrors?.current}
        />
      )}

      <PasswordField
        name="nueva"
        label="Nueva contraseña"
        autoComplete="new-password"
        hint={PASSWORD_RULES_TEXT}
        error={state.fieldErrors?.password}
      />

      <PasswordField
        name="repetir"
        label="Repite la nueva contraseña"
        autoComplete="new-password"
        error={state.fieldErrors?.repeat}
      />

      <button type="submit" className="button button-primary button-wide" disabled={pending}>
        {pending ? "Guardando…" : "Guardar contraseña"}
      </button>
    </form>
  );
}
