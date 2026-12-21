import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/conversations/queries";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { getOwnWriting } from "@/lib/writing/service";
import { PracticeClock } from "../../../_components/PracticeClock";
import scenes from "../../../expresiones/expresiones.module.css";
import { DeleteWriting } from "../../_components/DeleteWriting";
import { ModelText } from "../../_components/ModelText";
import { WritingReview } from "../../_components/WritingReview";
import { Celebration } from "../../../_components/Celebration";
import { MapLink } from "../../../mapa/_components/MapLink";
import styles from "../../writing.module.css";

export const metadata: Metadata = { title: "Tu texto corregido" };

export default function WritingTextPage({ params }: PageProps<"/writing/texto/[id]">) {
  return (
    <Suspense fallback={<p role="status">Cargando tu texto…</p>}>
      <WritingText params={params} />
    </Suspense>
  );
}

async function WritingText({ params }: Pick<PageProps<"/writing/texto/[id]">, "params">) {
  const profile = await requireUser();
  const writing = await getOwnWriting(profile.id, (await params).id);
  if (!writing) notFound();
  const { id, task, title, words, created_at } = writing;

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow="Tu texto corregido"
        title={title}
        action={
          <Link href="/writing" className="button button-secondary button-small">
            <Icon name="edit" size={18} />
            Todas las tareas
          </Link>
        }
      />
      <p className={scenes.intro}>
        {words} palabras · {formatDateTime(created_at)}
      </p>
      <WritingReview writing={writing} />
      <div className={`${scenes.page} ${styles.after}`}>
        {writing.correction.worry && (
          <section className={scenes.card} aria-labelledby="ayuda">
            <h2 id="ayuda">No tienes que pasarlo a solas</h2>
            {profile.age_band !== "18_mas" && (
              <p>
                También puedes llamar gratis, a cualquier hora, al <strong>116 111</strong>. Es el Teléfono ANAR, de
                ayuda a niños y adolescentes, y es confidencial.
              </p>
            )}
            {profile.role === "alumno" && (
              <p>
                Quien administra la app verá un aviso para leer este texto y poder ayudarte. Si prefieres que no lo lea,
                bórralo aquí abajo y el aviso desaparecerá.
              </p>
            )}
          </section>
        )}
        {!writing.correction.worry && (
          <section className={scenes.card} aria-labelledby="siguiente">
            <h2 id="siguiente">¿Y ahora?</h2>
            <p>
              Lo que más ayuda es volver a escribirlo: cambia lo que ha señalado Lemon sin mirar la versión corregida.
              En un mismo día, cada tarea solo suma puntos la primera vez.
            </p>
            <div className={scenes.actions}>
              <Link href={`/writing/${task.slug}?texto=${id}`} className="button button-primary">
                <Icon name="refresh" size={18} />
                Mejorar mi texto
              </Link>
              <MapLink />
              <Celebration onRequest />
            </div>
            {task.model && <ModelText model={task.model} modelNotes={task.modelNotes} />}
          </section>
        )}
        <DeleteWriting id={id} />
      </div>
    </>
  );
}
