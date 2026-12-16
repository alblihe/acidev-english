import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { getWrittenResults, type WrittenResult } from "@/lib/exercises/service";
import { SCENE_LEVELS, sceneLevelFor, SCENES, type Scene } from "@/lib/scenes/content";
import styles from "./expresiones.module.css";

export const metadata: Metadata = { title: "Expresiones" };

export default function ExpressionsPage() {
  return (
    <>
      <PageHeader eyebrow="Inglés de verdad" title="Expresiones" />
      <p className={styles.intro}>
        Escenas cortas para escuchar, con las expresiones que usa la gente. Puedes abrir la que quieras, y no gastan tus
        respuestas de Lemon.
      </p>
      <Suspense fallback={<p role="status">Cargando las escenas…</p>}>
        <SceneList />
      </Suspense>
    </>
  );
}

async function SceneList() {
  const profile = await requireUser();
  const results = await getWrittenResults(profile.id);
  const level = sceneLevelFor(profile.age_band, profile.english_level);
  const order = Object.keys(SCENE_LEVELS);
  const others = SCENES.filter((scene) => scene.level !== level).sort(
    (a, b) => order.indexOf(a.level) - order.indexOf(b.level),
  );
  const groups = [
    { id: "tu-nivel", title: "Para tu nivel", scenes: SCENES.filter((scene) => scene.level === level) },
    { id: "otras", title: "Más escenas", scenes: others },
  ];
  return groups.map((group) => (
    <section key={group.id} aria-labelledby={group.id}>
      <h2 id={group.id} className={styles.groupTitle}>
        {group.title}
      </h2>
      <ul className={styles.scenes}>
        {group.scenes.map((scene) => (
          <li key={scene.slug}>
            <SceneCard scene={scene} result={results.get(scene.slug)} />
          </li>
        ))}
      </ul>
    </section>
  ));
}

function resultText(result: WrittenResult | undefined) {
  if (!result) return "Sin empezar";
  if (result.best === null) return "Retos a medias";
  return `Retos: ${result.best} de ${result.total}`;
}

function SceneCard({ scene, result }: { scene: Scene; result?: WrittenResult }) {
  return (
    <Link href={`/expresiones/${scene.slug}`} className={styles.scene}>
      <span className={styles.cast}>
        {scene.cast.map((id) => (
          <Avatar key={id} id={id} size={64} />
        ))}
      </span>
      <span className={styles.sceneText}>
        <strong lang="en">{scene.title}</strong>
        <span>{scene.titleEs}</span>
        <small>
          {scene.genre} · {scene.place}
        </small>
      </span>
      <span className={styles.sceneFoot}>
        <span className={styles.level}>{SCENE_LEVELS[scene.level]}</span>
        <span data-done={result?.best != null || undefined}>{resultText(result)}</span>
      </span>
    </Link>
  );
}
