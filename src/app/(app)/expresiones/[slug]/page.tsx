import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { ListenButtons } from "@/components/ListenButtons";
import { PageActions, PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { AVATARS } from "@/lib/avatars";
import { MAX_TOPIC_LENGTH } from "@/lib/conversations/constants";
import { getWrittenResults } from "@/lib/exercises/service";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { expressionSpeech, findScene, SCENE_LEVELS, sceneTopic } from "@/lib/scenes/content";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { PracticeClock } from "../../_components/PracticeClock";
import { ScenePlayer } from "../_components/ScenePlayer";
import { SceneRoundForm } from "../_components/SceneRoundForm";
import { TalkForm } from "../_components/TalkForm";
import styles from "../expresiones.module.css";

export const metadata: Metadata = { title: "Escena" };

export default function ScenePage({ params }: PageProps<"/expresiones/[slug]">) {
  return (
    <Suspense fallback={<p role="status">Cargando la escena…</p>}>
      <SceneView params={params} />
    </Suspense>
  );
}

const nameOf = (id: number) => AVATARS.find((avatar) => avatar.id === id)?.name ?? "";

async function SceneView({ params }: Pick<PageProps<"/expresiones/[slug]">, "params">) {
  const profile = await requireUser();
  const scene = findScene((await params).slug);
  if (!scene) notFound();
  const [results, naturalVoice] = await Promise.all([
    getWrittenResults(profile.id, scene.slug),
    canUseNaturalVoice(profile),
  ]);
  const result = results.get(scene.slug);

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow={`${scene.genre} · ${SCENE_LEVELS[scene.level]}`}
        title={scene.title}
        action={
          <PageActions>
            <Link href="/mapa" className="button button-secondary button-small">
              <Icon name="map" size={18} />
              Mapa
            </Link>
            <Link href="/expresiones" className="button button-secondary button-small">
              <Icon name="spark" size={18} />
              Todas las escenas
            </Link>
          </PageActions>
        }
      />
      <p className={styles.intro}>
        <strong>{scene.titleEs}</strong> · {scene.place}
      </p>

      <div className={styles.page}>
        <section className={styles.card} aria-labelledby="escena">
          <h2 id="escena">1. Escucha la escena</h2>
          <ScenePlayer
            scene={{ slug: scene.slug, cast: scene.cast, lines: scene.lines, expressions: scene.expressions }}
            names={[nameOf(scene.cast[0]), nameOf(scene.cast[1])]}
            naturalVoice={naturalVoice}
          />
        </section>

        <section className={styles.card} aria-labelledby="expresiones">
          <h2 id="expresiones">2. Aprende las expresiones</h2>
          <ul className={styles.expressions}>
            {scene.expressions.map((expression, index) => (
              <li key={expression.text}>
                <h3 lang="en">{expression.text}</h3>
                <p className={styles.meaning}>{expression.meaning}</p>
                <p>{expression.use}</p>
                <ul className={styles.examples}>
                  {expression.examples.map(([english, spanish]) => (
                    <li key={english}>
                      <span lang="en">{english}</span>
                      <small>{spanish}</small>
                    </li>
                  ))}
                </ul>
                <ListenButtons
                  text={expressionSpeech(expression)}
                  audioUrl={naturalVoice ? `/api/voz/escena/${scene.slug}/e${index}` : undefined}
                  className={styles.listen}
                />
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.card} aria-labelledby="practica">
          <h2 id="practica">3. Practica</h2>
          <p>Cuatro retos sobre esta escena, con explicaciones.</p>
          {result?.best != null && (
            <p>
              Tu mejor resultado:{" "}
              <strong>
                {result.best} de {result.total}
              </strong>
              . Puedes repetirlos cuando quieras; en un mismo día solo suman puntos la primera vez.
            </p>
          )}
          <div className={styles.actions}>
            <SceneRoundForm
              slug={scene.slug}
              label={result?.open ? "Seguir con los retos" : result ? "Repetir los retos" : "Empezar los retos"}
            />
            <TalkForm topic={sceneTopic(scene, MAX_TOPIC_LENGTH)} />
          </div>
          <p className="field-hint">
            Hablar con Lemon abre una conversación nueva, que sí cuenta para tu límite de respuestas de hoy.
          </p>
          {profile.role === "alumno" && (
            <p className="field-hint">Tu tutor puede ver tus resultados en los retos y tus conversaciones.</p>
          )}
        </section>

        <section className={styles.card} aria-labelledby="interpreta">
          <h2 id="interpreta">4. Interpreta un personaje</h2>
          <p>Elige quién quieres ser y di sus frases, leyendo o de memoria. El otro personaje te da la réplica.</p>
          <div className={styles.actions}>
            <Link href={`/expresiones/${scene.slug}/interpretar`} className="button button-primary">
              <Icon name="mic" size={18} />
              Interpretar un personaje
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
