import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { formatDay, plural } from "@/lib/progress";
import { getShowcase } from "@/lib/rewards/service";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import styles from "./vitrina.module.css";

export const metadata: Metadata = { title: "Mi vitrina" };

export default function ShowcasePage() {
  return (
    <>
      <PageHeader
        eyebrow="Tus premios"
        title="Mi vitrina"
        action={
          <Link href="/mapa" className="button button-secondary button-small">
            <Icon name="map" size={18} />
            Ver el mapa
          </Link>
        }
      />
      <Suspense fallback={<p role="status">Abriendo la vitrina…</p>}>
        <Showcase />
      </Suspense>
    </>
  );
}

async function Showcase() {
  const profile = await requireUser();
  const { levels, treasures, chests, medals, cups } = await getShowcase(profile.id);
  return (
    <>
      <p>
        Tienes {plural(cups, "copa", "copas")}, {plural(medals, "medalla", "medallas")} y{" "}
        {plural(chests, "cofre abierto", "cofres abiertos")}. Lo que ganas no se pierde.
      </p>

      <section className={styles.shelf} aria-labelledby="copas">
        <h2 id="copas">Copas y medallas</h2>
        <p className="field-hint">
          Una medalla por cada zona del mapa que completes, y la copa al conquistar el castillo.
        </p>
        {levels.map(({ level, cup, medals: list }) => (
          <div key={level} className={styles.row}>
            <h3>{SCENE_LEVELS[level]}</h3>
            <ul>
              <Trophy image={`copa-${level}`} name={cup.name} earnedOn={cup.earnedOn} />
              {list.map(({ zone, name, earnedOn }) => (
                <Trophy key={zone} image={`medalla-${zone}`} name={name} earnedOn={earnedOn} />
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className={styles.shelf} aria-labelledby="tesoros">
        <h2 id="tesoros">Tesoros de los cofres</h2>
        <p className="field-hint">
          Cada día que haces tres actividades, ganas un cofre. Dentro hay un tesoro con una expresión en inglés.
        </p>
        <ul className={styles.treasures}>
          {treasures.map(({ id, name, en, es, example, count }) => (
            <li key={id} data-earned={count > 0 || undefined}>
              <Image src={`/premios/tesoro-${id}.svg`} alt="" width={72} height={72} unoptimized />
              {count > 0 ? (
                <div>
                  <strong>
                    {name}
                    {count > 1 && ` × ${count}`}
                  </strong>
                  <span>
                    <b lang="en">{en}</b>: {es}
                  </span>
                  <i lang="en">{example}</i>
                </div>
              ) : (
                <div>
                  <strong>Por descubrir</strong>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
      {profile.role === "alumno" && <p className="field-hint">Tu tutor también puede ver cuántos premios tienes.</p>}
    </>
  );
}

function Trophy({ image, name, earnedOn }: { image: string; name: string; earnedOn: string | null }) {
  return (
    <li data-earned={earnedOn ? true : undefined}>
      <Image src={`/premios/${image}.svg`} alt="" width={72} height={72} unoptimized />
      <strong>{name}</strong>
      <small>{earnedOn ? formatDay(earnedOn) : "Por conseguir"}</small>
    </li>
  );
}
