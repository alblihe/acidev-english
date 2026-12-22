import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { ageBandLabel, defaultDailyReplies } from "@/lib/accounts";
import { formatDate, getStudent } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import {
  acceptedConsentText,
  AI_EXERCISE_VERSIONS,
  AI_PROFILE_VERSIONS,
  AI_WRITING_VERSIONS,
  CONSENT_PERMISSIONS,
  CONSENT_RIGHTS,
  CONSENT_VERSION,
  GUARDIAN_STATEMENT,
  CURRENT_ACCOUNT_VERSIONS,
  managedPurposes,
  permissionsFor,
  type ConsentPurpose,
} from "@/lib/consent";
import { ARCADE_GAMES } from "@/lib/arcade/content";
import { getArcade } from "@/lib/arcade/service";
import { getReviewSummary } from "@/lib/review/service";
import { getExams } from "@/lib/exam/service";
import { getJourney, journeyLevel } from "@/lib/journey/service";
import { getShowcase } from "@/lib/rewards/service";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { formatDay, formatDuration, getProgress, getWeakTopics, percentage, plural } from "@/lib/progress";
import { getWeeklyReport } from "@/lib/report";
import { findSong } from "@/lib/songs/content";
import { AccountStatusForm } from "../../_components/AccountStatusForm";
import { ArcadeForm } from "../../_components/ArcadeForm";
import { ActionMenu } from "../../_components/ActionMenu";
import { GiveConsentForm, WithdrawConsentsForm, type ConsentTextBlock } from "../../_components/ConsentForms";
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
  "sin-pronunciacion": "Permiso retirado. Ya no verá los ejercicios de pronunciación.",
  "sin-permiso": "Permisos retirados y cuenta desactivada. Si quieres eliminar también sus datos, borra la cuenta.",
  "sin-varios": "Permisos retirados. La cuenta sigue funcionando con lo que queda autorizado.",
  limite: "Límite diario guardado.",
  arcade: "Arcade activado. Ya le aparece en el menú y en Inicio.",
  "sin-arcade": "Arcade apagado. Ya no puede jugar; sus fichas se guardan.",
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

const SOURCES: Record<string, string> = {
  tema: "Tema",
  conversacion: "Conversación",
  escena: "Escena",
  nivel: "Nivel",
  juego: "Juego",
  listening: "Listening",
};

const LEVEL_SOURCES: Record<string, string> = {
  alumno: "lo eligió el alumno",
  test: "según el test o la prueba de nivel",
  admin: "lo fijaste tú",
};

/** Qué cláusula enseñar: la que se aceptó y, si ha cambiado, también la actual. */
function consentTexts(
  purpose: ConsentPurpose,
  current: string,
  consent: { consent_text_version: string } | null,
): { texts: ConsentTextBlock[]; note?: string } {
  const currentBlock = { label: `Texto actual (${CONSENT_VERSION})`, body: current };
  if (!consent) return { texts: [currentBlock] };

  const version = consent.consent_text_version;
  const accepted = acceptedConsentText(purpose, version);
  if (!accepted) return { texts: [currentBlock], note: `No se conserva el texto de la versión ${version}.` };

  const texts = [{ label: `Texto aceptado (${version})`, body: accepted.text }];
  if (accepted.statement !== GUARDIAN_STATEMENT) {
    texts.push({ label: "Declaración aceptada", body: accepted.statement });
  }
  if (accepted.text !== current) return { texts: [...texts, currentBlock] };
  return { texts, note: version === CONSENT_VERSION ? undefined : "Es igual que el texto actual." };
}

function describeConsent(consent: { granted_at: string; consent_text_version: string } | null) {
  if (!consent) return "Sin permiso";
  return `Dado el ${formatDate(consent.granted_at)} (texto ${consent.consent_text_version})`;
}

async function Account({ params, searchParams }: Pick<PageProps<"/admin/cuentas/[id]">, "params" | "searchParams">) {
  await requireAdmin();
  const [{ id }, { aviso, abrir, informe }] = await Promise.all([params, searchParams]);
  const student = await getStudent(id);
  if (!student) notFound();
  const reportWeek = informe === "pasada" ? "pasada" : "esta";
  const [
    { current: month, all, week, weeksMet, achievements },
    weakTopics,
    journey,
    prizes,
    exams,
    arcade,
    review,
    report,
  ] = await Promise.all([
    getProgress(id, "mes"),
    getWeakTopics(id),
    getJourney(id, journeyLevel(student)),
    getShowcase(id),
    getExams(id, journeyLevel(student)),
    getArcade(id),
    getReviewSummary(id),
    getWeeklyReport(id, student.daily_minutes, reportWeek),
  ]);
  const change = report.seconds - report.previousSeconds;
  const exam = exams.find(({ passed }) => passed) ?? exams[0];
  const earned = achievements.filter((item) => item.earnedOn);

  const notice = typeof aviso === "string" ? NOTICES[aviso] : undefined;
  const { accountConsent, voiceConsent, aiConsent, micConsent, pronunciationConsent } = student;
  const consents = {
    cuenta: accountConsent,
    voz_natural: voiceConsent,
    ia: aiConsent,
    microfono: micConsent,
    pronunciacion: pronunciationConsent,
  };
  const accountIsCurrent = CURRENT_ACCOUNT_VERSIONS.includes(accountConsent?.consent_text_version ?? "");
  const purposes = permissionsFor(student.age_band);
  // Un permiso 1 antiguo se vuelve a pedir con el texto nuevo.
  const aiVersion = aiConsent?.consent_text_version ?? "";
  const aiIsCurrent = AI_WRITING_VERSIONS.includes(aiVersion);
  const aiHasExercises = AI_EXERCISE_VERSIONS.includes(aiVersion);
  const aiHasProfile = AI_PROFILE_VERSIONS.includes(aiVersion);
  const missing = purposes.filter((purpose) =>
    purpose === "cuenta" ? !accountIsCurrent : purpose === "ia" ? !aiIsCurrent : !consents[purpose],
  );

  const limit = student.daily_reply_limit ?? defaultDailyReplies(student.age_band);
  const rows = CONSENT_PERMISSIONS.filter(({ purpose }) => purposes.includes(purpose)).map(
    ({ purpose, title, text }) => ({
      purpose,
      title,
      status: describeConsent(consents[purpose]),
      given: Boolean(consents[purpose]),
      ...consentTexts(purpose, text, consents[purpose]),
    }),
  );
  const commonTexts = [
    { label: "Tus derechos", body: CONSENT_RIGHTS },
    { label: "Declaración del tutor", body: GUARDIAN_STATEMENT },
  ];
  const opened = typeof abrir === "string" ? abrir : undefined;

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
          <div className={styles.person}>
            <Avatar id={student.avatar} size={56} />
            <h1 className={styles.title}>{student.username}</h1>
          </div>
        </div>
        <div className={styles.headerActions}>
          <span className={`${styles.status} ${student.active ? styles.active : styles.inactive}`}>
            {student.active ? "Activa" : "Desactivada"}
          </span>
          <Link href={`/admin/cuentas/${student.id}/conversaciones`} className="button button-secondary button-small">
            <Icon name="chat" size={18} />
            Ver conversaciones
          </Link>
          <Link href={`/admin/cuentas/${student.id}/textos`} className="button button-secondary button-small">
            <Icon name="edit" size={18} />
            Ver textos
          </Link>
          <Link href={`/admin/cuentas/${student.id}/cajon`} className="button button-secondary button-small">
            <Icon name="box" size={18} />
            Ver su cajón
          </Link>
        </div>
      </div>

      <section className={styles.panel} aria-labelledby="resumen">
        <h2 id="resumen">Resumen</h2>
        <dl className={styles.details}>
          <dt>Tramo de edad</dt>
          <dd>{ageBandLabel(student.age_band)}</dd>
          <dt>Contraseña</dt>
          <dd>{student.must_change_password ? "Temporal, pendiente de cambiar" : "Elegida por el alumno"}</dd>
          <dt>Límite diario</dt>
          <dd>
            {limit} {limit === 1 ? "respuesta" : "respuestas"} de Lemon
            {student.daily_reply_limit === null ? " (el de su edad)" : " (lo fijaste tú)"}
          </dd>
          <dt>Cuenta creada</dt>
          <dd>{formatDate(student.created_at)}</dd>
        </dl>
      </section>

      {purposes.length > 0 && (
        <section className={styles.panel} aria-labelledby="permisos">
          <h2 id="permisos">Permisos del tutor</h2>
          <WithdrawConsentsForm id={student.id} username={student.username} rows={rows} common={commonTexts} />
          {accountConsent && !accountIsCurrent && (
            <p className={styles.spaced}>
              Aceptaste un texto anterior. La cuenta sigue funcionando, pero conviene que leas y aceptes el nuevo:
              explica quién lee las conversaciones y permite activar la voz natural.
            </p>
          )}
          {aiConsent && !aiIsCurrent && (
            <p className={styles.spaced}>
              {aiHasExercises
                ? "El permiso 3 es de un texto anterior. Todo sigue funcionando igual, pero Lemon no puede corregir sus textos de Writing ni explicarle textos en Descifra. Para eso, vuelve a darlo con el texto nuevo."
                : aiHasProfile
                  ? "El permiso 3 es de un texto anterior. Lemon sigue respondiendo según su nivel y sus objetivos, pero los ejercicios son de ejemplo y no puede practicar un tema. Para que los prepare Lemon, vuelve a darlo con el texto nuevo."
                  : "El permiso 3 es de un texto anterior. Lemon sigue respondiendo, pero sin tener en cuenta su nivel ni sus objetivos, y los ejercicios son de ejemplo. Para que los use, vuelve a darlo con el texto nuevo."}
            </p>
          )}
          {missing.length > 0 && (
            <ActionMenu
              label="Dar permisos"
              defaultOpen={
                (purposes.includes("cuenta") && !accountConsent) || opened === "permisos" ? "permisos" : undefined
              }
              items={[
                {
                  key: "permisos",
                  label: "Dar permisos que faltan",
                  icon: "shield",
                  content: <GiveConsentForm id={student.id} ageBand={student.age_band!} purposes={missing} />,
                },
              ]}
            />
          )}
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
          <dd>
            {student.onboarded_at
              ? `Completado el ${formatDate(student.onboarded_at)}`
              : "Pendiente: lo hará al entrar"}
          </dd>
          <dt>Último test de nivel</dt>
          <dd>
            {student.lastTest
              ? `${formatDate(student.lastTest.created_at)}: ${student.lastTest.correct} de ${student.lastTest.answered} aciertos (test ${student.lastTest.kind}), sugiere ${levelLabel(student.lastTest.suggested_level)}`
              : "No lo ha hecho"}
          </dd>
          <dt>Prueba de nivel</dt>
          <dd>
            {exam
              ? `${SCENE_LEVELS[journey.level]}: ${exam.passed ? "superada" : "no superada"} el ${formatDay(exam.day)}, ${exam.correct} de ${exam.total}${exams.length > 1 ? ` (${exams.length} intentos)` : ""}`
              : journey.conquered
                ? "Ya puede hacerla"
                : "Se abre al conquistar el castillo del mapa"}
            {exam?.passed &&
              student.english_level_source === "admin" &&
              ". Como su nivel lo fijaste tú, súbelo con «Cambiar nivel» si te parece bien"}
          </dd>
          <dt>Repaso</dt>
          <dd>
            {plural(review.learned, "palabra o expresión aprendida", "palabras y expresiones aprendidas")} ·{" "}
            {review.due} para repasar hoy · {review.total} en el repaso
          </dd>
          <dt>Arcade</dt>
          <dd>
            {student.arcade_enabled ? "Activado" : "Apagado"} · {plural(arcade.tokens, "ficha", "fichas")} ·{" "}
            {plural(arcade.played, "partida", "partidas")}
            {arcade.records.size > 0 &&
              ` · Récords: ${ARCADE_GAMES.filter(({ slug }) => arcade.records.has(slug))
                .map(({ slug, titleEs }) => `${titleEs.toLowerCase()} ${arcade.records.get(slug)}`)
                .join(", ")}`}
          </dd>
        </dl>
        <ActionMenu
          label="Acciones del perfil de aprendizaje"
          defaultOpen={opened}
          items={[
            {
              key: "nivel",
              label: "Cambiar nivel",
              icon: "level",
              content: <LevelForm id={student.id} level={student.english_level} />,
            },
            ...(student.onboarded_at
              ? [
                  {
                    key: "perfil-inicial",
                    label: "Repetir perfil inicial",
                    icon: "refresh" as const,
                    content: <ResetOnboardingForm id={student.id} />,
                  },
                ]
              : []),
          ]}
        />
      </section>

      <section className={styles.panel} aria-labelledby="informe">
        <div className={styles.reportHeader}>
          <h2 id="informe">Informe de la semana</h2>
          <nav aria-label="Semana del informe" className={styles.periods}>
            <Link
              href={`/admin/cuentas/${student.id}#informe`}
              aria-current={reportWeek === "esta" ? "page" : undefined}
            >
              Esta semana
            </Link>
            <Link
              href={`/admin/cuentas/${student.id}?informe=pasada#informe`}
              aria-current={reportWeek === "pasada" ? "page" : undefined}
            >
              La semana pasada
            </Link>
          </nav>
        </div>
        <p className={styles.muted}>
          Del {formatDay(report.from)} al {formatDay(report.to)}
          {reportWeek === "esta" && ", hasta hoy"}.
        </p>
        <dl className={styles.details}>
          <dt>Tiempo de práctica</dt>
          <dd>
            {formatDuration(report.seconds)} ·{" "}
            {change === 0
              ? "lo mismo que la semana anterior"
              : `${formatDuration(Math.abs(change))} ${change > 0 ? "más" : "menos"} que la semana anterior`}
          </dd>
          <dt>Días practicados</dt>
          <dd>
            {plural(report.days, "día", "días")} · {plural(report.goalDays, "día", "días")} con su meta de{" "}
            {student.daily_minutes} minutos
          </dd>
          <dt>Temas trabajados</dt>
          <dd>
            {report.topics.length ? (
              <ul className={styles.reportList}>
                {report.topics.map((item) => (
                  <li key={item.topic}>
                    {item.topic}: {plural(item.rounds, "ronda", "rondas")}, {item.correct} de {item.total} aciertos
                  </li>
                ))}
              </ul>
            ) : (
              "Ninguna ronda terminada"
            )}
          </dd>
          <dt>Errores que se repiten</dt>
          <dd>
            {report.errors.length ? (
              <ul className={styles.reportList}>
                {report.errors.map((item) => (
                  <li key={item.prompt}>
                    <span lang="en">{item.prompt}</span> · lo correcto es «<span lang="en">{item.answer}</span>» ·
                    fallado {item.times} veces
                  </li>
                ))}
              </ul>
            ) : (
              "Ninguno: no ha vuelto a fallar ningún reto en el repaso"
            )}
          </dd>
          <dt>Palabras aprendidas</dt>
          <dd>
            {report.learned.length ? (
              <>
                {plural(report.learned.length, "palabra o expresión", "palabras y expresiones")}:{" "}
                <span lang="en">{report.learned.join(" · ")}</span>
              </>
            ) : (
              "Ninguna nueva"
            )}
          </dd>
        </dl>
      </section>

      <section className={styles.panel} aria-labelledby="progreso">
        <h2 id="progreso">Progreso</h2>
        <dl className={styles.details}>
          <dt>Días practicados</dt>
          <dd>
            {month.days} este mes · {all.days} en total
          </dd>
          <dt>Tiempo de práctica</dt>
          <dd>
            {formatDuration(month.seconds)} este mes · {formatDuration(all.seconds)} en total
          </dd>
          <dt>Retos este mes</dt>
          <dd>{plural(month.rounds, "ronda completada", "rondas completadas")}</dd>
          <dt>Writing este mes</dt>
          <dd>{plural(month.writings, "texto escrito", "textos escritos")}</dd>
          <dt>Descifra este mes</dt>
          <dd>{plural(month.decoded, "texto descifrado", "textos descifrados")}</dd>
          <dt>Aciertos este mes</dt>
          <dd>
            Conversaciones: {percentage(month.conversation)} · Temas: {percentage(month.topic)} · Escenas:{" "}
            {percentage(month.scene)} · Listening: {percentage(month.listening)} · Juegos y canciones:{" "}
            {percentage(month.game)}
          </dd>
          <dt>Temas para repasar</dt>
          <dd>
            {weakTopics.map((item) => `${item.topic} (${item.correct} de ${item.total})`).join(" · ") || "Ninguno"}
          </dd>
          <dt>Puntos</dt>
          <dd>{all.points.toLocaleString("es-ES")} en total</dd>
          <dt>Objetivo semanal</dt>
          <dd>
            {week.days} de {plural(student.weekly_goal, "día", "días")} esta semana ·{" "}
            {plural(weeksMet, "semana cumplida", "semanas cumplidas")} en total
          </dd>
          <dt>Mapa</dt>
          <dd>
            {SCENE_LEVELS[journey.level]}: {journey.passed} de {journey.total} paradas superadas
            {journey.conquered && " · castillo conquistado"}
          </dd>
          <dt>Premios</dt>
          <dd>
            {plural(prizes.cups, "copa", "copas")} · {plural(prizes.medals, "medalla", "medallas")} ·{" "}
            {plural(prizes.chests, "cofre", "cofres")}
          </dd>
          <dt>Logros</dt>
          <dd>
            {earned.length} de {achievements.length}
            {earned.length > 0 && `: ${earned.map((item) => item.name).join(" · ")}`}
          </dd>
        </dl>
      </section>

      <section className={styles.panel} aria-labelledby="retos">
        <h2 id="retos">Retos</h2>
        {student.rounds.length === 0 ? (
          <p>Todavía no ha hecho ninguna ronda.</p>
        ) : (
          <table className={styles.table}>
            <caption className="visually-hidden">Últimas rondas de retos</caption>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Sobre</th>
                <th scope="col">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {student.rounds.map((round) => (
                <tr key={round.id}>
                  <th scope="row" data-label="Fecha">
                    {formatDate(round.created_at)}
                  </th>
                  <td data-label="Sobre">
                    {round.topic === null
                      ? "Conversación privada"
                      : `${findSong(round.scene ?? "") ? "Canción" : SOURCES[round.source]}: ${round.topic}`}
                    {round.provider === "demo" && " (de ejemplo)"}
                  </td>
                  <td data-label="Resultado">
                    {round.answered < round.total
                      ? `Sin terminar: ${round.correct} de ${round.answered} contestados`
                      : `${round.correct} de ${round.total} aciertos`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className={styles.panel} aria-labelledby="acciones">
        <h2 id="acciones">Acciones de la cuenta</h2>
        <ActionMenu
          label="Acciones de la cuenta"
          defaultOpen={opened}
          items={[
            {
              key: "datos",
              label: "Editar datos",
              icon: "edit",
              content: (
                <EditAccountForm
                  id={student.id}
                  username={student.username}
                  ageBand={student.age_band}
                  managed={managedPurposes(student.age_band, Boolean(accountConsent))}
                />
              ),
            },
            {
              key: "limite",
              label: "Límite diario",
              icon: "gauge",
              content: (
                <DailyLimitForm
                  id={student.id}
                  customLimit={student.daily_reply_limit}
                  ageDefault={defaultDailyReplies(student.age_band)}
                />
              ),
            },
            {
              key: "arcade",
              label: student.arcade_enabled ? "Apagar el Arcade" : "Activar el Arcade",
              icon: "arcade",
              content: <ArcadeForm id={student.id} username={student.username} enabled={student.arcade_enabled} />,
            },
            {
              key: "contrasena",
              label: "Contraseña",
              icon: "key",
              content: <ResetPasswordForm id={student.id} username={student.username} />,
            },
            {
              key: "estado",
              label: student.active ? "Desactivar" : "Reactivar",
              icon: student.active ? "power" : "refresh",
              content: <AccountStatusForm id={student.id} username={student.username} active={student.active} />,
            },
            {
              key: "borrar",
              label: "Borrar la cuenta",
              icon: "trash",
              danger: true,
              content: <DeleteAccountForm id={student.id} username={student.username} />,
            },
          ]}
        />
      </section>
    </>
  );
}
