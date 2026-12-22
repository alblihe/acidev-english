"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { DAILY_MINUTES } from "@/lib/week-plan";
import { setDailyMinutesAction, type GoalState } from "../actions";
import styles from "../progreso.module.css";

/** Cambiar cuántos minutos al día se quiere practicar (D-070). Al guardar se cierra solo (key en la página). */
export function DailyGoalForm({ minutes }: { minutes: number }) {
  const [state, action, pending] = useActionState<GoalState, FormData>(setDailyMinutesAction, {});

  return (
    <details className={`${styles.more} ${styles.goalForm}`}>
      <summary>Cambiar mi meta diaria</summary>
      <form action={action}>
        <FormError message={state.error} state={state} />
        <fieldset>
          <legend>¿Cuántos minutos al día quieres practicar?</legend>
          <div className={styles.goalOptions}>
            {DAILY_MINUTES.map((value) => (
              <label key={value}>
                <input type="radio" name="minutos" value={value} defaultChecked={value === minutes} />
                {value} min
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          {pending ? "Guardando…" : "Guardar meta"}
        </button>
      </form>
    </details>
  );
}
