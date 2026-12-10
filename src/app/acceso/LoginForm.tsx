"use client";

import { useActionState, useEffect, useRef } from "react";

import { PasswordField } from "@/components/forms/PasswordField";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const errorRef = useRef<HTMLDivElement>(null);

  // Lleva el foco al error para que se anuncie y se vea tras enviar.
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

      <div className="field">
        <label htmlFor="usuario">Usuario</label>
        <p id="usuario-pista" className="field-hint">
          Escríbelo con sus mayúsculas y minúsculas.
        </p>
        <input
          id="usuario"
          name="usuario"
          type="text"
          className="input"
          autoComplete="username"
          aria-describedby="usuario-pista"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          defaultValue={state.identifier}
          key={state.identifier ?? ""}
        />
      </div>

      <PasswordField name="contrasena" label="Contraseña" autoComplete="current-password" />

      <button type="submit" className="button button-primary button-wide" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
