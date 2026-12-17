"use server";

import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import { startJokeRound } from "@/lib/exercises/service";
import { findJokeRound } from "@/lib/games/rounds";
import type { PracticeState } from "../practicar/actions";

/** Una ronda de «Entiende la broma»: sigue la que esté a medias o crea una nueva. */
export async function startJokeRoundAction(slug: string, _prev: PracticeState, _formData: FormData): Promise<PracticeState> {
  const profile = await requireUser();
  const round = findJokeRound(slug);
  if (!round) return { error: "No encontramos esta ronda." };
  let id: string;
  try {
    id = await startJokeRound(profile, round);
  } catch (error) {
    console.error("Ronda de bromas fallida", error);
    return { error: "No se ha podido abrir la ronda. Inténtalo de nuevo en un momento." };
  }
  redirect(`/practicar/${id}`);
}
