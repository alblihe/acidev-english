import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { getExamState } from "@/lib/exam/service";
import { getJourney, journeyLevel, type JourneyZone, type Stop } from "@/lib/journey/service";
import { plural } from "@/lib/progress";
import { SCENE_LEVELS, type SceneLevel } from "@/lib/scenes/content";
import { Celebration } from "../_components/Celebration";
import { StopLink } from "./_components/StopLink";
import styles from "./mapa.module.css";

export const metadata: Metadata = { title: "Mapa" };

export default function MapPage({ searchParams }: PageProps<"/mapa">) {
  return (
    <Suspense fallback={<p role="status">Cargando el mapa…</p>}>
      <JourneyMap searchParams={searchParams} />
    </Suspense>
  );
}

const LEVELS = Object.keys(SCENE_LEVELS) as SceneLevel[];

async function JourneyMap({ searchParams }: Pick<PageProps<"/mapa">, "searchParams">) {
  const profile = await requireUser();
  const mine = journeyLevel(profile);
  const asked = String((await searchParams).nivel);
  const level = LEVELS.find((item) => item === asked) ?? mine;
  const { zones, steps, passed, total, conquered } = await getJourney(profile.id, level);
  const next = steps[0]?.slug;
  // La zona en la que está: la última abierta.
  const here = zones.filter((zone) => zone.open).at(-1)!;
  const isCastle = here === zones.at(-1);
  // La prueba es siempre la del nivel propio (D-051).
  const exam = conquered && level === mine ? await getExamState(profile.id, level) : null;

  return (
    <>
      <Celebration />
      <PageHeader
        eyebrow={level === mine ? "Tu aventura" : "Otro nivel"}
        title={`Mapa · ${SCENE_LEVELS[level]}`}
        action={
          <Link href="/vitrina" className="button button-secondary button-small">
            Mi vitrina
          </Link>
        }
      />

      <nav aria-label="Nivel del mapa" className={styles.levels}>
        {LEVELS.map((item) => (
          <Link
            key={item}
            href={item === mine ? "/mapa" : `/mapa?nivel=${item}`}
            aria-current={item === level ? "page" : undefined}
          >
            {SCENE_LEVELS[item]}
            {item === mine && <small>Tu nivel</small>}
          </Link>
        ))}
      </nav>

      <section className={styles.goal} aria-labelledby="meta">
        <Image
          src={conquered ? "/mapa/bandera.svg" : "/mascota/lemon.png"}
          alt=""
          width={56}
          height={conquered ? 63 : 55}
          unoptimized={conquered}
        />
        <div>
          <h2 id="meta">{conquered ? "¡Has conquistado el castillo!" : `Llevas ${passed} de ${total} paradas`}</h2>
          <p>
            {passed === total
              ? "Has superado todas las paradas de este mapa. Puedes repetir las que más te gusten o pasear por otro nivel."
              : conquered
                ? `Llevas ${passed} de ${total} paradas. ${total - passed === 1 ? "Queda una" : `Quedan ${total - passed}`} por si quieres completar el mapa.`
                : `Ahora vas por ${isCastle ? "el castillo" : here.name}: supera ${here.goal} de sus ${here.stops.length} paradas para ${isCastle ? "conquistarlo" : "abrir la zona siguiente"}. Una parada se supera con un 70 % de aciertos, más o menos, o al terminar el texto.`}
            {level === mine && !conquered && " Con el castillo se abre la prueba de nivel."}
          </p>
          {exam && (
            <Link
              href="/prueba"
              className={`button button-small ${exam === "lista" ? "button-primary" : "button-secondary"}`}
            >
              <Icon name="level" size={18} />
              {exam === "lista"
                ? "Hacer la prueba de nivel"
                : exam === "superada"
                  ? "Prueba de nivel superada"
                  : "Prueba de nivel: mañana"}
            </Link>
          )}
          <div
            className={styles.bar}
            role="progressbar"
            aria-label="Paradas superadas"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={passed}
          >
            <i style={{ width: `${(passed / total) * 100}%` }} />
          </div>
        </div>
      </section>
      <p className="field-hint">Las zonas se abren en orden. Dentro de una zona abierta, ve en el orden que quieras.</p>

      {zones.map((zone, index) => (
        <ZoneCard
          key={zone.id}
          zone={zone}
          previous={zones[index - 1]}
          number={index + 1}
          next={next}
          avatar={profile.avatar}
        />
      ))}
    </>
  );
}

function ZoneCard({
  zone,
  previous,
  number,
  next,
  avatar,
}: {
  zone: JourneyZone;
  previous?: JourneyZone;
  number: number;
  next?: string;
  avatar: number | null;
}) {
  const done = zone.passed;
  return (
    <section
      className={styles.zone}
      data-zone={zone.id}
      data-locked={!zone.open || undefined}
      aria-labelledby={`zona-${zone.id}`}
    >
      <div className={styles.scenery} style={{ backgroundImage: `url(/mapa/${zone.id}.svg)` }}>
        <div className={styles.sign}>
          <h2 id={`zona-${zone.id}`}>
            <span>{number}</span> {zone.name}
          </h2>
          <p>
            {!zone.open && previous
              ? `Cerrada: se abre al superar ${previous.goal} paradas de ${previous.name}`
              : zone.done
                ? "¡Zona superada!"
                : `${done} de ${plural(zone.stops.length, "parada", "paradas")}`}
          </p>
        </div>
        {zone.done && (
          <Image src="/mapa/bandera.svg" alt="" width={48} height={54} unoptimized className={styles.flag} />
        )}
      </div>
      <ol className={styles.path}>
        {zone.stops.map((stop) => (
          <StopNode key={stop.slug} stop={stop} isNext={stop.slug === next} avatar={avatar} locked={!zone.open} />
        ))}
      </ol>
    </section>
  );
}

function StopNode({
  stop,
  isNext,
  avatar,
  locked,
}: {
  stop: Stop;
  isNext: boolean;
  avatar: number | null;
  locked: boolean;
}) {
  const { slug, kind, title, english, icon, open, passed, perfect, open_round, best } = stop;
  // Cerrada: sin enlace, solo se ve lo que espera.
  if (locked)
    return (
      <li>
        <div className={styles.stop} data-locked>
          <span className={styles.node}>
            <Icon name="lock" size={24} />
          </span>
          <span className={styles.label}>
            <small>{kind}</small>
            <strong lang={english ? "en" : undefined}>{title}</strong>
            <span className="visually-hidden">cerrada</span>
          </span>
        </div>
      </li>
    );
  const state = passed ? "superada" : open_round ? "a medias" : best ? "para repetir" : "por descubrir";
  return (
    <li data-passed={passed || undefined} data-next={isNext || undefined}>
      <StopLink slug={slug} open={open} className={styles.stop}>
        {isNext && (
          <span className={styles.here}>
            <Avatar id={avatar ?? 1} size={44} />
          </span>
        )}
        <span className={styles.node} data-started={(!passed && (open_round || best !== null)) || undefined}>
          <Icon name={passed ? "check" : icon} size={26} />
        </span>
        <span className={styles.label}>
          <small>{kind}</small>
          <strong lang={english ? "en" : undefined}>{title}</strong>
          {(passed || best || open_round) && <span className="visually-hidden">{state}</span>}
          <span className={isNext || open_round || best ? undefined : "visually-hidden"}>
            {isNext ? "Siguiente parada" : ""}
            {isNext && (open_round || best) ? " · " : ""}
            {open_round && !passed ? "A medias" : best ? `${perfect ? "★ " : ""}${best}` : isNext ? "" : state}
          </span>
        </span>
      </StopLink>
    </li>
  );
}
