import Link from "next/link";

import { getWorryAlerts } from "@/lib/writing/service";
import styles from "../admin.module.css";

/** Aviso de textos que preocupan, en Inicio y en el panel. Solo para el administrador. */
export async function WorryAlert() {
  const alerts = [...(await getWorryAlerts())];
  if (alerts.length === 0) return null;
  return (
    <section className="alert alert-error" aria-labelledby="aviso-textos">
      <div>
        <h2 id="aviso-textos" className={styles.alertTitle}>
          Hay un texto que conviene leer pronto
        </h2>
        <p>Lemon cree que cuenta algo que preocupa. Puede equivocarse, pero vale la pena leerlo con calma.</p>
        <ul>
          {alerts.map(([id, username]) => (
            <li key={id}>
              <Link href={`/admin/cuentas/${id}/textos`}>Leer los textos de {username}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
