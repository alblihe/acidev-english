import { Suspense } from "react";

import { requireUser } from "@/lib/auth/session";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <Suspense fallback={<p role="status">Cargando tu cuenta…</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}

// Lee la sesión, así que va dentro de <Suspense> (Cache Components).
async function Welcome() {
  const profile = await requireUser();

  return (
    <>
      <h1>Hola, {profile.username}</h1>
      <p>Estamos preparando las actividades. De momento solo funciona el acceso a tu cuenta.</p>
    </>
  );
}
