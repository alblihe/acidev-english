import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { requireAdmin } from "@/lib/auth/session";
import { CreateAccountForm } from "../../_components/CreateAccountForm";
import styles from "../../admin.module.css";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function NewAccountPage() {
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <NewAccount />
    </Suspense>
  );
}

async function NewAccount() {
  await requireAdmin();
  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href="/admin">← Panel de administración</Link>
      </nav>
      <div className={styles.panel}>
        <span className="pixel-badge">Nueva cuenta</span>
        <h1 className={styles.title}>Crear cuenta de alumno</h1>
        <p>Sin correo, sin nombre real y sin fecha de nacimiento: solo lo necesario.</p>
        <CreateAccountForm />
      </div>
    </>
  );
}
