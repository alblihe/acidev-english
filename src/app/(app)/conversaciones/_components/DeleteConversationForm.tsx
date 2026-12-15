"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { FormError } from "@/components/forms/FormError";
import { deleteConversationAction, type DeleteState } from "../actions";
import styles from "../conversaciones.module.css";

/** Borrar la conversación, con un paso de confirmación. */
export function DeleteConversationForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<DeleteState, FormData>(
    deleteConversationAction.bind(null, id),
    {},
  );
  const [confirming, setConfirming] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);

  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      {!confirming ? (
        <button type="button" className="button button-secondary" onClick={() => setConfirming(true)}>
          Borrar esta conversación
        </button>
      ) : (
        <div className={`alert alert-error ${styles.confirmDelete}`} role="group" aria-label="Confirmar borrado">
          <p>Se borrarán todos sus mensajes y no se podrán recuperar. ¿Seguro?</p>
          <div className={styles.actions}>
            <button ref={confirmRef} type="submit" className="button button-primary" disabled={pending}>
              {pending ? "Borrando…" : "Sí, borrar"}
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
