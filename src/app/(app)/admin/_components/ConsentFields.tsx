import { useId } from "react";

import type { AgeBand } from "@/lib/accounts";
import {
  CONSENT_PERMISSIONS,
  CONSENT_RIGHTS,
  CONSENT_VERSION,
  consentIntro,
  GUARDIAN_FIELD,
  GUARDIAN_STATEMENT,
  type ConsentInput,
  type ConsentPurpose,
} from "@/lib/consent";
import styles from "./admin-forms.module.css";

type Props = {
  ageBand: AgeBand;
  /** Permisos que se piden. */
  purposes: ConsentPurpose[];
  /** Lo enviado antes de un error. Nunca se marca nada por defecto. */
  values?: ConsentInput;
  error?: string;
};

/** Texto y casillas del consentimiento. El servidor vuelve a comprobarlas. */
export function ConsentFields({ ageBand, purposes, values, error }: Props) {
  const id = useId();
  const permissions = CONSENT_PERMISSIONS.filter(({ purpose }) => purposes.includes(purpose));
  const young = ageBand !== "14_17";

  return (
    <fieldset
      className={`${styles.fieldset} ${styles.consent}`}
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <legend className={styles.legend}>Consentimiento de madre, padre o tutor legal</legend>
      <p className="field-hint">
        {young
          ? "La ley lo exige para menores de 14 años (LOPDGDD, art. 7)."
          : "Lo exige el contrato de OpenAI para los menores de edad."}{" "}
        Versión del texto: {CONSENT_VERSION}.
      </p>
      {(!young || purposes.includes("cuenta")) && <p>{consentIntro(ageBand)}</p>}

      {permissions.map(({ purpose, field, title, text }) => (
        <div key={purpose} className={styles.permission}>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              name={field}
              value="si"
              defaultChecked={values?.purposes.includes(purpose)}
              aria-describedby={`${id}-${purpose}`}
            />
            <span>{title}</span>
          </label>
          <p id={`${id}-${purpose}`}>{text}</p>
        </div>
      ))}

      <p>
        <strong>Tus derechos.</strong> {CONSENT_RIGHTS}
      </p>
      <label className={styles.checkbox}>
        <input type="checkbox" name={GUARDIAN_FIELD} value="si" defaultChecked={values?.guardian} />
        <span>{GUARDIAN_STATEMENT}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
