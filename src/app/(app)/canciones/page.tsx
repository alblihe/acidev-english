import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { getWrittenResults } from "@/lib/exercises/service";
import { SCENE_LEVELS, sceneLevelFor } from "@/lib/scenes/content";
import { SONGS } from "@/lib/songs/content";
import scenes from "../expresiones/expresiones.module.css";
import styles from "./canciones.module.css";

export const metadata: Metadata = { title: "Canciones" };

export default function SongsPage() {
  return (
    <>
      <PageHeader eyebrow="Aprende con ritmo" title="Canciones" />
      <p className={scenes.intro}>
        Canciones tradicionales para cantar, entender y practicar. Puedes abrir la que quieras, y no gastan tus respuestas
        de Lemon.
      </p>
      <p className={scenes.intro}>
        ¿Tienes unas líneas de otra canción que no entiendes? <Link href="/descifra">Descífralas con Lemon</Link>.
      </p>
      <Suspense fallback={<p role="status">Cargando las canciones…</p>}>
        <SongList />
      </Suspense>
    </>
  );
}

async function SongList() {
  const profile = await requireUser();
  const results = await getWrittenResults(profile.id);
  const mine = sceneLevelFor(profile.age_band, profile.english_level);
  const songs = SONGS.toSorted((a, b) => Number(b.level === mine) - Number(a.level === mine));
  return (
    <ul className={scenes.scenes} aria-label="Canciones">
      {songs.map((song) => {
        const result = results.get(song.slug);
        return (
          <li key={song.slug}>
            <Link href={`/canciones/${song.slug}`} className={scenes.scene}>
              <span className={styles.cover}>
                <Icon name="headphones" size={40} />
              </span>
              <span className={scenes.sceneText}>
                <strong lang="en">{song.title}</strong>
                <span>{song.titleEs}</span>
              </span>
              <span className={scenes.sceneFoot}>
                <span className={scenes.level}>{SCENE_LEVELS[song.level]}</span>
                <span data-done={result?.best != null || undefined}>
                  {result?.best != null ? `Práctica: ${result.best} de ${result.total}` : "Sin practicar"}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
