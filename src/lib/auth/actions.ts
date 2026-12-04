"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

/** Cierra la sesión en este dispositivo. */
export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/acceso?motivo=salida");
}
