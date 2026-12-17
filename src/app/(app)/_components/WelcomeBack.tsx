import Image from "next/image";
import Link from "next/link";

import { Icon } from "@/components/Icon";
import type { Profile } from "@/lib/auth/session";
import { getJourney, getLastActivity, journeyLevel } from "@/lib/journey/service";
import { getProgress, plural } from "@/lib/progress";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { StopLink } from "../mapa/_components/StopLink";
import styles from "./WelcomeBack.module.css";

/** Al volver a entrar (D-049): dónde lo dejó, la racha y los pasos siguientes del mapa. */
export async function WelcomeBack({ profile }: { profile: Profile }) {
  const [journey, last, { week, streak }] = await Promise.all([
    getJourney(profile.id, journeyLevel(profile)),
    getLastActivity(profile.id),
    getProgress(profile.id, "semana"),
  ]);
  const { steps, passed, total, level } = journey;
  const [next] = steps;
  const left = profile.weekly_goal - week.days;

  return (
    <section className={styles.card} aria-labelledby="aventura">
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
        </div>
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
