"use server";

import { createClient as createStatelessClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import { publicEnv } from "@/lib/env";
import { newPasswordSchema } from "@/lib/auth/password";
import { requireUser } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ChangePasswordState = {
  error?: string;
  fieldErrors?: { current?: string; password?: string; repeat?: string };
};

export async function changePassword(
  _prev: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  // La acción vuelve a comprobar la sesión: no se fía del formulario.
  const profile = await requireUser({ allowPendingPasswordChange: true, allowPendingOnboarding: true });
  const forced = profile.must_change_password;

  const current = String(formData.get("actual") ?? "");
  const password = String(formData.get("nueva") ?? "");
  const repeat = String(formData.get("repetir") ?? "");

  const fieldErrors: ChangePasswordState["fieldErrors"] = {};
  if (!forced && !current) fieldErrors.current = "Escribe tu contraseña actual.";
  const parsed = newPasswordSchema.safeParse(password);
  if (!parsed.success) fieldErrors.password = parsed.error.issues[0]?.message;
  else if (password.toLowerCase().includes(profile.username.toLowerCase())) {
    fieldErrors.password = "No puede contener tu nombre de usuario.";
  }
  if (password !== repeat) fieldErrors.repeat = "Las dos contraseñas no coinciden.";
  if (Object.keys(fieldErrors).length > 0) {
    return { error: "Revisa los campos marcados.", fieldErrors };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const email = claimsData?.claims?.email;
  if (!email) redirect("/acceso");

  // Cambio voluntario: comprobar la contraseña actual con un cliente aparte,
  // sin tocar la sesión del navegador, y cerrar esa sesión de comprobación.
  if (!forced) {
    const verifier = createStatelessClient(publicEnv.supabaseUrl, publicEnv.supabasePublishableKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error: verifyError } = await verifier.auth.signInWithPassword({ email, password: current });
    if (verifyError) {
      return {
        error: "Revisa los campos marcados.",
        fieldErrors: { current: "La contraseña actual no es correcta." },
      };
    }
    await verifier.auth.signOut({ scope: "local" });
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (error.code === "same_password") {
      return {
        error: "Revisa los campos marcados.",
        fieldErrors: { password: "Tiene que ser distinta de la anterior." },
      };
    }
    if (error.code === "weak_password") {
      return {
        error: "Revisa los campos marcados.",
        fieldErrors: { password: "Es demasiado débil. Usa al menos 10 caracteres, con letras y números." },
      };
    }
    return { error: "No se ha podido cambiar la contraseña. Inténtalo de nuevo dentro de un rato." };
  }

  if (forced) {
    const { error: flagError } = await createAdminClient()
      .from("profiles")
      .update({ must_change_password: false })
      .eq("id", profile.id);
    if (flagError) {
      return {
        error:
          "La contraseña se ha cambiado, pero no se ha podido guardar el aviso. Vuelve a intentarlo.",
      };
    }
  }

  redirect("/?aviso=contrasena");
}
