import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/conversations/queries";
import { SCENE_LEVELS, sceneLevelFor } from "@/lib/scenes/content";
import { FREE_WRITING, freeWriting, WRITING_TASKS } from "@/lib/writing/content";
import { getDoneTasks, listWritings } from "@/lib/writing/service";
import scenes from "../expresiones/expresiones.module.css";
import styles from "./writing.module.css";

export const metadata: Metadata = { title: "Writing" };

export default function WritingPage({ searchParams }: PageProps<"/writing">) {
  return (
    <>
      <PageHeader eyebrow="Escribe y mejora" title="Writing" />
      <p className={scenes.intro}>
        Elige una tarea, o un tema tuyo, y escribe o habla. Tienes un esquema, expresiones útiles y, en las tareas, un
        ejemplo resuelto al terminar. No hay notas: lo importante es que cada texto te salga un poco mejor.
      </p>
      <Suspense fallback={<p role="status">Cargando las tareas…</p>}>
        <WritingList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function WritingList({ searchParams }: Pick<PageProps<"/writing">, "searchParams">) {
  const profile = await requireUser();
  const [{ aviso }, done, writings] = await Promise.all([
    searchParams,
    getDoneTasks(profile.id),
    listWritings(profile.id),
  ]);
  const mine = sceneLevelFor(profile.age_band, profile.english_level);
  // Primero las de su nivel; después, el texto libre, que se adapta a él; y al final, las demás.
  const tasks = [
    ...WRITING_TASKS.filter((task) => task.level === mine),
    freeWriting(mine),
    ...WRITING_TASKS.filter((task) => task.level !== mine),
  ];
  return (
    <>
      {aviso === "borrado" && (
        <div role="status" className="alert alert-success">
          Texto borrado.
        </div>
      )}
      <ul className={scenes.scenes} aria-label="Tareas">
        {tasks.map(({ slug, level, kind, title, titleEs, words }) => (
          <li key={slug}>
            <Link href={`/writing/${slug}`} className={scenes.scene}>
              <span className={styles.kind}>{kind}</span>
              <span className={scenes.sceneText}>
                <strong lang={slug === FREE_WRITING ? undefined : "en"}>{title}</strong>
                <span>{titleEs}</span>
                <small>
                  De {words[0]} a {words[1]} palabras
                  {level === mine && " · Para tu nivel"}
                </small>
              </span>
              <span className={scenes.sceneFoot}>
                <span className={scenes.level}>{SCENE_LEVELS[level]}</span>
                <span data-done={done.has(slug) || undefined}>{done.has(slug) ? "Hecha" : "Sin empezar"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {writings.length > 0 && (
        <section aria-labelledby="textos">
          <h2 id="textos" className={scenes.groupTitle}>
            Tus textos
          </h2>
          <ul className={styles.texts}>
            {writings.map(({ id, task, title, words, created_at }) => (
              <li key={id}>
                <Link href={`/writing/texto/${id}`} lang={task.slug === FREE_WRITING ? undefined : "en"}>
                  {title}
                </Link>
                <span>
                  {words} palabras · {formatDateTime(created_at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
