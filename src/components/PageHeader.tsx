import type { ReactNode } from "react";

import styles from "./PageHeader.module.css";

/** Cabecera de página del prototipo: antetítulo en lima, título y, a la derecha, una acción. */
export function PageHeader({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <div className={styles.header}>
      <div>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h1 className={styles.title}>{title}</h1>
      </div>
      {action}
    </div>
  );
}
