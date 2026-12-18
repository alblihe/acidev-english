import "server-only";

import { needsGuardianConsent, type AgeBand } from "@/lib/accounts";
import { usernameToInternalEmail } from "@/lib/auth/username";
import type { Profile } from "@/lib/auth/session";
import {
  ALL_PURPOSES,
  CONSENT_VERSION,
  CURRENT_ACCOUNT_VERSIONS,
  managedPurposes,
  permissionsFor,
  type ConsentInput,
  type ConsentPurpose,
} from "@/lib/consent";
import type { EnglishLevel } from "@/lib/learning";
import { createAdminClient } from "@/lib/supabase/admin";
import { getActiveConsents, grantConsents, hasActiveConsent, revokeConsents } from "./consents";

/**
 * Operaciones del panel de administración sobre cuentas de alumno.
 *
 * Usan la clave secreta, así que quien llama TIENE que haber pasado antes por
 * requireAdmin(). Solo actúan sobre cuentas con rol «alumno» (D-015).
 */

export type AdminResult = { ok: true; id: string } | { ok: false; error: string; field?: string };

const NOT_FOUND = "No existe ninguna cuenta de alumno con ese identificador.";
const CONSENT_NEEDED =
  "Para un menor de 14 años hacen falta el permiso 1 y tu declaración como madre, padre o tutor.";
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

function allowsAccount(consent: ConsentInput) {
  return consent.guardian && consent.purposes.includes("cuenta");
}

const GUARDIAN_NEEDED = "Para dar un permiso, marca también tu declaración como madre, padre o tutor.";

/** Los permisos marcados que corresponden a su edad. Sin la declaración, error. */
function requestedPurposes(ageBand: AgeBand, consent: ConsentInput, skip: ConsentPurpose[] = []) {
  const purposes = consent.purposes.filter((purpose) => permissionsFor(ageBand).includes(purpose) && !skip.includes(purpose));
  return purposes.length > 0 && !consent.guardian ? null : purposes;
}

export async function createStudent(
  actor: Profile,
  input: { username: string; ageBand: AgeBand; password: string; consent: ConsentInput },
): Promise<AdminResult> {
  if (needsGuardianConsent(input.ageBand) && !allowsAccount(input.consent)) {
    return { ok: false, field: "consent", error: CONSENT_NEEDED };
  }
  // El permiso de la cuenta lo guarda admin_create_profile.
  const optional = requestedPurposes(input.ageBand, input.consent, ["cuenta"]);
  if (!optional) return { ok: false, field: "consent", error: GUARDIAN_NEEDED };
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

  if (optional.length > 0 && !(await grantConsents(data.user.id, actor.id, optional))) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, error: "No se han podido guardar los permisos. No se ha creado la cuenta." };
  }

  return { ok: true, id: data.user.id };
}

export async function updateStudent(
  actor: Profile,
  id: string,
  input: { username: string; ageBand: AgeBand; consent: ConsentInput },
): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: NOT_FOUND };

  const admin = createAdminClient();
  // Solo al pasar a un tramo de menor de 14. Después, los permisos tienen su propio apartado.
  const needsConsent =
    needsGuardianConsent(input.ageBand) &&
    !needsGuardianConsent(student.age_band) &&
    !(await hasActiveConsent(id, "cuenta"));
  if (needsConsent && !allowsAccount(input.consent)) {
    return { ok: false, field: "consent", error: CONSENT_NEEDED };
  }
  // Los mismos que muestra el formulario: los que aún no tienen apartado propio.
  const managed = managedPurposes(student.age_band, await hasActiveConsent(id, "cuenta"));
  const purposes = requestedPurposes(input.ageBand, input.consent, managed);
  if (!purposes) return { ok: false, field: "consent", error: GUARDIAN_NEEDED };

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

  if (purposes.length > 0 && !(await grantConsents(id, actor.id, purposes))) {
    return { ok: false, error: "No se han podido guardar los permisos." };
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

/** El administrador fija el nivel de inglés (D-032). */
export async function setStudentLevel(id: string, level: EnglishLevel): Promise<AdminResult> {
  const { error } = await createAdminClient()
    .from("profiles")
    .update({ english_level: level, english_level_source: "admin" })
    .eq("id", id)
    .eq("role", "alumno");
  return error ? { ok: false, error: "No se ha podido guardar el nivel." } : { ok: true, id };
}

/** Al volver a entrar, el alumno repetirá el perfil inicial, con lo que eligió ya marcado. */
export async function resetStudentOnboarding(id: string): Promise<AdminResult> {
  const { error } = await createAdminClient()
    .from("profiles")
    .update({ onboarded_at: null })
    .eq("id", id)
    .eq("role", "alumno");
  return error ? { ok: false, error: "No se ha podido pedir el perfil inicial." } : { ok: true, id };
}

export async function setStudentActive(id: string, active: boolean): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: NOT_FOUND };

  if (active && needsGuardianConsent(student.age_band) && !(await hasActiveConsent(id, "cuenta"))) {
    return { ok: false, error: "Antes de reactivarla, da el permiso 1 en «Permisos del tutor»." };
  }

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
/** Activa o apaga el Arcade de la cuenta (D-053). Las fichas se siguen ganando. */
export async function setStudentArcade(id: string, enabled: boolean): Promise<AdminResult> {
  const { error } = await createAdminClient()
    .from("profiles")
    .update({ arcade_enabled: enabled })
    .eq("id", id)
    .eq("role", "alumno");
  return error ? { ok: false, error: "No se ha podido cambiar el Arcade." } : { ok: true, id };
}

export async function setStudentDailyLimit(id: string, limit: number | null): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: NOT_FOUND };

  const admin = createAdminClient();
  const { error } = await admin.from("profiles").update({ daily_reply_limit: limit }).eq("id", id);
  if (error) return { ok: false, error: "No se ha podido guardar el límite." };
  return { ok: true, id };
}

export async function resetStudentPassword(id: string, password: string): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: NOT_FOUND };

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

/** Da permisos nuevos o acepta el texto actual en lugar de uno anterior (D-026). */
export async function giveStudentConsents(actor: Profile, id: string, input: ConsentInput): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student || permissionsFor(student.age_band).length === 0) return { ok: false, error: NOT_FOUND };

  const accountIsCurrent = (await getActiveConsents(id)).some(
    (consent) => consent.purpose === "cuenta" && CURRENT_ACCOUNT_VERSIONS.includes(consent.consent_text_version),
  );
  if (needsGuardianConsent(student.age_band) && !accountIsCurrent && !allowsAccount(input)) {
    return { ok: false, field: "consent", error: CONSENT_NEEDED };
  }
  const purposes = requestedPurposes(student.age_band!, input);
  if (!purposes || purposes.length === 0) {
    return { ok: false, field: "consent", error: "Marca el permiso y tu declaración como madre, padre o tutor." };
  }

  if (!(await grantConsents(id, actor.id, purposes))) {
    return { ok: false, error: "No se han podido guardar los permisos." };
  }
  return { ok: true, id };
}

/** Sin el permiso de la cuenta no se puede usar la app: se desactiva y se retiran todos. */
/** Retirar el permiso de la cuenta retira todos y la desactiva: sin él no puede usar la app. */
export async function withdrawStudentConsents(id: string, purposes: ConsentPurpose[]): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: NOT_FOUND };

  const all = purposes.includes("cuenta");
  if (all) {
    const result = await setStudentActive(id, false);
    if (!result.ok) return result;
  }
  if (!(await revokeConsents(id, all ? ALL_PURPOSES : purposes))) {
    return { ok: false, error: "No se han podido retirar los permisos. Inténtalo de nuevo." };
  }
  return { ok: true, id };
}

/**
 * Borra la cuenta y, en cascada, su perfil, conversaciones y consentimientos.
 * Las cifras de uso quedan anónimas (D-027). No se puede deshacer.
 */
export async function deleteStudent(id: string, typedUsername: string): Promise<AdminResult> {
  const student = await getStudent(id);
  if (!student) return { ok: false, error: NOT_FOUND };
  if (typedUsername !== student.username) {
    return { ok: false, field: "confirmation", error: `Escribe «${student.username}» para confirmar.` };
  }

  const { error } = await createAdminClient().auth.admin.deleteUser(id);
  if (error) return { ok: false, error: "Supabase no ha podido borrar la cuenta. No se ha borrado nada." };
  return { ok: true, id };
}
