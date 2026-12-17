import Image from "next/image";

import styles from "./Logo.module.css";

/** Logo de texto con la mascota. El texto ya nombra la marca: la imagen es decorativa. */
export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className={`${styles.logo} ${onDark ? styles.onDark : ""}`}>
      <Image src="/mascota/lemon.png" alt="" width={40} height={39} />
      <span className={styles.text}>
        <strong>ACIDEV</strong>{" "}
        <span className={styles.accent}>ENGLISH</span>
      </span>
    </span>
  );
}
