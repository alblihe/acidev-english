import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ageBandLabel } from "@/lib/accounts";
import { formatCount, formatDay, formatNumber, formatRecording, formatUsd, getUsagePanel } from "@/lib/admin/usage";
import { DAILY_SECONDS_PER_PERSON } from "@/lib/ai/transcription";
import { requireAdmin } from "@/lib/auth/session";
import { getVoiceUsage, MONTHLY_CHARACTERS } from "@/lib/voice/service";
import styles from "../admin.module.css";

export const metadata: Metadata = { title: "Uso y límites" };

const PERIODS = [7, 30];

export default function UsagePage({ searchParams }: PageProps<"/admin/uso">) {
  return (
    <Suspense fallback={<p role="status">Cargando el uso…</p>}>
      <Usage searchParams={searchParams} />
    </Suspense>
  );
}

async function Usage({ searchParams }: Pick<PageProps<"/admin/uso">, "searchParams">) {
  const profile = await requireAdmin();
  const { dias } = await searchParams;
  const period = PERIODS.find((days) => String(days) === dias) ?? PERIODS[0];
  const [{ people, byAge, costThisMonth, budget, micThisMonth }, voice] = await Promise.all([
    getUsagePanel(profile.id, period),
    getVoiceUsage(profile.id),
  ]);

  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href="/admin">← Panel de administración</Link>
      </nav>

      <div className={styles.header}>
        <div>
          <span className="pixel-badge" data-tone="orange">
            Área restringida
          </span>
          <h1 className={styles.title}>Uso y límites</h1>
        </div>
        <nav aria-label="Periodo" className={styles.headerLinks}>
          {PERIODS.map((days) => (
            <Link
              key={days}
              href={`/admin/uso?dias=${days}`}
              aria-current={days === period ? "page" : undefined}
              className={`button button-small ${days === period ? "button-primary" : "button-secondary"}`}
            >
              {days} días
            </Link>
          ))}
        </nav>
      </div>

      <section className={styles.panel} aria-labelledby="gasto">
        <h2 id="gasto">Gasto de este mes</h2>
        <p>
          <strong>{formatUsd(costThisMonth)}</strong>{" "}
          {budget > 0 ? `de un máximo de ${formatUsd(budget)}.` : "· Todavía no hay un presupuesto fijado."}
        </p>
        <p className={styles.note}>Incluye toda la app. Las respuestas del modo demostración cuestan 0 $.</p>
        <p>
          Micrófono: <strong>{formatRecording(micThisMonth.seconds)}</strong> de grabación,{" "}
          {formatUsd(micThisMonth.cost)} ya incluidos en el gasto.
        </p>
        <p>
          Voz natural: <strong>{voice.thisMonth.toLocaleString("es-ES")}</strong> de{" "}
          {MONTHLY_CHARACTERS.toLocaleString("es-ES")} caracteres.
        </p>
      </section>

      {people.length === 0 ? (
        <section className={styles.empty} aria-labelledby="sin-cuentas">
          <h2 id="sin-cuentas">Todavía no hay cuentas de alumno</h2>
          <p>Cuando las crees, aquí verás cuánto practica cada persona.</p>
        </section>
      ) : (
        <>
          <section className={styles.panel} aria-labelledby="edades">
            <h2 id="edades">Comparación por edad</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Edad</th>
                  <th scope="col">Personas</th>
                  <th scope="col">Respuestas al día</th>
                  <th scope="col">Minutos al día</th>
                  <th scope="col">Coste por respuesta</th>
                </tr>
              </thead>
              <tbody>
                {byAge.map(({ ageBand, people: count, totals }) => (
                  <tr key={ageBand}>
                    <th scope="row">{ageBandLabel(ageBand)}</th>
                    <td data-label="Personas">{count}</td>
                    <td data-label="Respuestas al día">{formatNumber(totals.repliesPerDay)}</td>
                    <td data-label="Minutos al día">{formatNumber(totals.minutesPerDay)}</td>
                    <td data-label="Coste por respuesta">{formatUsd(totals.costPerReply, 4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.note}>
              Son medias por persona en los días en que ha practicado. Los minutos son aproximados:
              suman el tiempo entre respuestas y cada pausa de más de 5 minutos cuenta como 1.
            </p>
          </section>

          {people.map((person) => (
            <section key={person.id} className={styles.panel} aria-labelledby={`persona-${person.id}`}>
              <h2 id={`persona-${person.id}`}>{person.username}</h2>
              <dl className={styles.details}>
                <dt>Edad</dt>
                <dd>{ageBandLabel(person.ageBand)}</dd>
                <dt>Hoy</dt>
                <dd>
                  {person.repliesToday} de {formatCount(person.limit, "respuesta")}
                  {person.customLimit === null ? " (límite de su edad)" : " (límite propio)"}
                </dd>
                <dt>Días con práctica</dt>
                <dd>
                  {person.totals.activeDays} de {period}
                </dd>
                <dt>Media por día de práctica</dt>
                <dd>
                  {formatCount(person.totals.repliesPerDay, "respuesta")} y{" "}
                  {formatCount(person.totals.minutesPerDay, "minuto")}
                </dd>
                <dt>Micrófono</dt>
                <dd>
                  Hoy, {formatRecording(person.micSecondsToday)} de {formatRecording(DAILY_SECONDS_PER_PERSON)} ·{" "}
                  {formatRecording(person.totals.micSeconds)} en {period} días
                </dd>
                <dt>Coste del periodo</dt>
                <dd>{formatUsd(person.totals.totalCost)}</dd>
              </dl>
              {person.days.length > 0 && (
                <details>
                  <summary>Ver día a día</summary>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th scope="col">Día</th>
                        <th scope="col">Respuestas</th>
                        <th scope="col">Minutos</th>
                        <th scope="col">Micrófono</th>
                        <th scope="col">Coste</th>
                      </tr>
                    </thead>
                    <tbody>
                      {person.days.map((day) => (
                        <tr key={day.day}>
                          <th scope="row">{formatDay(day.day)}</th>
                          <td data-label="Respuestas">{day.replies}</td>
                          <td data-label="Minutos">{formatNumber(day.minutes)}</td>
                          <td data-label="Micrófono">{day.micSeconds > 0 ? formatRecording(day.micSeconds) : "—"}</td>
                          <td data-label="Coste">{formatUsd(day.cost + day.micCost, 4)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </details>
              )}
              <p>
                <Link href={`/admin/cuentas/${person.id}?abrir=limite`}>Cambiar el límite de {person.username}</Link>
              </p>
            </section>
          ))}
        </>
      )}
    </>
  );
}
