"use server";

import { requireUser } from "@/lib/auth/session";
import { finishPlay, startPlay, type StartResult } from "@/lib/arcade/service";

/** Gasta una ficha y empieza la partida. */
export async function startPlayAction(game: string): Promise<StartResult> {
  const profile = await requireUser();
  return startPlay(profile, String(game));
}

/** Guarda la puntuación. Null si no se ha podido. */
export async function finishPlayAction(playId: string, game: string, score: number) {
  const profile = await requireUser();
  return finishPlay(profile, String(playId), String(game), Number(score));
}
