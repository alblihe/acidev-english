"use client";

import { useActionState, useEffect, useRef } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { setActiveAction, type AdminFormState } from "../actions";
import { CancelButton } from "./ActionMenu";
import styles from "./admin-forms.module.css";

/** Desactivar o reactivar una cuenta. Se abre desde el menú, que hace de primer paso de la confirmación. */
export function AccountStatusForm({ id, username, active }: { id: string; username: string; active: boolean }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    setActiveAction.bind(null, id, !active),
    {},
  );
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmRef.current?.focus();
  }, []);

  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <p>
        {active
          ? `¿Seguro que quieres desactivar la cuenta de ${username}? No podrá entrar. Sus datos se conservan y puedes reactivarla cuando quieras.`
          : `La cuenta está desactivada: ${username} no puede entrar. Sus datos se conservan.`}
      </p>
      <div className={styles.actions}>
        <button ref={confirmRef} type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name={active ? "power" : "refresh"} size={18} />
          {active ? (pending ? "Desactivando…" : "Sí, desactivar") : pending ? "Reactivando…" : "Sí, reactivar"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}
