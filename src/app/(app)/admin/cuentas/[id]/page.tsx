import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ageBandLabel, defaultDailyReplies, needsGuardianConsent } from "@/lib/accounts";
import { formatDate, getStudent } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import { CONSENT_VERSION } from "@/lib/consent";
import { AccountStatusForm } from "../../_components/AccountStatusForm";
import { GiveConsentForm, WithdrawAccountForm, WithdrawVoiceForm } from "../../_components/ConsentForms";
import { DeleteAccountForm } from "../../_components/DeleteAccountForm";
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
  permisos: "Permisos guardados.",
  "sin-voz": "Permiso retirado. Ahora usa la voz de su dispositivo.",
  "sin-permiso": "Permisos retirados y cuenta desactivada. Si quieres eliminar también sus datos, borra la cuenta.",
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

function describeConsent(consent: { granted_at: string; consent_text_version: string } | null) {
  if (!consent) return "Sin permiso";
  return `Dado el ${formatDate(consent.granted_at)} (texto ${consent.consent_text_version})`;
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
  const isYoung = needsGuardianConsent(student.age_band);
  const { accountConsent, voiceConsent } = student;
  const accountIsCurrent = accountConsent?.consent_text_version === CONSENT_VERSION;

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
          <dt>Contraseña</dt>
          <dd>{student.must_change_password ? "Temporal, pendiente de cambiar" : "Elegida por el alumno"}</dd>
          <dt>Cuenta creada</dt>
          <dd>{formatDate(student.created_at)}</dd>
        </dl>
      </section>

      {isYoung && (
        <section className={styles.panel} aria-labelledby="permisos">
          <h2 id="permisos">Permisos del tutor</h2>
          <dl className={styles.details}>
            <dt>1. Cuenta y conversaciones</dt>
            <dd>{describeConsent(accountConsent)}</dd>
            <dt>2. Voz natural de Lemon</dt>
            <dd>{describeConsent(voiceConsent)}</dd>
          </dl>
          {accountConsent && !accountIsCurrent && (
            <p className={styles.spaced}>
              Aceptaste un texto anterior. La cuenta sigue funcionando, pero conviene que leas y aceptes el
              nuevo: explica quién lee las conversaciones y permite activar la voz natural.
            </p>
          )}
          {(!accountIsCurrent || !voiceConsent) && (
            <GiveConsentForm id={student.id} onlyOptional={accountIsCurrent} />
          )}
          {voiceConsent && <WithdrawVoiceForm id={student.id} />}
          {accountConsent && <WithdrawAccountForm id={student.id} username={student.username} />}
        </section>
      )}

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
          consentElsewhere={isYoung || Boolean(accountConsent)}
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

      <section className={styles.panel} aria-labelledby="borrar">
        <h2 id="borrar">Borrar la cuenta</h2>
        <DeleteAccountForm id={student.id} username={student.username} />
      </section>
    </>
  );
}
