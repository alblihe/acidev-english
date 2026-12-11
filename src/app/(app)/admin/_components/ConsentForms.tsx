"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import { FormError } from "@/components/forms/FormError";
import type { AgeBand } from "@/lib/accounts";
import type { ConsentPurpose } from "@/lib/consent";
import { giveConsentsAction, withdrawConsentAction, type AdminFormState } from "../actions";
import { ConsentFields } from "./ConsentFields";
import styles from "./admin-forms.module.css";

/** Da los permisos que faltan. */
export function GiveConsentForm({ id, ageBand, purposes }: { id: string; ageBand: AgeBand; purposes: ConsentPurpose[] }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    giveConsentsAction.bind(null, id),
    {},
  );

  return (
    <form action={action} noValidate className={styles.spaced}>
      <FormError message={state.error} state={state} />
      <ConsentFields
        key={JSON.stringify(state.values ?? {})}
        ageBand={ageBand}
        purposes={purposes}
        values={state.values?.consent}
        error={state.fieldErrors?.consent}
      />
      <button type="submit" className="button button-primary" disabled={pending}>
        {pending ? "Guardando…" : "Guardar permisos"}
      </button>
    </form>
  );
}

/** Retirar un permiso opcional: tiene efecto en la siguiente petición. */
export function WithdrawOptionalForm({ id, purpose, label }: { id: string; purpose: ConsentPurpose; label: string }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    withdrawConsentAction.bind(null, id, purpose),
    {},
  );

  return (
    <form action={action} className={styles.spaced}>
      <FormError message={state.error} state={state} />
      <button type="submit" className="button button-secondary" disabled={pending}>
        {pending ? "Retirando…" : label}
      </button>
    </form>
  );
}

/** Retirar el permiso de la cuenta la desactiva, así que pide confirmación. */
export function WithdrawAccountForm({ id, username }: { id: string; username: string }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    withdrawConsentAction.bind(null, id, "cuenta"),
    {},
  );
  const [confirming, setConfirming] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);

  return (
    <form action={action} className={styles.spaced}>
      <FormError message={state.error} state={state} />
      {!confirming ? (
        <button type="button" className="button button-secondary" onClick={() => setConfirming(true)}>
          Retirar todos los permisos
        </button>
      ) : (
        <div className={`alert alert-error ${styles.confirm}`} role="group" aria-label="Confirmar retirada">
          <p>
            Sin el permiso 1, {username} no puede usar la app: la cuenta se desactivará. Sus datos se
            conservan hasta que la borres.
          </p>
          <div className={styles.actions}>
            <button ref={confirmRef} type="submit" className="button button-primary" disabled={pending}>
              {pending ? "Retirando…" : "Sí, retirar y desactivar"}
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
