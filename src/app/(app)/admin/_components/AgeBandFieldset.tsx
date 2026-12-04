"use client";

import { useId, useState } from "react";

import { AGE_BANDS, CONSENT_TEXT, CONSENT_VERSION, needsGuardianConsent, type AgeBand } from "@/lib/accounts";
import styles from "./admin-forms.module.css";

type Props = {
  defaultValue?: string;
  defaultConsent?: boolean;
  /** Ya hay un consentimiento vigente para esta cuenta. */
  consentAlreadyGiven?: boolean;
  error?: string;
  consentError?: string;
};

/**
 * Tramo de edad. Si es menor de 14 años y no hay consentimiento vigente,
 * pide el del tutor. El servidor y la base de datos lo vuelven a exigir.
 */
export function AgeBandFieldset({
  defaultValue,
  defaultConsent = false,
  consentAlreadyGiven = false,
  error,
  consentError,
}: Props) {
  const id = useId();
  const [ageBand, setAgeBand] = useState<string | undefined>(defaultValue);
  const showConsent = needsGuardianConsent(ageBand as AgeBand) && !consentAlreadyGiven;
  const errorId = error ? `${id}-error` : undefined;
  const consentErrorId = consentError ? `${id}-consent-error` : undefined;

  return (
    <>
      <fieldset className={styles.fieldset} aria-describedby={errorId}>
        <legend className={styles.legend}>Tramo de edad</legend>
        <p className="field-hint">Solo el tramo, nunca la fecha de nacimiento.</p>
        <div className={styles.choices}>
          {AGE_BANDS.map((band) => (
            <label key={band.value} className={styles.choice}>
              <input
                type="radio"
                name="tramo"
                value={band.value}
                defaultChecked={defaultValue === band.value}
                onChange={() => setAgeBand(band.value)}
              />
              <span>{band.label}</span>
            </label>
          ))}
        </div>
        {error && (
          <p id={errorId} className="field-error">
            {error}
          </p>
        )}
      </fieldset>

      {needsGuardianConsent(ageBand as AgeBand) && consentAlreadyGiven && (
        <p className={styles.consentNote}>Ya consta tu consentimiento como tutor para esta cuenta.</p>
      )}

      {showConsent && (
        <fieldset className={`${styles.fieldset} ${styles.consent}`} aria-describedby={consentErrorId}>
          <legend className={styles.legend}>Consentimiento del tutor</legend>
          <p className="field-hint">
            Es menor de 14 años: la ley exige el consentimiento de madre, padre o tutor (LOPDGDD, art.
            7). Versión del texto: {CONSENT_VERSION}.
          </p>
          <blockquote className={styles.consentText}>{CONSENT_TEXT}</blockquote>
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              name="consentimiento"
              value="si"
              defaultChecked={defaultConsent}
              aria-invalid={consentError ? true : undefined}
            />
            <span>Doy mi consentimiento como madre, padre o tutor legal.</span>
          </label>
          {consentError && (
            <p id={consentErrorId} className="field-error">
              {consentError}
            </p>
          )}
        </fieldset>
      )}
    </>
  );
}
