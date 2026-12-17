import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { getWrittenResults } from "@/lib/exercises/service";
import { LISTENINGS } from "@/lib/listening/content";
import { SCENE_LEVELS, sceneLevelFor } from "@/lib/scenes/content";
import scenes from "../expresiones/expresiones.module.css";
import styles from "./listening.module.css";

export const metadata: Metadata = { title: "Listening" };

export default function ListeningPage() {
  return (
    <>
      <PageHeader eyebrow="Escucha y responde" title="Listening" />
      <p className={scenes.intro}>
        Escucha un audio y contesta cuatro preguntas, como en los exámenes. Puedes abrir el que quieras, y no gastan tus
        respuestas de Lemon.
      </p>
      <Suspense fallback={<p role="status">Cargando los audios…</p>}>
        <ListeningList />
      </Suspense>
    </>
  );
}

async function ListeningList() {
  const profile = await requireUser();
  const results = await getWrittenResults(profile.id);
  const mine = sceneLevelFor(profile.age_band, profile.english_level);
  const listenings = LISTENINGS.toSorted((a, b) => Number(b.level === mine) - Number(a.level === mine));
  return (
    <ul className={scenes.scenes} aria-label="Audios">
      {listenings.map(({ slug, level, kind, title, titleEs, cast }) => {
        const result = results.get(slug);
        return (
          <li key={slug}>
            <Link href={`/listening/${slug}`} className={scenes.scene}>
              <span className={`${scenes.cast} ${styles.cast}`}>
                {[...new Set(cast)].map((id) => (
                  <Avatar key={id} id={id} size={72} />
                ))}
              </span>
              <span className={scenes.sceneText}>
                <strong lang="en">{title}</strong>
                <span>{titleEs}</span>
                <small>
                  {kind}
                  {level === mine && " · Para tu nivel"}
                </small>
              </span>
              <span className={scenes.sceneFoot}>
                <span className={scenes.level}>{SCENE_LEVELS[level]}</span>
                <span data-done={result?.best != null || undefined}>
                  {result?.best != null ? `Aciertos: ${result.best} de ${result.total}` : "Sin empezar"}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
