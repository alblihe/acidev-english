import type { ReactNode } from "react";

import styles from "./PageHeader.module.css";

type Props = { eyebrow: string; title: string; image?: ReactNode; action?: ReactNode; lang?: string };

/** Varias acciones juntas en la cabecera, como «Mapa» y «Todas las escenas». */
export function PageActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}

/** Cabecera de página del prototipo: antetítulo en lima, título y, a la derecha, una acción. Puede llevar una imagen a la izquierda. */
export function PageHeader({ eyebrow, title, image, action, lang }: Props) {
  return (
    <div className={styles.header}>
      <div className={styles.main}>
        {image}
        <div>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h1 className={styles.title} lang={lang}>
            {title}
          </h1>
        </div>
      </div>
      {action}
    </div>
  );
}
