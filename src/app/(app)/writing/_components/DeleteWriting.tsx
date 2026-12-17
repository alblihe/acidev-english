"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { deleteWritingAction } from "../actions";
import scenes from "../../expresiones/expresiones.module.css";

/** Borrar el texto y su corrección, con un paso de confirmación. */
export function DeleteWriting({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);

  if (!confirming) {
    return (
      <button type="button" className="button button-secondary" onClick={() => setConfirming(true)}>
        Borrar este texto
      </button>
    );
  }
  return (
    <div className="alert alert-error" role="group" aria-label="Confirmar borrado">
      <p>
        Se borrarán tu texto y la corrección, y no se podrán recuperar. Solo quedará anotado que hiciste la tarea.
        ¿Seguro?
      </p>
      {error && <p role="alert">{error}</p>}
      <div className={scenes.actions}>
        <button
          ref={confirmRef}
          type="button"
          className="button button-primary"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await deleteWritingAction(id);
              if (result?.error) setError(result.error);
            })
          }
        >
          {pending ? "Borrando…" : "Sí, borrar"}
        </button>
        <button type="button" className="button button-secondary" onClick={() => setConfirming(false)}>
          No, cancelar
        </button>
      </div>
    </div>
  );
}
