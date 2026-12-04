"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { FormError } from "@/components/forms/FormError";
import { setActiveAction, type AdminFormState } from "../actions";
import styles from "./admin-forms.module.css";

/** Desactivar (con confirmación) o reactivar una cuenta. */
export function AccountStatusForm({ id, username, active }: { id: string; username: string; active: boolean }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    setActiveAction.bind(null, id, !active),
    {},
  );
  const [confirming, setConfirming] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);

  if (!active) {
    return (
      <form action={action}>
        <FormError message={state.error} state={state} />
        <p>La cuenta está desactivada: no puede entrar en la app. Sus datos se conservan.</p>
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Reactivando…" : "Reactivar cuenta"}
        </button>
      </form>
    );
  }

  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <p>Al desactivarla, {username} no podrá entrar. Sus datos se conservan y puedes reactivarla cuando quieras.</p>
      {!confirming ? (
        <button type="button" className="button button-secondary" onClick={() => setConfirming(true)}>
          Desactivar cuenta
        </button>
      ) : (
        <div className={`alert alert-error ${styles.confirm}`} role="group" aria-label="Confirmar desactivación">
          <p>¿Seguro que quieres desactivar la cuenta de {username}?</p>
          <div className={styles.actions}>
            <button ref={confirmRef} type="submit" className="button button-primary" disabled={pending}>
              {pending ? "Desactivando…" : "Sí, desactivar"}
            </button>
            <button type="button" className="button button-secondary" onClick={() => setConfirming(false)}>
              No, cancelar
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
