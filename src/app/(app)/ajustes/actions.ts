"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import { isAvatar } from "@/lib/avatars";
import { createAdminClient } from "@/lib/supabase/admin";

export type AvatarState = { error?: string; saved?: boolean };

/** Guarda o quita el avatar de la propia persona (D-039). Escribe el servidor, como siempre (D-007). */
export async function setAvatarAction(_prev: AvatarState, formData: FormData): Promise<AvatarState> {
  const profile = await requireUser();
  const id = Number(formData.get("avatar") ?? NaN);
  if (id !== 0 && !isAvatar(id)) return { error: "Elige uno de los dibujos." };
  const { error } = await createAdminClient()
    .from("profiles")
    .update({ avatar: id || null })
    .eq("id", profile.id);
  if (error) {
    console.error("No se ha podido guardar el avatar:", error.message);
    return { error: "No se ha podido guardar. Inténtalo otra vez." };
  }
  // También cambia en el menú, que está en la plantilla.
  revalidatePath("/", "layout");
  return { saved: true };
}
