import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { findSong } from "@/lib/songs/content";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { PracticeClock } from "../../../_components/PracticeClock";
import { SongGame } from "../../_components/SongGame";

export const metadata: Metadata = { title: "Practicar una canción" };

export default function SongGamePage({ params }: PageProps<"/canciones/[slug]/practicar">) {
  return (
    <Suspense fallback={<p role="status">Preparando la práctica…</p>}>
      <SongGameView params={params} />
    </Suspense>
  );
}

async function SongGameView({ params }: Pick<PageProps<"/canciones/[slug]/practicar">, "params">) {
  const profile = await requireUser();
  const song = findSong((await params).slug);
  if (!song) notFound();
  const { slug, title, titleEs, level, bpm, lines, gaps, order } = song;

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow="Practicar una canción"
        title={title}
        action={
          <Link href={`/canciones/${slug}`} className="button button-secondary button-small">
            <Icon name="headphones" size={18} />
            Volver a la canción
          </Link>
        }
      />
      <SongGame song={{ slug, title, titleEs, level, bpm, lines, gaps, order }} naturalVoice={await canUseNaturalVoice(profile)} />
    </>
  );
}
