"use client";

import { useEffect, useRef } from "react";

/**
 * Aviso de error de un formulario. Recibe el foco cada vez que cambia el
 * estado, para que se vea y lo anuncien los lectores de pantalla.
 */
export function FormError({ message, state }: { message?: string; state: unknown }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (message) ref.current?.focus();
  }, [message, state]);

  if (!message) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="alert alert-error">
      {message}
    </div>
  );
}
