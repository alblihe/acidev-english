import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/Icon";
import { getSignInId, type Profile } from "@/lib/auth/session";
import { getExamState } from "@/lib/exam/service";
import { getJourney, getLastActivity, journeyLevel } from "@/lib/journey/service";
import { CHEST_STEPS, getProgress, madridDay, plural } from "@/lib/progress";
import { SPEAKERS } from "@/lib/rewards/content";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { planIndex, WEEK_PLAN } from "@/lib/week-plan";
import { AvatarSays } from "./AvatarSays";
import { Celebration } from "./Celebration";
import { StopLink } from "../mapa/_components/StopLink";
import styles from "./WelcomeBack.module.css";

/** Primero una frase de cada personaje y luego las segundas, para que no se repitan seguidos. */
const PHRASES = [0, 1, 2].flatMap((turn) =>
  SPEAKERS.flatMap(({ avatar, hello }) => (hello[turn] ? [{ avatar, en: hello[turn][0], es: hello[turn][1] }] : [])),
);

/** Una frase distinta cada día y para cada persona. */
function phraseOfToday(userId: string) {
  return Date.parse(madridDay()) / 86_400_000 + parseInt(userId.slice(0, 4), 16);
}

/** Al volver a entrar (D-049): dónde lo dejó, la racha y los pasos siguientes del mapa. */
export async function WelcomeBack({ profile }: { profile: Profile }) {
  const [journey, last, { week, streak, stepsToday, minutesToday }, signIn] = await Promise.all([
    getJourney(profile.id, journeyLevel(profile)),
    getLastActivity(profile.id),
    getProgress(profile.id, "semana"),
    getSignInId(),
  ]);
  const { steps, passed, total, level } = journey;
  const examReady = journey.conquered && (await getExamState(profile.id, level)) === "lista";
  const [next] = steps;
  const start = phraseOfToday(profile.id) % PHRASES.length;
  const left = profile.weekly_goal - week.days;
  const steps3 = Math.min(stepsToday, CHEST_STEPS);
  const chestLeft = CHEST_STEPS - steps3;
  const goal = profile.daily_minutes;
  const minutesLeft = Math.max(0, goal - minutesToday);
  const plan = WEEK_PLAN[planIndex(madridDay())];

  return (
    <section className={styles.card} aria-labelledby="aventura">
      <Celebration greeting={{ ...PHRASES[start], once: `${madridDay()}:${signIn}` }} />
      <AvatarSays phrases={PHRASES} start={start} />
      <div className={styles.main}>
        <span className="pixel-badge" data-tone="cyan">
          Sigue tu camino
        </span>
        <h2 id="aventura">
          {next ? (
            <>
              {last ? "Siguiente parada: " : "Tu primera parada: "}
              <span lang={next.english ? "en" : undefined}>{next.title}</span>
            </>
          ) : (
            "¡Has completado el mapa de tu nivel!"
          )}
        </h2>
        <p>
          {last
            ? `La última vez, ${last.when}: ${last.kind.toLowerCase()} «${last.title}», ${last.result}.`
            : "Un camino con actividades de tu nivel. Puedes seguirlo o ir por libre."}
        </p>
        <div className={styles.actions}>
          {next && (
            <StopLink slug={next.slug} open={next.open} className="button button-primary">
              <Icon name="play" size={18} />
              {last ? "Seguir la aventura" : "Iniciar la aventura"}
            </StopLink>
          )}
          <Link href="/mapa" className={`button ${next ? "button-secondary" : "button-primary"}`}>
            <Icon name="map" size={18} />
            Ver el mapa
          </Link>
          {examReady && (
            <Link href="/prueba" className="button button-secondary">
              <Icon name="level" size={18} />
              Prueba de nivel
            </Link>
          )}
        </div>
      </div>

      <div className={styles.chest}>
        <Image
          src={`/premios/${chestLeft ? "cofre" : "cofre-abierto"}.svg`}
          alt=""
          width={64}
          height={64}
          unoptimized
        />
        <div>
          <h3>{chestLeft ? "El cofre de hoy" : "¡Cofre de hoy abierto!"}</h3>
          <p>
            {chestLeft
              ? `${steps3 ? (chestLeft === 1 ? "Te falta 1 actividad" : `Te faltan ${chestLeft} actividades`) : "Haz 3 actividades"} para abrirlo. Hablar con Lemon cuenta a partir de 5 mensajes.`
              : "Mañana te espera otro. Y si te apetece seguir, sigue."}
          </p>
          <div className={styles.pips} role="img" aria-label={`${steps3} de ${CHEST_STEPS} actividades de hoy`}>
            {Array.from({ length: CHEST_STEPS }, (_, i) => (
              <i key={i} data-done={i < steps3 || undefined} />
            ))}
          </div>
        </div>
        <Link href="/vitrina" className="button button-secondary button-small">
          Mi vitrina
        </Link>
      </div>

      <dl className={styles.stats}>
        <div>
          <dt>Racha</dt>
          <dd>
            <Image
              src="/mapa/racha.svg"
              alt=""
              width={32}
              height={36}
              unoptimized
              data-paused={streak.paused || !streak.weeks || undefined}
            />
            <span>
              <strong>{plural(streak.weeks, "semana", "semanas")}</strong>
              {streak.paused
                ? "En pausa: no la pierdes"
                : streak.weeks
                  ? "cumpliendo tu objetivo"
                  : "Empieza al cumplir tu objetivo"}
            </span>
          </dd>
        </div>
        <div>
          <dt>Esta semana</dt>
          <dd>
            <span>
              <strong>
                {week.days} de {plural(profile.weekly_goal, "día", "días")}
              </strong>
              {week.met
                ? "¡Semana cumplida!"
                : `${left === 1 ? "Te falta un día" : `Te faltan ${left} días`}${streak.paused ? " para retomarla" : ""}`}
            </span>
          </dd>
        </div>
        <div>
          <dt>Hoy</dt>
          <dd className={styles.today}>
            <span>
              <strong>
                {Math.min(minutesToday, goal)} de {goal} min
              </strong>
              {minutesLeft
                ? `${minutesLeft === 1 ? "Te falta 1 minuto" : `Te faltan ${minutesLeft} minutos`} para tu meta`
                : "¡Meta de hoy cumplida!"}
            </span>
            <meter min={0} max={goal} value={Math.min(minutesToday, goal)} aria-label="Minutos de hoy" />
          </dd>
        </div>
        <div>
          <dt>Mapa {SCENE_LEVELS[level]}</dt>
          <dd>
            <span>
              <strong>
                {passed} de {total}
              </strong>
              paradas superadas
            </span>
          </dd>
        </div>
      </dl>

      <p className={styles.plan}>
        <Icon name={plan.icon} size={20} />
        <span>
          <strong>Hoy toca: {plan.title.toLowerCase()}.</strong> {plan.text}{" "}
          {plan.links.map((link, i) => (
            <span key={link.href}>
              {i > 0 && " · "}
              <Link href={link.href}>{link.label}</Link>
            </span>
          ))}
        </span>
      </p>

      {steps.length > 1 && (
        <div className={styles.steps}>
          <h3>Después</h3>
          <ol start={2}>
            {steps.slice(1).map(({ slug, kind, title, english }) => (
              <li key={slug}>
                <strong lang={english ? "en" : undefined}>{title}</strong> <span>{kind}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
