"use client";

import { useId, useState } from "react";

import { AGE_BANDS, needsGuardianConsent, type AgeBand } from "@/lib/accounts";
import type { ConsentInput } from "@/lib/consent";
import { ConsentFields } from "./ConsentFields";
import styles from "./admin-forms.module.css";

type Props = {
  defaultValue?: string;
  defaultConsent?: ConsentInput;
  /** Los permisos de esta cuenta se gestionan en su propio apartado. */
  consentElsewhere?: boolean;
  error?: string;
  consentError?: string;
};

/**
 * Tramo de edad. Si es menor de 14 años y la cuenta aún no tiene permisos,
 * pide el consentimiento del tutor. El servidor y la base de datos lo vuelven a exigir.
 */
export function AgeBandFieldset({
  defaultValue,
  defaultConsent,
  consentElsewhere = false,
  error,
  consentError,
}: Props) {
  const id = useId();
  const [ageBand, setAgeBand] = useState<string | undefined>(defaultValue);
  const needsConsent = needsGuardianConsent(ageBand as AgeBand);
  const errorId = error ? `${id}-error` : undefined;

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

      {needsConsent && consentElsewhere && (
        <p className={styles.consentNote}>Sus permisos se cambian en «Permisos del tutor».</p>
      )}
      {needsConsent && !consentElsewhere && <ConsentFields values={defaultConsent} error={consentError} />}
    </>
  );
}
