"use server";

import { requireUser } from "@/lib/auth/session";
import { claimRewards, type Celebration } from "@/lib/rewards/service";

/** Entrega los premios nuevos. Null si no hay ninguno o si algo falla: se entregan la próxima vez. */
export async function claimRewardsAction(): Promise<Celebration | null> {
  const profile = await requireUser();
  try {
    return await claimRewards(profile.id);
  } catch (error) {
    console.error("Premios sin entregar", error);
    return null;
  }
}
