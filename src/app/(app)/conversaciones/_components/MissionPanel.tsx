"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { startMissionAction, type StartState } from "../actions";
import styles from "../conversaciones.module.css";

export type ChatMission = {
  slug: string;
  title: string;
  summary: string;
  /** En español, en su orden. */
  goals: string[];
  /** Null hasta que se termina. */
  done: boolean[] | null;
};

/** Los objetivos de la misión, el botón para terminarla y, al final, el resultado (D-062). */
export function MissionPanel({
  mission,
  done,
  canFinish,
  pending,
  onFinish,
}: {
  mission: ChatMission;
  done: boolean[] | null;
  canFinish: boolean;
  pending: boolean;
  onFinish: () => void;
}) {
  const [state, action, starting] = useActionState<StartState, FormData>(startMissionAction, {});
  const resultRef = useRef<HTMLHeadingElement>(null);
  const finishedAtStart = useRef(done !== null);
  const count = done?.filter(Boolean).length ?? 0;

  // Al terminar, el botón desaparece: el foco pasa al resultado.
  useEffect(() => {
    if (done && !finishedAtStart.current) resultRef.current?.focus();
  }, [done]);

  return (
    <section className={styles.missionPanel} aria-labelledby="mision-titulo">
      <span className="pixel-badge" data-tone="cyan">
        Misión
      </span>
      <h2 id="mision-titulo" className={styles.missionPanelTitle}>
        {mission.summary}
      </h2>
      <ol className={styles.missionChecklist} aria-label="Objetivos">
        {mission.goals.map((goal, i) => (
          <li key={goal} data-state={done ? (done[i] ? "hecho" : "pendiente") : undefined}>
            {done && (
              <span className={styles.missionState}>
                {done[i] && <Icon name="check" size={16} />}
                {done[i] ? "Hecho" : "Pendiente"}
                <span className="visually-hidden">:</span>
              </span>
            )}{" "}
            {goal}
          </li>
        ))}
      </ol>

      {done ? (
        <div className={styles.missionResult}>
          <h3 ref={resultRef} tabIndex={-1}>
            {count === 3 ? "¡Misión cumplida!" : `Has cumplido ${count} de 3 objetivos`}
          </h3>
          <p>Lee abajo el resumen de Lemon.</p>
          <FormError message={state.error} state={state} />
          <form action={action} className={styles.actions}>
            <button
              type="submit"
              name="mision"
              value={mission.slug}
              className="button button-primary"
              disabled={starting}
            >
              {starting ? "Lemon se está preparando…" : "Repetir la misión"}
            </button>
            <Link href="/conversaciones#misiones" className="button button-secondary">
              Elegir otra misión
            </Link>
          </form>
        </div>
      ) : (
        <div className={styles.actions}>
          <button type="button" className="button button-secondary" disabled={!canFinish} onClick={onFinish}>
            {pending ? "Un momento…" : "Terminar la misión"}
          </button>
          <p className="field-hint">Púlsalo cuando creas que has cumplido los objetivos, o si quieres parar.</p>
        </div>
      )}
    </section>
  );
}
