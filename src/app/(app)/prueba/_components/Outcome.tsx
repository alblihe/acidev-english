"use client";

import Link from "next/link";
import { useActionState } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import type { NextStep } from "@/lib/exam/service";
import type { Activity } from "@/lib/journey/content";
import { StopLink } from "../../mapa/_components/StopLink";
import { levelUpAction } from "../actions";
import styles from "../prueba.module.css";

/** Qué hacer después de aprobar. */
export function PassedSteps({ next }: { next: NextStep }) {
  const [state, action, pending] = useActionState<{ error?: string }>(levelUpAction, {});

  if (next.kind === "ultimo")
    return (
      <>
        <p>Has llegado al nivel más alto que tienes aquí. El inglés no se acaba: habla, elige tus temas y repasa.</p>
        <div className={styles.actions}>
          <Link href="/conversaciones" className="button button-primary">
            <Icon name="chat" size={18} />
            Hablar con Lemon
          </Link>
          <Link href="/practicar" className="button button-secondary">
            <Icon name="spark" size={18} />
            Practicar un tema
          </Link>
          <Link href="/mapa" className="button button-secondary">
            <Icon name="map" size={18} />
            Repasar el mapa
          </Link>
        </div>
      </>
    );

  if (next.kind === "tutor")
    return (
      <p>
        Tu tutor eligió tu nivel, así que decide cuándo pasas a <strong>{next.label}</strong>. Verá en tu ficha que has
        superado la prueba. ¡Cuéntaselo!
      </p>
    );

  return (
    <form action={action}>
      <p>
        Ya puedes pasar a <strong>{next.label}</strong>. Tus premios y tus resultados se quedan, y podrás volver a las
        actividades de ahora cuando quieras. Si prefieres seguir en este nivel, no hace falta que hagas nada.
      </p>
      <FormError message={state.error} state={state} />
      <button type="submit" className="button button-primary" disabled={pending}>
        <Icon name="level" size={18} />
        {pending ? "Subiendo…" : "Subir de nivel"}
      </button>
    </form>
  );
}

export function ReviewStops({ stops }: { stops: Activity[] }) {
  if (!stops.length) return null;
  return (
    <>
      <h3>Lo que más te ayudará a repasar</h3>
      <ul className={styles.stops} aria-label="Actividades para repasar">
        {stops.map(({ slug, kind, title, english, icon, open }) => (
          <li key={slug}>
            <StopLink slug={slug} open={open} className={styles.stop}>
              <Icon name={icon} size={22} />
              <span>
                <small>{kind}</small>
                <strong lang={english ? "en" : undefined}>{title}</strong>
              </span>
            </StopLink>
          </li>
        ))}
      </ul>
    </>
  );
}
