"use server";

import { redirect } from "next/navigation";

import { loginIdentifierToEmail } from "@/lib/auth/username";
import { createClient } from "@/lib/supabase/server";

export type LoginState = {
  error?: string;
  /** Lo escrito en «Usuario», para no obligar a escribirlo otra vez. */
  identifier?: string;
};

const WRONG_CREDENTIALS = "El usuario o la contraseña no son correctos.";
const DEACTIVATED = "Esta cuenta está desactivada. Habla con quien administra la app.";

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const identifier = String(formData.get("usuario") ?? "").trim();
  const password = String(formData.get("contrasena") ?? "");

  if (!identifier || !password) {
    return { error: "Escribe tu usuario y tu contraseña.", identifier };
  }

  const email = loginIdentifierToEmail(identifier);
  if (!email) return { error: WRONG_CREDENTIALS, identifier };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    if (error?.code === "user_banned") return { error: DEACTIVATED, identifier };
    if (error?.status === 429) {
      return { error: "Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.", identifier };
    }
    return { error: WRONG_CREDENTIALS, identifier };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("active, must_change_password")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!profile || !profile.active) {
    await supabase.auth.signOut({ scope: "local" });
    return {
      error: profile ? DEACTIVATED : "Esta cuenta no está lista. Habla con quien administra la app.",
      identifier,
    };
  }

  redirect(profile.must_change_password ? "/cambiar-contrasena" : "/");
}
