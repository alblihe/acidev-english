"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

export type GoalState = { error?: string };

const goalSchema = z.coerce.number().int().min(1).max(7);

/** Cambia el objetivo de la propia persona. Escribe el servidor, como siempre (D-007). */
export async function setWeeklyGoalAction(_prev: GoalState, formData: FormData): Promise<GoalState> {
  const profile = await requireUser();
  const goal = goalSchema.safeParse(formData.get("dias"));
  if (!goal.success) return { error: "Elige entre 1 y 7 días." };
  const { error } = await createAdminClient().rpc("set_weekly_goal", { p_user_id: profile.id, p_goal: goal.data });
  if (error) {
    console.error("No se ha podido guardar el objetivo semanal:", error.message);
    return { error: "No se ha podido guardar. Inténtalo otra vez." };
  }
  revalidatePath("/progreso");
  return {};
}
