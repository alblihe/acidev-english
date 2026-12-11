"use client";

import { useId, useState } from "react";

import { AGE_BANDS, type AgeBand } from "@/lib/accounts";
import { permissionsFor, type ConsentInput, type ConsentPurpose } from "@/lib/consent";
import { ConsentFields } from "./ConsentFields";
import styles from "./admin-forms.module.css";

type Props = {
  defaultValue?: string;
  defaultConsent?: ConsentInput;
  /** Permisos que ya se gestionan en «Permisos del tutor». */
  managed?: ConsentPurpose[];
  error?: string;
  consentError?: string;
};

/**
 * Tramo de edad. Si es menor de edad y la cuenta aún no tiene permisos, pide
 * los del tutor: obligatorios para menores de 14 y opcionales de 14 a 17.
 * El servidor y la base de datos lo vuelven a exigir.
 */
export function AgeBandFieldset({
  defaultValue,
  defaultConsent,
  managed = [],
  error,
  consentError,
}: Props) {
  const id = useId();
  const [ageBand, setAgeBand] = useState<string | undefined>(defaultValue);
  const all = permissionsFor(ageBand as AgeBand);
  const purposes = all.filter((purpose) => !managed.includes(purpose));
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

      {purposes.length < all.length && (
        <p className={styles.consentNote}>Sus permisos se cambian en «Permisos del tutor».</p>
      )}
      {purposes.length > 0 && (
        <ConsentFields ageBand={ageBand as AgeBand} purposes={purposes} values={defaultConsent} error={consentError} />
      )}
    </>
  );
}
