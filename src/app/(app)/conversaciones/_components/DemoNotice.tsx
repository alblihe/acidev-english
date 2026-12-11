/**
 * Aviso del modo demostración (D-020). Nunca se presenta como una IA real.
 * Con la IA conectada, solo lo ven los menores sin el permiso de su tutor (D-030).
 */
export function DemoNotice({ waitingForConsent = false }: { waitingForConsent?: boolean }) {
  return (
    <div role="note" className="alert alert-info">
      <p>
        <strong>Modo demostración.</strong> Lemon responde con mensajes de ejemplo escritos de
        antemano y no entiende lo que escribes.{" "}
        {waitingForConsent
          ? "Responderá de verdad cuando tu madre, padre o tutor dé su permiso."
          : "Todavía no hay ninguna IA conectada."}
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

/** Con la IA, Lemon responde preguntas generales, siempre en inglés (D-030). */
export function AnyQuestionNotice() {
  return (
    <p className="field-hint">
      <strong>Puedes preguntarle lo que quieras:</strong> te responderá siempre en inglés, para que
      practiques. Si no lo entiendes, pulsa «Explícamelo en español».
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
