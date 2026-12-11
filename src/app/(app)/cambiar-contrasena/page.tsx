import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth/session";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { LogoutForm } from "../_components/LogoutForm";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Cambiar contraseña" };

export default function ChangePasswordPage() {
  return (
    <div className={styles.card}>
      <Suspense fallback={<p role="status">Cargando…</p>}>
        <ChangePassword />
      </Suspense>
    </div>
  );
}

async function ChangePassword() {
  const profile = await requireUser({ allowPendingPasswordChange: true, allowPendingOnboarding: true });
  const forced = profile.must_change_password;

  return (
    <>
      <span className="pixel-badge" data-tone="orange">
        {forced ? "Primer acceso" : "Tu cuenta"}
      </span>
      <h1 className={styles.title}>{forced ? "Elige tu contraseña" : "Cambiar mi contraseña"}</h1>
      <p className={styles.intro}>
        {forced
          ? "Antes de empezar, cambia la contraseña que te han dado por una que solo sepas tú."
          : "Escribe tu contraseña actual y después la nueva."}
      </p>
      <ChangePasswordForm forced={forced} />
      {!forced && (
        <p className={styles.back}>
          <Link href="/ajustes">Volver a Ajustes sin cambiarla</Link>
        </p>
      )}
      {/* Con el cambio pendiente no se puede abrir Ajustes, donde está en móvil. */}
      {forced && (
        <div className={styles.back}>
          <LogoutForm onlyMobile />
        </div>
      )}
    </>
  );
}
