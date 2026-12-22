import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { getWrittenResults } from "@/lib/exercises/service";
import { SCENE_LEVELS, sceneLevelFor } from "@/lib/scenes/content";
import { STORIES } from "@/lib/stories/content";
import scenes from "../expresiones/expresiones.module.css";
import styles from "../listening/listening.module.css";

export const metadata: Metadata = { title: "Historias" };

export default function StoriesPage() {
  return (
    <>
      <PageHeader eyebrow="Lee y escucha" title="Historias" />
      <p className={scenes.intro}>
        Cuentos cortos, de 3 a 5 minutos, que avanzan frase a frase. Por el
        camino te hacen preguntas para ver si lo sigues. Puedes abrir el que
        quieras, y no gastan tus respuestas de Lemon.
      </p>
      <Suspense fallback={<p role="status">Cargando las historias…</p>}>
        <StoryList />
      </Suspense>
    </>
  );
}

async function StoryList() {
  const profile = await requireUser();
  const results = await getWrittenResults(profile.id);
  const mine = sceneLevelFor(profile.age_band, profile.english_level);
  const stories = STORIES.toSorted(
    (a, b) => Number(b.level === mine) - Number(a.level === mine),
  );
  return (
    <ul className={scenes.scenes} aria-label="Historias">
      {stories.map(({ slug, level, title, titleEs, cast }) => {
        const result = results.get(slug);
        return (
          <li key={slug}>
            <Link href={`/historias/${slug}`} className={scenes.scene}>
              <span className={`${scenes.cast} ${styles.cast}`}>
                <Avatar id={cast[1]} size={72} />
              </span>
              <span className={scenes.sceneText}>
                <strong lang="en">{title}</strong>
                <span>{titleEs}</span>
                <small>
                  Historia
                  {level === mine && " · Para tu nivel"}
                </small>
              </span>
              <span className={scenes.sceneFoot}>
                <span className={scenes.level}>{SCENE_LEVELS[level]}</span>
                <span data-done={result?.best != null || undefined}>
                  {result?.best != null
                    ? `Aciertos: ${result.best} de ${result.total}`
                    : "Sin empezar"}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
