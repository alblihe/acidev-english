import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, Suspense } from "react";

import { ageBandLabel, defaultDailyReplies } from "@/lib/accounts";
import { formatDate, getStudent } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import {
  AI_PROFILE_VERSIONS,
  CONSENT_PERMISSIONS,
  CURRENT_ACCOUNT_VERSIONS,
  managedPurposes,
  permissionsFor,
} from "@/lib/consent";
import { AccountStatusForm } from "../../_components/AccountStatusForm";
import { GiveConsentForm, WithdrawAccountForm, WithdrawOptionalForm } from "../../_components/ConsentForms";
import { DeleteAccountForm } from "../../_components/DeleteAccountForm";
import { EditAccountForm } from "../../_components/EditAccountForm";
import { DailyLimitForm } from "../../_components/DailyLimitForm";
import { LevelForm, ResetOnboardingForm } from "../../_components/LearningProfileForms";
import { goalLabels, levelLabel, spanishHelpLabel } from "@/lib/learning";
import { ResetPasswordForm } from "../../_components/ResetPasswordForm";
import styles from "../../admin.module.css";

export const metadata: Metadata = { title: "Cuenta de alumno" };

const NOTICES: Record<string, string> = {
  creada: "Cuenta creada. Dale al alumno su usuario y la contraseña temporal: tendrá que cambiarla al entrar.",
  guardada: "Cambios guardados.",
  restablecida: "Contraseña restablecida. La anterior ya no funciona; tendrá que cambiar esta al entrar.",
  desactivada: "Cuenta desactivada. Ya no puede entrar.",
  permisos: "Permisos guardados.",
  "sin-ia": "Permiso retirado. Lemon solo dará respuestas de ejemplo a esta cuenta.",
  "sin-voz": "Permiso retirado. Ahora usa la voz de su dispositivo.",
  "sin-microfono": "Permiso retirado. Ya no puede usar el micrófono; puede seguir escribiendo.",
  "sin-permiso": "Permisos retirados y cuenta desactivada. Si quieres eliminar también sus datos, borra la cuenta.",
  limite: "Límite diario guardado.",
  nivel: "Nivel guardado. Lemon lo usará desde su próxima respuesta.",
  "perfil-inicial": "Cuando vuelva a entrar, repetirá el perfil inicial con lo que eligió ya marcado.",
  reactivada: "Cuenta reactivada. Ya puede volver a entrar.",
};

export default function AccountPage({ params, searchParams }: PageProps<"/admin/cuentas/[id]">) {
  return (
    <Suspense fallback={<p role="status">Cargando la cuenta…</p>}>
      <Account params={params} searchParams={searchParams} />
    </Suspense>
  );
}

const LEVEL_SOURCES: Record<string, string> = {
  alumno: "lo eligió el alumno",
  test: "según el test",
  admin: "lo fijaste tú",
};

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
  const { accountConsent, voiceConsent, aiConsent, micConsent } = student;
  const consents = { cuenta: accountConsent, voz_natural: voiceConsent, ia: aiConsent, microfono: micConsent };
  const accountIsCurrent = CURRENT_ACCOUNT_VERSIONS.includes(accountConsent?.consent_text_version ?? "");
  const purposes = permissionsFor(student.age_band);
  // Un permiso 1 antiguo se vuelve a pedir con el texto nuevo.
  const aiIsCurrent = AI_PROFILE_VERSIONS.includes(aiConsent?.consent_text_version ?? "");
  const missing = purposes.filter((purpose) =>
    purpose === "cuenta" ? !accountIsCurrent : purpose === "ia" ? !aiIsCurrent : !consents[purpose],
  );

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

      {purposes.length > 0 && (
        <section className={styles.panel} aria-labelledby="permisos">
          <h2 id="permisos">Permisos del tutor</h2>
          <dl className={styles.details}>
            {CONSENT_PERMISSIONS.filter(({ purpose }) => purposes.includes(purpose)).map(({ purpose, title }) => (
              <Fragment key={purpose}>
                <dt>{title}</dt>
                <dd>{describeConsent(consents[purpose])}</dd>
              </Fragment>
            ))}
          </dl>
          {accountConsent && !accountIsCurrent && (
            <p className={styles.spaced}>
              Aceptaste un texto anterior. La cuenta sigue funcionando, pero conviene que leas y aceptes el
              nuevo: explica quién lee las conversaciones y permite activar la voz natural.
            </p>
          )}
          {aiConsent && !aiIsCurrent && (
            <p className={styles.spaced}>
              El permiso 3 es de un texto anterior. Lemon sigue respondiendo, pero sin tener en cuenta su nivel ni
              sus objetivos. Para que los use, vuelve a darlo con el texto nuevo.
            </p>
          )}
          {missing.length > 0 && (
            <GiveConsentForm id={student.id} ageBand={student.age_band!} purposes={missing} />
          )}
          {voiceConsent && (
            <WithdrawOptionalForm id={student.id} purpose="voz_natural" label="Retirar el permiso de la voz" />
          )}
          {aiConsent && <WithdrawOptionalForm id={student.id} purpose="ia" label="Retirar el permiso de la IA" />}
          {micConsent && (
            <WithdrawOptionalForm id={student.id} purpose="microfono" label="Retirar el permiso del micrófono" />
          )}
          {accountConsent && <WithdrawAccountForm id={student.id} username={student.username} />}
        </section>
      )}

      <section className={styles.panel} aria-labelledby="aprendizaje">
        <h2 id="aprendizaje">Perfil de aprendizaje</h2>
        <dl className={styles.details}>
          <dt>Nivel de inglés</dt>
          <dd>
            {levelLabel(student.english_level)}
            {student.english_level_source && ` · ${LEVEL_SOURCES[student.english_level_source] ?? ""}`}
          </dd>
          <dt>Objetivos</dt>
          <dd>{goalLabels(student.learning_goals).join(", ") || "Sin indicar"}</dd>
          <dt>Ayuda en español</dt>
          <dd>{spanishHelpLabel(student.spanish_help)}</dd>
          <dt>Perfil inicial</dt>
          <dd>{student.onboarded_at ? `Completado el ${formatDate(student.onboarded_at)}` : "Pendiente: lo hará al entrar"}</dd>
          <dt>Último test de nivel</dt>
          <dd>
            {student.lastTest
              ? `${formatDate(student.lastTest.created_at)}: ${student.lastTest.correct} de ${student.lastTest.answered} aciertos (test ${student.lastTest.kind}), sugiere ${levelLabel(student.lastTest.suggested_level)}`
              : "No lo ha hecho"}
          </dd>
        </dl>
        <LevelForm id={student.id} level={student.english_level} />
        {student.onboarded_at && <ResetOnboardingForm id={student.id} />}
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
          managed={managedPurposes(student.age_band, Boolean(accountConsent))}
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
