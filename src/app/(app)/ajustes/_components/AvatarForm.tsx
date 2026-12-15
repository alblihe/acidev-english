"use client";

import Image from "next/image";
import { useActionState, useState } from "react";

import { Avatar } from "@/components/Avatar";
import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { AVATARS } from "@/lib/avatars";
import { setAvatarAction, type AvatarState } from "../actions";
import styles from "./AvatarForm.module.css";

/** Elegir un dibujo. Todos juntos, sin agrupar ni explicar a quién se parecen (D-039). */
export function AvatarForm({ current }: { current: number | null }) {
  const [state, action, pending] = useActionState<AvatarState, FormData>(setAvatarAction, {});
  const [chosen, setChosen] = useState(current ?? 0);
  const name = AVATARS.find((avatar) => avatar.id === chosen)?.name ?? "Sin dibujo";
  const changed = chosen !== (current ?? 0);

  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <div className={styles.preview}>
        <Avatar id={chosen || null} size={96} />
        <div>
          <strong>{name}</strong>
          <p role="status">
            {changed ? "Pulsa «Guardar dibujo» para quedártelo." : state.saved ? "Guardado." : "Es el que tienes ahora."}
          </p>
        </div>
      </div>
      <fieldset className={styles.fieldset}>
        <legend>Elige el dibujo que más te guste</legend>
        <div className={styles.grid}>
          <label className={styles.option}>
            <input
              type="radio"
              name="avatar"
              value={0}
              checked={chosen === 0}
              onChange={() => setChosen(0)}
              className="visually-hidden"
            />
            <span className={styles.none}>
              <Icon name="user" size={34} />
            </span>
            <span className={styles.name}>Ninguno</span>
          </label>
          {AVATARS.map((avatar) => (
            <label key={avatar.id} className={styles.option}>
              <input
                type="radio"
                name="avatar"
                value={avatar.id}
                checked={chosen === avatar.id}
                onChange={() => setChosen(avatar.id)}
                className="visually-hidden"
              />
              <Image src={`/avatares/${avatar.id}.svg`} alt="" width={64} height={64} />
              <span className={styles.name}>{avatar.name}</span>
              <span className="visually-hidden">: {avatar.look}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button type="submit" className="button button-primary" disabled={pending || !changed}>
        {pending ? "Guardando…" : "Guardar dibujo"}
      </button>
    </form>
  );
}
