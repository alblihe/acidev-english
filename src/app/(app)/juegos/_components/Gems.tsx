import styles from "../juegos.module.css";

/** Un rombo por acierto, como en el prototipo. Se ganan: no son vidas y no se pierden. */
export function Gems({ won, total }: { won: number; total: number }) {
  return (
    <p className={styles.gems} role="img" aria-label={`Rombos ganados: ${won} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} data-won={i < won || undefined}>
          {i < won ? "◆" : "◇"}
        </span>
      ))}
    </p>
  );
}
