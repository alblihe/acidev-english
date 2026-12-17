import { Icon } from "@/components/Icon";
import type { Writing } from "@/lib/writing/service";
import scenes from "../../expresiones/expresiones.module.css";
import styles from "../writing.module.css";

/** Un texto con la corrección de Lemon. Lo ven el alumno y su tutor. */
export function WritingReview({ writing }: { writing: Writing }) {
  const { id, task, body, correction } = writing;
  const { worry, good, covered, improvements, rewrite, note } = correction;
  const heading = (name: string) => `${name}-${id}`;
  if (worry) {
    return (
      <div className={scenes.page}>
        <div className="alert alert-info" role="note">
          <p>{note}</p>
        </div>
        <section className={scenes.card} aria-labelledby={heading("texto")}>
          <h2 id={heading("texto")}>El texto</h2>
          <blockquote lang="en" className={styles.text}>
            {body}
          </blockquote>
        </section>
      </div>
    );
  }
  return (
    <div className={scenes.page}>
      {note && (
        <div className="alert alert-info" role="note">
          <p>{note}</p>
        </div>
      )}

      <section className={scenes.card} aria-labelledby={heading("bien")}>
        <h2 id={heading("bien")}>Lo que está bien</h2>
        {good.length > 0 ? (
          <ul className={styles.notes}>
            {good.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p>Has terminado la tarea, y eso ya es practicar.</p>
        )}
        {task.include.length > 0 && <h3>Lo que pedía la tarea</h3>}
        <ul className={styles.covered}>
          {task.include.map(([en, es], i) => (
            <li key={en} data-ok={covered[i] || undefined}>
              <Icon name={covered[i] ? "check" : "edit"} size={18} />
              <span>{es}</span>
              <strong>{covered[i] ? "Está" : "Falta o no se entiende"}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section className={scenes.card} aria-labelledby={heading("mejoras")}>
        <h2 id={heading("mejoras")}>Para mejorar</h2>
        {improvements.length === 0 ? (
          <p>{rewrite ? "Lemon no ha encontrado nada importante que corregir." : "Esta vez no hay correcciones."}</p>
        ) : (
          <ol className={styles.improvements}>
            {improvements.map(({ original, better, why }, i) => (
              <li key={i}>
                <p>
                  <small>Has escrito</small>
                  <span lang="en">{original}</span>
                </p>
                <p>
                  <small>Mejor así</small>
                  <strong lang="en">{better}</strong>
                </p>
                <p>{why}</p>
              </li>
            ))}
          </ol>
        )}
        {improvements.length > 0 && (
          <p className="field-hint">
            Son las más útiles ahora. Si hay algún otro cambio, lo verás en el texto corregido.
          </p>
        )}
      </section>

      <section className={scenes.card} aria-labelledby={heading("texto")}>
        <h2 id={heading("texto")}>{rewrite ? "Tu texto, antes y después" : "Tu texto"}</h2>
        <div className={styles.versions}>
          <div>
            <h3>Lo que escribiste</h3>
            <blockquote lang="en" className={styles.text}>
              {body}
            </blockquote>
          </div>
          {rewrite && (
            <div>
              <h3>Con las correcciones</h3>
              <blockquote lang="en" className={styles.text}>
                {rewrite}
              </blockquote>
            </div>
          )}
        </div>
        <p className="field-hint">
          Lemon es una inteligencia artificial y puede equivocarse. Si algo no te cuadra, pregúntalo.
        </p>
      </section>
    </div>
  );
}
