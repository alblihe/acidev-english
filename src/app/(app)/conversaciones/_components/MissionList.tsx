"use client";

import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import type { Mission } from "@/lib/missions/content";
import { startMissionAction, type StartState } from "../actions";
import styles from "../conversaciones.module.css";

export type MissionCard = Pick<Mission, "slug" | "title" | "summary"> & { goals: string[] };

/** Misiones de conversación (D-062): las de su nivel y, plegadas, las de los demás. */
export function MissionList({
  missions,
  others,
}: {
  missions: MissionCard[];
  others: { label: string; missions: MissionCard[] }[];
}) {
  const [state, action, pending] = useActionState<StartState, FormData>(startMissionAction, {});

  const list = (items: MissionCard[]) => (
    <ul className={styles.missions}>
      {items.map((mission) => (
        <li key={mission.slug} className={styles.missionCard}>
          <h3>{mission.title}</h3>
          <p>{mission.summary}</p>
          <ul className={styles.missionGoals} aria-label={`Objetivos de «${mission.title}»`}>
            {mission.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
          <button
            type="submit"
            name="mision"
            value={mission.slug}
            className="button button-secondary"
            disabled={pending}
            aria-label={`Empezar la misión «${mission.title}»`}
          >
            {pending ? "Lemon se está preparando…" : "Empezar la misión"}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      {list(missions)}
      {others.length > 0 && (
        <details className={styles.otherMissions}>
          <summary>Misiones de otros niveles</summary>
          {others.map((group) => (
            <section key={group.label} aria-label={group.label}>
              <h3 className={styles.ideasTitle}>{group.label}</h3>
              {list(group.missions)}
            </section>
          ))}
        </details>
      )}
    </form>
  );
}
