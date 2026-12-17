"use server";

import { requireUser } from "@/lib/auth/session";
import { saveSong } from "@/lib/exercises/service";
import { findSong } from "@/lib/songs/content";

/** Guarda la práctica terminada de una canción. Dice si ha podido. */
export async function finishSongAction(slug: string, correct: number): Promise<boolean> {
  const profile = await requireUser();
  const song = findSong(String(slug));
  if (!song) return false;
  try {
    return await saveSong(profile, song, correct);
  } catch (error) {
    console.error("Canción sin guardar", error);
    return false;
  }
}
