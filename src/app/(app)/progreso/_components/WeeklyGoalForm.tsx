"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { setWeeklyGoalAction, type GoalState } from "../actions";
import styles from "../progreso.module.css";

/** Cambiar cuántos días a la semana se quiere practicar. Al guardar se cierra solo (key en la página). */
export function WeeklyGoalForm({ goal }: { goal: number }) {
  const [state, action, pending] = useActionState<GoalState, FormData>(setWeeklyGoalAction, {});

  return (
    <details className={`${styles.more} ${styles.goalForm}`}>
      <summary>Cambiar mi objetivo</summary>
      <form action={action}>
        <FormError message={state.error} state={state} />
        <fieldset>
          <legend>¿Cuántos días a la semana quieres practicar?</legend>
          <div className={styles.goalOptions}>
            {[1, 2, 3, 4, 5, 6, 7].map((days) => (
              <label key={days}>
                <input type="radio" name="dias" value={days} defaultChecked={days === goal} />
                {days}
              </label>
            ))}
          </div>
        </fieldset>
        <p className={styles.muted}>Las semanas que ya has cumplido no cambian.</p>
        <button type="submit" className="button button-primary button-small" disabled={pending}>
          {pending ? "Guardando…" : "Guardar objetivo"}
        </button>
      </form>
    </details>
  );
}
