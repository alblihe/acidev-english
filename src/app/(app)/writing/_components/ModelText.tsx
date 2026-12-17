import type { WritingModel } from "@/lib/writing/content";
import styles from "../writing.module.css";

/** El ejemplo resuelto, con lo que conviene copiar de él. */
export function ModelText({ model, modelNotes }: WritingModel) {
  return (
    <>
      <h3>Un ejemplo resuelto</h3>
      <p className={styles.muted}>Es una forma de hacerlo, no la única.</p>
      <blockquote lang="en" className={styles.text}>
        {model}
      </blockquote>
      <h3>Fíjate en esto</h3>
      <ul className={styles.notes}>
        {modelNotes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </>
  );
}
