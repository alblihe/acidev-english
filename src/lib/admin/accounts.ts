import "server-only";

import { CONSENT_VERSION, needsGuardianConsent, type AgeBand } from "@/lib/accounts";
import { usernameToInternalEmail } from "@/lib/auth/username";
import type { Profile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Operaciones del panel de administración sobre cuentas de alumno.
 *
 * Usan la clave secreta, así que quien llama TIENE que haber pasado antes por
 * requireAdmin(). Solo actúan sobre cuentas con rol «alumno» (D-015).
 */

export type AdminResult = { ok: true; id: string } | { ok: false; error: string; field?: string };

const USERNAME_TAKEN = "Ese nombre de usuario ya existe. Elige otro.";

/** Bloqueo en Supabase Auth para cuentas desactivadas (~100 años). */
const BAN_FOREVER = "876000h";
const UNBAN = "none";

async function getStudent(id: string) {
  const admin = createAdminClient();
  const { data } = await admin.from("profiles").select("*").eq("id", id).maybeSingle();
  return data && data.role === "alumno" ? data : null;
}

async function usernameExists(username: string, exceptId?: string) {
  const admin = createAdminClient();
  let query = admin.from("profiles").select("id").eq("username", username);
  if (exceptId) query = query.neq("id", exceptId);
  const { data } = await query.limit(1);
  return (data?.length ?? 0) > 0;
}

async function hasActiveConsent(studentId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("guardian_consents")
    .select("id")
    .eq("student_id", studentId)
    .is("revoked_at", null)
    .limit(1);
  return (data?.length ?? 0) > 0;
}

export async function createStudent(
  actor: Profile,
  input: { username: string; ageBand: AgeBand; password: string; consent: boolean },
): Promise<AdminResult> {
  if (needsGuardianConsent(input.ageBand) && !input.consent) {
    return { ok: false, field: "consent", error: "Para un menor de 14 años hace falta tu consentimiento como tutor." };
  }
  if (await usernameExists(input.username)) {
    return { ok: false, field: "username", error: USERNAME_TAKEN };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: usernameToInternalEmail(input.username),
    password: input.password,
    email_confirm: true,
  });
  if (error || !data.user) {
    if (error?.code === "email_exists") return { ok: false, field: "username", error: USERNAME_TAKEN };
    if (error?.code === "weak_password") {
      return { ok: false, field: "password", error: "La contraseña es demasiado débil." };
    }
    return { ok: false, error: "Supabase no ha podido crear la cuenta. Inténtalo de nuevo." };
  }

  const consent = needsGuardianConsent(input.ageBand);
  const { error: profileError } = await admin.rpc("admin_create_profile", {
    p_user_id: data.user.id,
    p_username: input.username,
    p_role: "alumno",
    p_age_band: input.ageBand,
    p_granted_by: consent ? actor.id : undefined,
    p_consent_text_version: consent ? CONSENT_VERSION : undefined,
  });

  if (profileError) {
    // Sin perfil la cuenta no sirve: se deshace para no dejarla a medias.
    await admin.auth.admin.deleteUser(data.user.id);
    if (profileError.code === "23505") return { ok: false, field: "username", error: USERNAME_TAKEN };
    return { ok: false, error: "No se ha podido guardar el perfil. No se ha creado la cuenta." };
  }

  return { ok: true, id: data.user.id };
}

export async function updateStudent(
  actor: Profile,
  id: string,
  input: { username: string; ageBand: AgeBand; consent: boolean },
): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: "No existe ninguna cuenta de alumno con ese identificador." };

  const admin = createAdminClient();
  const needsConsent = needsGuardianConsent(input.ageBand) && !(await hasActiveConsent(id));
  if (needsConsent && !input.consent) {
    return { ok: false, field: "consent", error: "Para un menor de 14 años hace falta tu consentimiento como tutor." };
  }

  const usernameChanged = input.username !== student.username;
  if (usernameChanged && (await usernameExists(input.username, id))) {
    return { ok: false, field: "username", error: USERNAME_TAKEN };
  }

  // El correo interno sigue al nombre de usuario (D-003).
  if (usernameChanged) {
    const { error } = await admin.auth.admin.updateUserById(id, {
      email: usernameToInternalEmail(input.username),
      email_confirm: true,
    });
    if (error) {
      if (error.code === "email_exists") return { ok: false, field: "username", error: USERNAME_TAKEN };
      return { ok: false, error: "No se ha podido cambiar el nombre de usuario." };
    }
  }

  if (needsConsent) {
    const { error } = await admin.from("guardian_consents").insert({
      student_id: id,
      granted_by: actor.id,
      consent_text_version: CONSENT_VERSION,
    });
    if (error) return { ok: false, error: "No se ha podido guardar el consentimiento." };
  }

  const { error } = await admin
    .from("profiles")
    .update({ username: input.username, age_band: input.ageBand })
    .eq("id", id);

  if (error) {
    if (usernameChanged) {
      // Deja el correo interno como estaba para que siga pudiendo entrar.
      await admin.auth.admin.updateUserById(id, {
        email: usernameToInternalEmail(student.username),
        email_confirm: true,
      });
    }
    if (error.code === "23505") return { ok: false, field: "username", error: USERNAME_TAKEN };
    return { ok: false, error: "No se han podido guardar los cambios." };
  }

  return { ok: true, id };
}

export async function setStudentActive(id: string, active: boolean): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: "No existe ninguna cuenta de alumno con ese identificador." };

  const admin = createAdminClient();
  const { error: banError } = await admin.auth.admin.updateUserById(id, {
    ban_duration: active ? UNBAN : BAN_FOREVER,
  });
  if (banError) return { ok: false, error: "Supabase no ha podido cambiar el estado de la cuenta." };

  const { error } = await admin.from("profiles").update({ active }).eq("id", id);
  if (error) {
    await admin.auth.admin.updateUserById(id, { ban_duration: active ? BAN_FOREVER : UNBAN });
    return { ok: false, error: "No se ha podido cambiar el estado de la cuenta." };
  }
  return { ok: true, id };
}

/** null: se aplica el límite de su tramo de edad (D-021). */
export async function setStudentDailyLimit(id: string, limit: number | null): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: "No existe ninguna cuenta de alumno con ese identificador." };

  const admin = createAdminClient();
  const { error } = await admin.from("profiles").update({ daily_reply_limit: limit }).eq("id", id);
  if (error) return { ok: false, error: "No se ha podido guardar el límite." };
  return { ok: true, id };
}

export async function resetStudentPassword(id: string, password: string): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: "No existe ninguna cuenta de alumno con ese identificador." };

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(id, { password });
  if (error) {
    if (error.code === "weak_password") {
      return { ok: false, field: "password", error: "La contraseña es demasiado débil." };
    }
    return { ok: false, error: "Supabase no ha podido cambiar la contraseña." };
  }

  const { error: flagError } = await admin
    .from("profiles")
    .update({ must_change_password: true })
    .eq("id", id);
  if (flagError) {
    return { ok: false, error: "La contraseña se ha cambiado, pero no se ha podido pedir el cambio en el próximo acceso." };
  }
  return { ok: true, id };
}
