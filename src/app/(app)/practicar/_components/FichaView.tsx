import { ListenButtons } from "@/components/ListenButtons";
import type { Ficha } from "@/lib/levels/ficha";
import styles from "../practicar.module.css";

/** La ficha de un tema: palabras clave, cómo se usan y un aviso (D-056). En su página y dentro de los retos. */
export function FichaView({ ficha, level = 2 }: { ficha: Ficha; level?: 2 | 3 }) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className={styles.ficha}>
      <p className={styles.fichaIntro}>{ficha.intro}</p>

      <Heading className={styles.fichaHeading}>Palabras clave</Heading>
      <ul className={styles.fichaWords}>
        {ficha.words.map(([en, es, example, exampleEs]) => (
          <li key={en}>
            <p>
              <strong lang="en">{en}</strong> <span className={styles.fichaMeaning}>— {es}</span>
            </p>
            <p className={styles.fichaExample}>
              <span lang="en">{example}</span> <span className={styles.fichaMeaning}>({exampleEs})</span>
            </p>
            <ListenButtons text={`${en}. ${example}`} className={styles.listen} />
          </li>
        ))}
      </ul>

      <Heading className={styles.fichaHeading}>Cómo se usa</Heading>
      <div className={styles.fichaPoints}>
        {ficha.points.map((point) => (
          <section key={point.title} aria-label={point.title}>
            <p className={styles.fichaPointTitle}>{point.title}</p>
            <p>{point.text}</p>
            <ul>
              {point.examples.map(([en, es]) => (
                <li key={en}>
                  <span lang="en">{en}</span> <span className={styles.fichaMeaning}>({es})</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {ficha.tip && (
        <p className={styles.fichaTip}>
          <strong>Ojo:</strong> {ficha.tip}
        </p>
      )}
    </div>
  );
}
