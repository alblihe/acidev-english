"use server";

import { requireUser } from "@/lib/auth/session";
import { saveStory } from "@/lib/exercises/service";
import { checkAnswer, correctStory, findStory } from "@/lib/stories/content";

/** Corrige una pregunta por el camino. No guarda nada. */
export async function checkStoryAction(
  slug: string,
  index: number,
  choice: number,
) {
  await requireUser();
  const story = findStory(String(slug));
  return story && checkAnswer(story, index, choice);
}

/** Vuelve a corregir todo al terminar y lo guarda. Dice si se ha guardado. */
export async function finishStoryAction(
  slug: string,
  answers: number[],
): Promise<boolean | null> {
  const profile = await requireUser();
  const story = findStory(String(slug));
  const correct = story && correctStory(story, answers);
  if (!story || correct === null) return null;
  try {
    await saveStory(profile, story, story.checks.length, correct);
    return true;
  } catch (error) {
    console.error("Historia sin guardar", error);
    return false;
  }
}
