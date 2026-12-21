import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageActions, PageHeader } from "@/components/PageHeader";
import { isRealProviderConfigured } from "@/lib/ai";
import { canUseMicrophone } from "@/lib/ai/transcription";
import { requireUser } from "@/lib/auth/session";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { CHECKLIST, FREE_WRITING, POINTS_CHECK } from "@/lib/writing/content";
import { getOwnWriting, taskFor, writingMode } from "@/lib/writing/service";
import { PracticeClock } from "../../_components/PracticeClock";
import { PrivacyReminder } from "../../conversaciones/_components/DemoNotice";
import scenes from "../../expresiones/expresiones.module.css";
import { WritingEditor } from "../_components/WritingEditor";
import styles from "../writing.module.css";

export const metadata: Metadata = { title: "Writing" };

type Props = PageProps<"/writing/[slug]">;

export default function WritingTaskPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<p role="status">Cargando la tarea…</p>}>
      <WritingTaskView params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function WritingTaskView({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const profile = await requireUser();
  const [{ slug }, { texto }] = await Promise.all([params, searchParams]);
  const task = taskFor(profile, slug);
  if (!task) notFound();
  const free = slug === FREE_WRITING;
  const [mode, microphone, previous] = await Promise.all([
    writingMode(profile),
    canUseMicrophone(profile),
    typeof texto === "string" ? getOwnWriting(profile.id, texto) : null,
  ]);
  const start = previous?.task.slug === slug ? { text: previous.body, topic: previous.topic } : { text: "", topic: "" };
  const { level, kind, title, prompt, promptEs, include, words, outline, expressions } = task;

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow={`Writing · ${SCENE_LEVELS[level]}`}
        title={title}
        action={
          <PageActions>
            <Link href="/mapa" className="button button-secondary button-small">
              <Icon name="map" size={18} />
              Mapa
            </Link>
            <Link href="/writing" className="button button-secondary button-small">
              <Icon name="edit" size={18} />
              Todas las tareas
            </Link>
          </PageActions>
        }
      />
      <div className={scenes.page}>
        <section className={scenes.card} aria-labelledby="tarea">
          <h2 id="tarea">{free ? "Tú eliges el tema" : `La tarea: ${kind.toLowerCase()}`}</h2>
          <p lang="en" className={styles.prompt}>
            {prompt}
          </p>
          <p className={styles.muted}>{promptEs}</p>
          {include.length > 0 && <h3>Qué tienes que contar</h3>}
          <ul className={styles.include}>
            {include.map(([en, es]) => (
              <li key={en}>
                <span lang="en">{en}</span>
                <small>{es}</small>
              </li>
            ))}
          </ul>
          <details className={styles.help}>
            <summary>{free ? "Ideas para empezar" : "Un esquema para organizarte"}</summary>
            <ol>
              {outline.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
          <details className={styles.help}>
            <summary>Expresiones útiles</summary>
            <ul className={styles.expressions}>
              {expressions.map(([en, es]) => (
                <li key={en}>
                  <strong lang="en">{en}</strong>
                  <span>{es}</span>
                </li>
              ))}
            </ul>
          </details>
        </section>

        <WritingEditor
          key={start.text}
          slug={slug}
          words={words}
          start={start}
          corrects={mode === "ia"}
          checklist={free ? CHECKLIST[level] : [...CHECKLIST[level], POINTS_CHECK]}
          free={free}
          microphone={microphone}
          notice={
            mode === "ia" ? (
              <>
                {profile.role === "alumno" && (
                  <p className="field-hint">
                    <strong>Tu tutor podrá leer los textos que corrija Lemon, para ayudarte a aprender.</strong> Tú
                    puedes borrarlos cuando quieras.
                  </p>
                )}
                <PrivacyReminder />
              </>
            ) : (
              <p className="field-hint">
                {isRealProviderConfigured()
                  ? "Para que Lemon corrija tus textos, tu madre, padre o tutor tiene que dar el permiso 3 con el texto nuevo. Mientras tanto, puedes escribir y repasar con la lista de repaso. Lo que escribas no se envía ni se guarda."
                  : "La app está en modo demostración: Lemon no puede corregir textos. Puedes escribir y repasar con la lista. Lo que escribas no se envía ni se guarda."}
              </p>
            )
          }
        />
      </div>
    </>
  );
}
