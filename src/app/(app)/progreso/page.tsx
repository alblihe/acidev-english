import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { LEVELS } from "@/lib/learning";
import { getReviewSummary } from "@/lib/review/service";
import { planIndex, WEEK_PLAN } from "@/lib/week-plan";
import {
  formatDay,
  formatDuration,
  getProgress,
  getWeakTopics,
  madridDay,
  percentage,
  plural,
  type Period,
} from "@/lib/progress";
import { ActivityChart } from "./_components/ActivityChart";
import { WeeklyGoalForm } from "./_components/WeeklyGoalForm";
import { DailyGoalForm } from "./_components/DailyGoalForm";
import styles from "./progreso.module.css";

export const metadata: Metadata = { title: "Mi progreso" };

const PERIODS: { value: Period; label: string; text: string }[] = [
  { value: "semana", label: "Semana", text: "esta semana" },
  { value: "mes", label: "Mes", text: "este mes" },
];

export default function ProgressPage({ searchParams }: PageProps<"/progreso">) {
  return (
    <Suspense fallback={<p role="status">Cargando tu progreso…</p>}>
      <Progress searchParams={searchParams} />
    </Suspense>
  );
}

async function Progress({ searchParams }: Pick<PageProps<"/progreso">, "searchParams">) {
  const profile = await requireUser();
  const { ver } = await searchParams;
  const period = PERIODS.find((item) => item.value === ver) ?? PERIODS[0];
  const [{ chart, current, all, week, weeksMet, achievements, minutesToday }, weakTopics, review] = await Promise.all([
    getProgress(profile.id, period.value),
    getWeakTopics(profile.id),
    getReviewSummary(profile.id),
  ]);
  const level = LEVELS.find((item) => item.value === profile.english_level);
  const goal = profile.weekly_goal;
  const daily = profile.daily_minutes;
  const todayIndex = planIndex(madridDay());
  const earned = achievements.filter((item) => item.earnedOn).length;
  const results = [
    { label: "Sobre tus conversaciones", score: current.conversation },
    { label: "Sobre temas y niveles", score: current.topic },
    { label: "Sobre escenas", score: current.scene },
    { label: "En listening", score: current.listening },
    { label: "En juegos y canciones", score: current.game },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Tu camino"
        title="Mi progreso"
        action={
          <nav aria-label="Periodo" className={styles.periods}>
            {PERIODS.map((item) => (
              <Link
                key={item.value}
                href={item.value === "semana" ? "/progreso" : `/progreso?ver=${item.value}`}
                aria-current={item === period ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        }
      />

      <dl className={styles.stats}>
        <div>
          <dt>Nivel de inglés</dt>
          <dd>
            <strong>{level?.label ?? "Sin indicar"}</strong>
            {level && <span>{level.detail}</span>}
            <Link href="/empezar">Cambiarlo o hacer el test</Link>
          </dd>
        </div>
        <div>
          <dt>Días practicados</dt>
          <dd>
            <strong>{current.days}</strong>
            <span>{period.text}</span>
            <span>{all.days} en total</span>
          </dd>
        </div>
        <div>
          <dt>Tiempo de práctica</dt>
          <dd>
            <strong>{formatDuration(current.seconds)}</strong>
            <span>{period.text}</span>
            <span>{formatDuration(all.seconds)} en total</span>
          </dd>
        </div>
        <div>
          <dt>Puntos</dt>
          <dd>
            <strong>{current.points.toLocaleString("es-ES")}</strong>
            <span>{period.text}</span>
            <span>{all.points.toLocaleString("es-ES")} en total</span>
          </dd>
        </div>
        <div>
          <dt>Vocabulario</dt>
          <dd>
            <strong>{review.learned}</strong>
            <span>{review.learned === 1 ? "palabra o expresión aprendida" : "palabras y expresiones aprendidas"}</span>
            <Link href="/repaso">{review.due ? `Repasar hoy: ${review.due}` : "Ir al repaso"}</Link>
          </dd>
        </div>
      </dl>

      <section className={`${styles.card} ${styles.goal}`} aria-labelledby="objetivo">
        <div>
          <h2 id="objetivo">Tu objetivo semanal</h2>
          <p className={styles.goalText}>
            Esta semana: <strong>{week.days}</strong> de {plural(goal, "día", "días")}
          </p>
          <div className={styles.steps} aria-hidden="true">
            {Array.from({ length: goal }, (_, i) => (
              <i key={i} data-done={i < week.days || undefined} />
            ))}
          </div>
        </div>
        <div>
          <p>
            {week.met ? (
              <b className={styles.met}>
                <Icon name="check" size={20} />
                ¡Semana cumplida!
              </b>
            ) : (
              "Puedes practicar los días que quieras, de lunes a domingo."
            )}
          </p>
          <p className={styles.muted}>{plural(weeksMet, "semana cumplida", "semanas cumplidas")} en total</p>
        </div>
        <WeeklyGoalForm key={goal} goal={goal} />
      </section>

      <section className={`${styles.card} ${styles.goal}`} aria-labelledby="meta-diaria">
        <div>
          <h2 id="meta-diaria">Tu meta diaria</h2>
          <p className={styles.goalText}>
            Hoy: <strong>{Math.min(minutesToday, daily)}</strong> de {daily} minutos
          </p>
          <meter
            className={styles.meter}
            min={0}
            max={daily}
            value={Math.min(minutesToday, daily)}
            aria-label="Minutos de hoy"
          />
        </div>
        <div>
          <p>
            {minutesToday >= daily ? (
              <b className={styles.met}>
                <Icon name="check" size={20} />
                ¡Meta de hoy cumplida!
              </b>
            ) : (
              "Cuenta el tiempo del reloj mientras practicas. Mejor un poco cada día que mucho de golpe."
            )}
          </p>
        </div>
        <DailyGoalForm key={daily} minutes={daily} />
      </section>

      <section className={`${styles.card} ${styles.planCard}`} aria-labelledby="plan">
        <h2 id="plan">Plan de la semana</h2>
        <p className={styles.muted}>Una idea para cada día. Es solo una propuesta: practica lo que te apetezca.</p>
        <ol className={styles.plan}>
          {WEEK_PLAN.map((day, i) => (
            <li key={day.day} aria-current={i === todayIndex ? "date" : undefined}>
              <Icon name={day.icon} size={22} />
              <div>
                <h3>
                  {day.day}: {day.title.toLowerCase()}
                  {i === todayIndex && <span className={styles.todayBadge}>Hoy</span>}
                </h3>
                <p>
                  {day.text}{" "}
                  {day.links.map((link, j) => (
                    <span key={link.href}>
                      {j > 0 && " · "}
                      <Link href={link.href}>{link.label}</Link>
                    </span>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className={styles.layout}>
        <section className={styles.card} aria-labelledby="actividad">
          <h2 id="actividad">Tus minutos de {period.text}</h2>
          {current.seconds < 30 && (
            <p className={styles.muted}>
              Aquí verás los minutos que cuente el reloj mientras hablas con Lemon o haces retos.
            </p>
          )}
          <ActivityChart days={chart} monthly={period.value === "mes"} />
          <details className={styles.more}>
            <summary>Cómo se consiguen los puntos</summary>
            <ul>
              <li>2 puntos por cada mensaje que escribes a Lemon.</li>
              <li>5 puntos por contestar un reto, aunque falles.</li>
              <li>5 puntos más si lo aciertas.</li>
              <li>20 puntos por un texto de Writing.</li>
              <li>10 puntos por descifrar un texto, una vez al día.</li>
              <li>
                Las actividades escritas en la app (escenas, niveles, juegos, canciones, Listening y Writing) suman una
                vez al día cada una: repetirlas es para repasar.
              </li>
            </ul>
            <p>Los puntos nunca bajan, aunque estés días sin practicar o borres una conversación.</p>
          </details>
        </section>

        <div className={styles.side}>
          <section className={styles.card} aria-labelledby="retos">
            <h2 id="retos">Tus retos de {period.text}</h2>
            <p className={styles.muted}>
              {plural(current.rounds, "ronda completada", "rondas completadas")}
              {current.writings > 0 && ` · ${plural(current.writings, "texto escrito", "textos escritos")}`}
              {current.decoded > 0 && ` · ${plural(current.decoded, "texto descifrado", "textos descifrados")}`}
            </p>
            <ul className={styles.results}>
              {results.map(({ label, score }) => (
                <li key={label}>
                  <span>
                    <b>{label}</b>
                    <small>{plural(score.answers, "reto contestado", "retos contestados")}</small>
                  </span>
                  <strong>
                    {percentage(score)}
                    {score.answers > 0 && <small>aciertos</small>}
                  </strong>
                </li>
              ))}
            </ul>
          </section>

          <section className={styles.card} aria-labelledby="repasar">
            <h2 id="repasar">Temas para repasar</h2>
            {weakTopics.length === 0 ? (
              <>
                <p className={styles.muted}>
                  {all.topic.answers > 0
                    ? "No tienes ninguno pendiente. ¡Buen trabajo!"
                    : "Cuando practiques temas de clase, aquí verás los que conviene repasar."}
                </p>
                <Link href="/practicar" className="button button-secondary button-small">
                  <Icon name="doc" size={18} />
                  Practicar un tema
                </Link>
              </>
            ) : (
              <ul className={styles.results}>
                {weakTopics.map((item) => (
                  <li key={item.topic}>
                    <span>
                      <b>{item.topic}</b>
                      <small>
                        {item.correct} de {item.total} aciertos{" "}
                        {item.rounds === 1 ? "en tu última ronda" : "en tus 2 últimas rondas"}
                      </small>
                    </span>
                    <Link
                      href={
                        item.scene ? `/practicar#${item.scene}` : `/practicar?tema=${encodeURIComponent(item.topic)}`
                      }
                      className="button button-secondary button-small"
                      aria-label={`Repasar ${item.topic}`}
                    >
                      <Icon name="refresh" size={18} />
                      Repasar
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className={`${styles.card} ${styles.achievements}`} aria-labelledby="logros">
        <h2 id="logros">Tus logros</h2>
        <p className={styles.muted}>
          {earned} de {achievements.length} conseguidos. Los que consigues no se pierden. Las medallas, las copas y los
          tesoros están en <Link href="/vitrina">tu vitrina</Link>.
        </p>
        <ul>
          {achievements.map((item) => (
            <li key={item.name} data-earned={item.earnedOn ? true : undefined}>
              <Icon name={item.earnedOn ? "check" : "spark"} size={24} />
              <span>
                <b>{item.name}</b>
                <small>{item.detail}</small>
                <small>
                  {item.earnedOn
                    ? `Conseguido el ${formatDay(item.earnedOn)}`
                    : item.target > 1
                      ? `Llevas ${item.value} de ${item.target}`
                      : "Por conseguir"}
                </small>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {profile.role === "alumno" && <p className="field-hint">Tu tutor también puede ver tu progreso.</p>}
    </>
  );
}
