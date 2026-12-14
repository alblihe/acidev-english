"use client";

import { createContext, useContext, useId, useState, type ReactNode } from "react";

import { Icon, type IconName } from "@/components/Icon";
import styles from "./admin-forms.module.css";

export type ActionItem = {
  key: string;
  label: string;
  icon: IconName;
  content: ReactNode;
  danger?: boolean;
};

const CloseContext = createContext<() => void>(() => {});

/** Para el botón «Cancelar» de un formulario dentro del menú. */
export function useCloseAction() {
  return useContext(CloseContext);
}

/**
 * Una fila de botones pequeños: cada uno despliega su formulario debajo, y solo uno a la vez.
 * Sigue el patrón de botón desplegable (aria-expanded), sin pestañas.
 */
export function ActionMenu({ label, items, defaultOpen }: { label: string; items: ActionItem[]; defaultOpen?: string }) {
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const baseId = useId();
  const current = items.find((item) => item.key === open);

  return (
    <div className={styles.menu}>
      <div role="group" aria-label={label} className={styles.menuButtons}>
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`button button-secondary button-small ${item.danger ? styles.dangerToggle : ""}`}
            aria-expanded={open === item.key}
            id={`${baseId}-${item.key}-boton`}
            aria-controls={open === item.key ? `${baseId}-${item.key}` : undefined}
            onClick={() => setOpen(open === item.key ? null : item.key)}
          >
            <Icon name={item.icon} size={18} />
            {item.label}
          </button>
        ))}
      </div>
      {current && (
        <div
          id={`${baseId}-${current.key}`}
          role="region"
          aria-labelledby={`${baseId}-${current.key}-boton`}
          className={styles.menuPanel}
        >
          <CloseContext.Provider value={() => setOpen(null)}>{current.content}</CloseContext.Provider>
        </div>
      )}
    </div>
  );
}

/** Cierra el formulario abierto sin hacer nada. */
export function CancelButton() {
  const close = useCloseAction();
  return (
    <button type="button" className="button button-secondary button-small" onClick={close}>
      <Icon name="close" size={18} />
      Cancelar
    </button>
  );
}
