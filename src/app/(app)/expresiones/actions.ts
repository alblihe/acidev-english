"use server";

import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth/session";
import { startSceneRound } from "@/lib/exercises/service";
import { findScene } from "@/lib/scenes/content";

export type SceneRoundState = { error?: string };

/** Los cuatro retos de una escena: sigue la ronda a medias o crea una nueva. */
export async function startSceneRoundAction(
  slug: string,
  _prev: SceneRoundState,
  _formData: FormData,
): Promise<SceneRoundState> {
  const profile = await requireUser();
  const scene = findScene(slug);
  if (!scene) return { error: "No encontramos esta escena." };
  let id: string;
  try {
    id = await startSceneRound(profile, scene);
  } catch (error) {
    console.error("Retos de escena fallidos", error);
    return { error: "No se han podido abrir los retos. Inténtalo de nuevo en un momento." };
  }
  redirect(`/practicar/${id}`);
}
