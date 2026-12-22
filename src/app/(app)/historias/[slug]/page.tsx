import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageActions, PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { findStory, storyView } from "@/lib/stories/content";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { PracticeClock } from "../../_components/PracticeClock";
import scenes from "../../expresiones/expresiones.module.css";
import { StoryReader } from "../_components/StoryReader";

export const metadata: Metadata = { title: "Historias" };

export default function StoryPage({ params }: PageProps<"/historias/[slug]">) {
  return (
    <Suspense fallback={<p role="status">Cargando la historia…</p>}>
      <Story params={params} />
    </Suspense>
  );
}

async function Story({
  params,
}: Pick<PageProps<"/historias/[slug]">, "params">) {
  const profile = await requireUser();
  const story = findStory((await params).slug);
  if (!story) notFound();

  return (
    <>
      <PracticeClock
        ownerId={profile.id}
        defaultMinutes={defaultPracticeMinutes(profile.age_band)}
      />
      <PageHeader
        eyebrow={`Historia · ${SCENE_LEVELS[story.level]}`}
        title={story.title}
        action={
          <PageActions>
            <Link
              href="/historias"
              className="button button-secondary button-small"
            >
              <Icon name="book" size={18} />
              Todas las historias
            </Link>
          </PageActions>
        }
      />
      <p className={scenes.intro}>
        <span lang="es">{story.titleEs}.</span> {story.intro}
      </p>
      <StoryReader
        story={storyView(story)}
        naturalVoice={await canUseNaturalVoice(profile)}
        student={profile.role === "alumno"}
      />
    </>
  );
}
