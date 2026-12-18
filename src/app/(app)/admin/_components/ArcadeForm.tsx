"use client";

import { useActionState, useEffect, useRef } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { setArcadeAction, type AdminFormState } from "../actions";
import { CancelButton } from "./ActionMenu";
import styles from "./admin-forms.module.css";

/** Activar o apagar el Arcade de una cuenta (D-053). Se abre desde el menú, que hace de primer paso. */
export function ArcadeForm({ id, username, enabled }: { id: string; username: string; enabled: boolean }) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(
    setArcadeAction.bind(null, id, !enabled),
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
        {enabled
          ? `${username} tiene el Arcade activado. Si lo apagas, desaparece de su menú y no podrá jugar. Las fichas que gane se guardan para cuando lo vuelvas a activar.`
          : `Con el Arcade activado, ${username} podrá gastar una ficha por partida corta. Gana una ficha por cada actividad terminada y guarda tres como mucho.`}
      </p>
      <div className={styles.actions}>
        <button ref={confirmRef} type="submit" className="button button-primary button-small" disabled={pending}>
          <Icon name="arcade" size={18} />
          {enabled
            ? pending
              ? "Apagando…"
              : "Sí, apagar el Arcade"
            : pending
              ? "Activando…"
              : "Sí, activar el Arcade"}
        </button>
        <CancelButton />
      </div>
    </form>
  );
}
