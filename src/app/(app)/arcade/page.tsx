import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { PageHeader } from "@/components/PageHeader";
import { ARCADE_GAMES, arcadeOpen, MAX_TOKENS } from "@/lib/arcade/content";
import { getArcade } from "@/lib/arcade/service";
import { requireUser } from "@/lib/auth/session";
import scenes from "../expresiones/expresiones.module.css";
import styles from "./arcade.module.css";

export const metadata: Metadata = { title: "Arcade" };

export default function ArcadePage() {
  return (
    <>
      <PageHeader eyebrow="Your reward" title="Arcade" />
      <p className={scenes.intro}>
        Cada actividad que terminas te da una ficha para una partida corta, en inglés. Puedes guardar hasta tres. Los
        juegos no suman puntos ni minutos: son tu premio.
      </p>
      <Suspense fallback={<p role="status">Loading the arcade…</p>}>
        <ArcadeView />
      </Suspense>
    </>
  );
}

async function ArcadeView() {
  const profile = await requireUser();
  if (!arcadeOpen(profile)) {
    return (
      <section className={styles.tokenBar} aria-label="Arcade cerrado">
        <p>
          <strong>El Arcade no está activado en tu cuenta.</strong> Si quieres jugar, pídeselo a tu tutor o tutora.
          Mientras tanto, las actividades que termines te siguen dando fichas.
        </p>
      </section>
    );
  }
  const { tokens, records } = await getArcade(profile.id);
  return (
    <>
      <section className={styles.tokenBar} aria-label="Tokens">
        <p lang="en">
          <span className={styles.coins} aria-hidden="true">
            {Array.from({ length: MAX_TOKENS }, (_, i) => (
              <span key={i} className={styles.coin} data-full={i < tokens || undefined} />
            ))}
          </span>
          <strong>
            {tokens} {tokens === 1 ? "token" : "tokens"}
          </strong>
          {tokens === 0 && " · Finish an activity to get one!"}
        </p>
        {tokens === 0 && (
          <Link href="/mapa" className="button button-secondary button-small">
            Ir al mapa
          </Link>
        )}
      </section>
      <ul className={scenes.scenes} aria-label="Games">
        {ARCADE_GAMES.map(({ slug, title, titleEs, host }) => (
          <li key={slug}>
            <Link href={`/arcade/${slug}`} className={scenes.scene}>
              <span className={styles.cover}>
                <Avatar id={host} size={64} />
              </span>
              <span className={scenes.sceneText}>
                <strong lang="en">{title}</strong>
                <span>{titleEs}</span>
              </span>
              <span className={scenes.sceneFoot}>
                <span lang="en">{records.has(slug) ? `Best: ${records.get(slug)}` : "Not played yet"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
