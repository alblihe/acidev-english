import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageActions, PageHeader } from "@/components/PageHeader";
import { canUseMicrophone } from "@/lib/ai/transcription";
import { requireUser } from "@/lib/auth/session";
import { getWrittenResults } from "@/lib/exercises/service";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { findSong } from "@/lib/songs/content";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { PracticeClock } from "../../_components/PracticeClock";
import scenes from "../../expresiones/expresiones.module.css";
import { RepeatVerse } from "../_components/RepeatVerse";
import { SongPlayer } from "../_components/SongPlayer";

export const metadata: Metadata = { title: "Canción" };

export default function SongPage({ params }: PageProps<"/canciones/[slug]">) {
  return (
    <Suspense fallback={<p role="status">Cargando la canción…</p>}>
      <SongView params={params} />
    </Suspense>
  );
}

async function SongView({ params }: Pick<PageProps<"/canciones/[slug]">, "params">) {
  const profile = await requireUser();
  const song = findSong((await params).slug);
  if (!song) notFound();
  const [results, naturalVoice, microphone] = await Promise.all([
    getWrittenResults(profile.id, song.slug),
    canUseNaturalVoice(profile),
    canUseMicrophone(profile),
  ]);
  const result = results.get(song.slug);
  const { slug, lines, bpm } = song;

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow={`Canciones · ${SCENE_LEVELS[song.level]}`}
        title={song.title}
        action={
          <PageActions>
            <Link href="/mapa" className="button button-secondary button-small">
              <Icon name="map" size={18} />
              Mapa
            </Link>
            <Link href="/canciones" className="button button-secondary button-small">
              <Icon name="headphones" size={18} />
              Todas las canciones
            </Link>
          </PageActions>
        }
      />
      <p className={scenes.intro}>
        <strong>{song.titleEs}</strong> · {song.origin}
      </p>

      <div className={scenes.page}>
        <section className={scenes.card} aria-labelledby="canta">
          <h2 id="canta">1. Escucha y canta</h2>
          <p>Suena solo la melodía: la voz la pones tú. Canta la palabra que se ilumina.</p>
          <SongPlayer song={{ slug, lines, bpm }} naturalVoice={naturalVoice} />
        </section>

        <section className={scenes.card} aria-labelledby="palabras">
          <h2 id="palabras">2. Entiende la letra</h2>
          <ul className={scenes.expressions}>
            {song.words.map(({ en, es, note }) => (
              <li key={en}>
                <h3 lang="en">{en}</h3>
                <p className={scenes.meaning}>{es}</p>
                <p>{note}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={scenes.card} aria-labelledby="repite">
          <h2 id="repite">3. Repite un verso despacio</h2>
          <RepeatVerse song={{ slug, lines }} naturalVoice={naturalVoice} microphone={microphone} />
        </section>

        <section className={scenes.card} aria-labelledby="practica">
          <h2 id="practica">4. Practica</h2>
          <p>Escucha y completa cinco huecos, y después ordena los versos.</p>
          {result?.best != null && (
            <p>
              Tu mejor resultado:{" "}
              <strong>
                {result.best} de {result.total}
              </strong>
              . En un mismo día solo suma puntos la primera vez.
            </p>
          )}
          <div className={scenes.actions}>
            <Link href={`/canciones/${slug}/practicar`} className="button button-primary">
              <Icon name="play" size={18} />
              {result ? "Practicar otra vez" : "Practicar la canción"}
            </Link>
          </div>
          {profile.role === "alumno" && <p className="field-hint">Tu tutor puede ver tus resultados en esta práctica.</p>}
        </section>
      </div>
    </>
  );
}
