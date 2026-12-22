import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { findPronunciationSet } from "@/lib/pronunciation/content";
import { bestScores } from "@/lib/pronunciation/service";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { canUsePronunciation } from "@/lib/voice/service";
import { PracticeClock } from "../../_components/PracticeClock";
import { PhrasePractice } from "../_components/PhrasePractice";
import styles from "../pronunciacion.module.css";

export const metadata: Metadata = { title: "Pronunciación" };

export default function PronunciationSetPage({ params }: PageProps<"/pronunciacion/[slug]">) {
  return (
    <Suspense fallback={<p role="status">Cargando las frases…</p>}>
      <PronunciationSet params={params} />
    </Suspense>
  );
}

async function PronunciationSet({ params }: Pick<PageProps<"/pronunciacion/[slug]">, "params">) {
  const profile = await requireUser();
  const set = findPronunciationSet((await params).slug);
  if (!set) notFound();
  // Sin permiso, la lista explica por qué.
  if (!(await canUsePronunciation(profile))) redirect("/pronunciacion");
  const best = await bestScores(profile.id);

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow={`Pronunciación · ${SCENE_LEVELS[set.level]}`}
        title={set.title}
        action={
          <Link href="/pronunciacion" className="button button-secondary button-small">
            <Icon name="mic" size={18} />
            Todos los grupos
          </Link>
        }
      />
      <section className={styles.tip} aria-labelledby="truco">
        <h2 id="truco">El truco</h2>
        <p>{set.tip}</p>
      </section>
      <p className={styles.privacy}>
        Al pulsar «Grabar», tu voz se envía a Microsoft para ponerle nota y no se guarda. La nota es orientativa.
      </p>
      <ol className={styles.phrases} aria-label="Frases">
        {set.phrases.map((phrase, i) => (
          <PhrasePractice
            key={phrase.en}
            id={`${set.slug}:${i}`}
            en={phrase.en}
            es={phrase.es}
            number={i + 1}
            best={best.get(`${set.slug}:${i}`) ?? null}
          />
        ))}
      </ol>
    </>
  );
}
