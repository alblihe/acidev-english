import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];

/**
 * Perfil de la persona con sesión, o null.
 * Usa getClaims(), que valida el token; nunca getSession() en el servidor.
 * cache() evita repetir la consulta dentro de una misma petición.
 */
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  // La sesión es de cada petición: Supabase comprueba la caducidad del token
  // con la hora actual, así que no se puede prerenderizar.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  return profile;
});

/** Distingue un inicio de sesión de otro, para saludar una vez. Es solo un trozo del identificador: no da acceso a nada. */
export async function getSignInId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return String(data?.claims?.session_id ?? "").slice(0, 8);
}

/**
 * Exige una sesión con una cuenta activa.
 * - Si la cuenta debe cambiar la contraseña, solo deja ver /cambiar-contrasena.
 * - Si un alumno no ha completado el perfil inicial, lo lleva a /empezar (D-032).
 */
export async function requireUser(
  options: { allowPendingPasswordChange?: boolean; allowPendingOnboarding?: boolean } = {},
) {
  const profile = await getCurrentProfile();

  if (!profile) redirect("/acceso");
  if (!profile.active) redirect("/acceso?motivo=desactivada");
  if (profile.must_change_password && !options.allowPendingPasswordChange) {
    redirect("/cambiar-contrasena");
  }
  if (profile.role === "alumno" && !profile.onboarded_at && !options.allowPendingOnboarding) {
    redirect("/empezar");
  }

  return profile;
}

/** Exige un administrador activo. Cualquier otra persona vuelve al inicio. */
export async function requireAdmin() {
  const profile = await requireUser();
  if (profile.role !== "admin") redirect("/");
  return profile;
}
