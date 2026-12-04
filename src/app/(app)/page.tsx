import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth/session";
import styles from "./page.module.css";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <Suspense fallback={null}>
        <Notice searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<p role="status">Cargando tu cuenta…</p>}>
        <Welcome />
      </Suspense>
    </>
  );
}

async function Notice({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { aviso } = await searchParams;
  if (aviso !== "contrasena") return null;
  return (
    <div role="status" className="alert alert-success">
      Contraseña guardada. A partir de ahora entra con la nueva.
    </div>
  );
}

// Lee la sesión, así que va dentro de <Suspense> (D-009).
async function Welcome() {
  const profile = await requireUser();

  return (
    <>
      <section className={styles.hero} aria-labelledby="saludo">
        <div>
          <span className="pixel-badge">Tu aventura</span>
          <h1 id="saludo" className={styles.title}>
            ¡Hola, {profile.username}!
          </h1>
          <p className={styles.lead}>
            Estamos preparando las actividades: conversación con Lemon, ejercicios y retos. Muy
            pronto podrás elegir qué quieres aprender hoy.
          </p>
        </div>
        <Image
          src="/mascota/lemon.png"
          alt=""
          width={180}
          height={177}
          className={styles.mascot}
        />
      </section>

      <section className={styles.account} aria-labelledby="cuenta">
        <h2 id="cuenta">Tu cuenta</h2>
        <p>
          Entras como <strong>{profile.username}</strong>
          {profile.role === "admin" ? ", con permisos de administración." : "."}
        </p>
        <div className={styles.links}>
          {profile.role === "admin" && (
            <Link href="/admin" className="button button-primary">
              Panel de administración
            </Link>
          )}
          <Link href="/cambiar-contrasena" className="button button-secondary">
            Cambiar mi contraseña
          </Link>
        </div>
      </section>
    </>
  );
}
