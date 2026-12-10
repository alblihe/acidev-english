import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ageBandLabel, defaultDailyReplies, needsGuardianConsent } from "@/lib/accounts";
import { formatDate, getStudent } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import { AccountStatusForm } from "../../_components/AccountStatusForm";
import { EditAccountForm } from "../../_components/EditAccountForm";
import { DailyLimitForm } from "../../_components/DailyLimitForm";
import { ResetPasswordForm } from "../../_components/ResetPasswordForm";
import styles from "../../admin.module.css";

export const metadata: Metadata = { title: "Cuenta de alumno" };

const NOTICES: Record<string, string> = {
  creada: "Cuenta creada. Dale al alumno su usuario y la contraseña temporal: tendrá que cambiarla al entrar.",
  guardada: "Cambios guardados.",
  restablecida: "Contraseña restablecida. La anterior ya no funciona; tendrá que cambiar esta al entrar.",
  desactivada: "Cuenta desactivada. Ya no puede entrar.",
  limite: "Límite diario guardado.",
  reactivada: "Cuenta reactivada. Ya puede volver a entrar.",
};

export default function AccountPage({ params, searchParams }: PageProps<"/admin/cuentas/[id]">) {
  return (
    <Suspense fallback={<p role="status">Cargando la cuenta…</p>}>
      <Account params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Account({
  params,
  searchParams,
}: Pick<PageProps<"/admin/cuentas/[id]">, "params" | "searchParams">) {
  await requireAdmin();
  const [{ id }, { aviso }] = await Promise.all([params, searchParams]);
  const student = await getStudent(id);
  if (!student) notFound();

  const notice = typeof aviso === "string" ? NOTICES[aviso] : undefined;
  const missingConsent = needsGuardianConsent(student.age_band) && !student.activeConsent;

  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href="/admin">← Panel de administración</Link>
      </nav>

      {notice && (
        <div role="status" className="alert alert-success">
          {notice}
        </div>
      )}

      <div className={styles.header}>
        <div>
          <span className="pixel-badge" data-tone="cyan">
            Cuenta de alumno
          </span>
          <h1 className={styles.title}>{student.username}</h1>
        </div>
        <span className={`${styles.status} ${student.active ? styles.active : styles.inactive}`}>
          {student.active ? "Activa" : "Desactivada"}
        </span>
      </div>

      <section className={styles.panel} aria-labelledby="resumen">
        <h2 id="resumen">Resumen</h2>
        <dl className={styles.details}>
          <dt>Tramo de edad</dt>
          <dd>{ageBandLabel(student.age_band)}</dd>
          <dt>Consentimiento del tutor</dt>
          <dd>
            {student.activeConsent
              ? `Dado el ${formatDate(student.activeConsent.granted_at)} (texto ${student.activeConsent.consent_text_version})`
              : missingConsent
                ? "Falta: es menor de 14 años"
                : "No hace falta"}
          </dd>
          <dt>Contraseña</dt>
          <dd>{student.must_change_password ? "Temporal, pendiente de cambiar" : "Elegida por el alumno"}</dd>
          <dt>Cuenta creada</dt>
          <dd>{formatDate(student.created_at)}</dd>
        </dl>
      </section>

      <section className={styles.panel} aria-labelledby="conversaciones">
        <h2 id="conversaciones">Conversaciones con Lemon</h2>
        <p>Como tutor puedes leerlas, sin cambiarlas. El alumno ve un aviso en cada una.</p>
        <Link href={`/admin/cuentas/${student.id}/conversaciones`} className="button button-secondary">
          Ver sus conversaciones
        </Link>
      </section>

      <section className={styles.panel} aria-labelledby="limite">
        <h2 id="limite">Límite diario</h2>
        <DailyLimitForm
          id={student.id}
          customLimit={student.daily_reply_limit}
          ageDefault={defaultDailyReplies(student.age_band)}
        />
      </section>

      <section className={styles.panel} aria-labelledby="datos">
        <h2 id="datos">Editar datos</h2>
        <EditAccountForm
          id={student.id}
          username={student.username}
          ageBand={student.age_band}
          consentAlreadyGiven={Boolean(student.activeConsent)}
        />
      </section>

      <section className={styles.panel} aria-labelledby="contrasena">
        <h2 id="contrasena">Restablecer contraseña</h2>
        <ResetPasswordForm id={student.id} username={student.username} />
      </section>

      <section className={styles.panel} aria-labelledby="estado">
        <h2 id="estado">Estado de la cuenta</h2>
        <AccountStatusForm id={student.id} username={student.username} active={student.active} />
      </section>
    </>
  );
}
