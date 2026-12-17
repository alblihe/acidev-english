"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth/session";
import { markWorrySeen } from "@/lib/writing/service";

export async function markWorrySeenAction(id: string) {
  await requireAdmin();
  await markWorrySeen(String(id));
  revalidatePath("/", "layout");
}
