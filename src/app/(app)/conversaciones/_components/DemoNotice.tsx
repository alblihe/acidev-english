/** Aviso del modo demostración (D-020). Nunca se presenta como una IA real. */
export function DemoNotice() {
  return (
    <div role="note" className="alert alert-info">
      <p>
        <strong>Modo demostración.</strong> Lemon responde con mensajes de ejemplo escritos de
        antemano: todavía no hay ninguna IA conectada y no entiende lo que escribes.
      </p>
    </div>
  );
}

/** Quién puede leer la conversación (D-019). Para el administrador no hace falta. */
export function ReaderNotice({ tutorCanRead }: { tutorCanRead: boolean }) {
  return (
    <p className="field-hint">
      {tutorCanRead ? (
        <strong>Tu tutor puede leer esta conversación para ayudarte a aprender.</strong>
      ) : (
        "Esta conversación es anterior al aviso de lectura: solo la ves tú."
      )}
    </p>
  );
}

/** Recordatorio de privacidad para todas las edades (D-019). */
export function PrivacyReminder() {
  return (
    <p className="field-hint">
      No compartas datos personales con Lemon: ni tu nombre completo, ni dónde vives, ni tu
      colegio, ni tu teléfono.
    </p>
  );
}
