"use client";

import { useRef, useState, useTransition } from "react";

import { Icon } from "@/components/Icon";
import { DECODE_SOURCES } from "@/lib/decode/content";
import type { SavedExpression } from "@/lib/decode/service";
import scenes from "../../expresiones/expresiones.module.css";
import { deleteExpressionAction } from "../actions";
import styles from "../descifra.module.css";
import { ExpressionCard } from "./ExpressionCard";

const dateFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", timeZone: "Europe/Madrid" });

/** El cajón: repasar con el significado tapado y borrar lo que ya se sabe. */
export function Drawer({ items: initial }: { items: SavedExpression[] }) {
  const [items, setItems] = useState(initial);
  const [review, setReview] = useState(false);
  const [status, setStatus] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const listRef = useRef<HTMLHeadingElement>(null);

  function remove(item: SavedExpression) {
    setDeleting(item.id);
    setStatus("");
    startTransition(async () => {
      try {
        if (await deleteExpressionAction(item.id)) {
          setItems((current) => current.filter(({ id }) => id !== item.id));
          setStatus(`«${item.text}» ya no está en tu cajón.`);
          listRef.current?.focus();
        } else setStatus("Esta expresión ya no estaba. Recarga la página.");
      } catch {
        setStatus("No hay conexión. Inténtalo otra vez.");
      } finally {
        setDeleting(null);
      }
    });
  }

  return (
    <section className={scenes.card} aria-labelledby="guardadas">
      <h2 id="guardadas" ref={listRef} tabIndex={-1}>
        {items.length === 1 ? "1 expresión" : `${items.length} expresiones`}
      </h2>
      <label className={styles.toggle}>
        <input type="checkbox" checked={review} onChange={(event) => setReview(event.target.checked)} />
        Modo repaso: tapar los significados
      </label>
      <p role="status" className={styles.status}>
        {status}
      </p>
      {items.length === 0 ? (
        <p>Ya no queda nada en tu cajón.</p>
      ) : (
        <ul className={scenes.expressions}>
          {items.map((item) => (
            <ExpressionCard
              key={item.id}
              expression={item}
              hideMeaning={review}
              extra={
                <span className={styles.found}>
                  {" "}
                  · {DECODE_SOURCES[item.source]} · {dateFormat.format(new Date(item.created_at))}
                </span>
              }
            >
              <button
                type="button"
                className="button button-secondary button-small"
                disabled={deleting !== null}
                onClick={() => remove(item)}
              >
                <Icon name="trash" size={18} />
                {deleting === item.id ? "Borrando…" : "Borrar"}
                <span className="visually-hidden"> «{item.text}»</span>
              </button>
            </ExpressionCard>
          ))}
        </ul>
      )}
    </section>
  );
}
