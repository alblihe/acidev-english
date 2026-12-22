"use server";

import { redirect } from "next/navigation";

import { isAgeBand, MAX_DAILY_REPLIES } from "@/lib/accounts";
import {
  createStudent,
  deleteStudent,
  giveStudentConsents,
  resetStudentOnboarding,
  resetStudentPassword,
  setStudentDailyLimit,
  setStudentActive,
  setStudentArcade,
  setStudentLevel,
  updateStudent,
  withdrawStudentConsents,
  type AdminResult,
} from "@/lib/admin/accounts";
import { newPasswordSchema } from "@/lib/auth/password";
import { requireAdmin } from "@/lib/auth/session";
import { usernameSchema } from "@/lib/auth/username";
import { ALL_PURPOSES, readConsent, type ConsentInput, type ConsentPurpose } from "@/lib/consent";
import { isEnglishLevel } from "@/lib/learning";

export type FieldName = "username" | "ageBand" | "password" | "consent" | "limit" | "confirmation";

export type AdminFormState = {
  error?: string;
  fieldErrors?: Partial<Record<FieldName, string>>;
  /** Valores enviados, para no perderlos si hay errores (nunca la contraseña). */
  values?: { username?: string; ageBand?: string; consent?: ConsentInput; limit?: string };
};

const CHECK_FIELDS = "Revisa los campos marcados.";

function readAccountFields(formData: FormData) {
  return {
    username: String(formData.get("usuario") ?? ""),
    ageBand: String(formData.get("tramo") ?? ""),
    consent: readConsent(formData),
  };
}

function validateAccount(values: ReturnType<typeof readAccountFields>) {
  const fieldErrors: AdminFormState["fieldErrors"] = {};
  const username = usernameSchema.safeParse(values.username);
  if (!username.success) fieldErrors.username = username.error.issues[0]?.message;
  if (!isAgeBand(values.ageBand)) fieldErrors.ageBand = "Elige un tramo de edad.";
  return { fieldErrors, username: username.data, ageBand: isAgeBand(values.ageBand) ? values.ageBand : null };
}

function validateTemporaryPassword(password: string, username?: string) {
  const parsed = newPasswordSchema.safeParse(password);
  if (!parsed.success) return parsed.error.issues[0]?.message;
  if (username && password.toLowerCase().includes(username.toLowerCase())) {
    return "No puede contener el nombre de usuario.";
  }
  return undefined;
}

function fromResult(result: Exclude<AdminResult, { ok: true }>, values?: AdminFormState["values"]) {
  if (result.field) {
    return {
      error: CHECK_FIELDS,
      fieldErrors: { [result.field]: result.error } as AdminFormState["fieldErrors"],
      values,
    };
  }
  return { error: result.error, values };
}

export async function createAccountAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdmin();
  const values = readAccountFields(formData);
  const password = String(formData.get("contrasena") ?? "");

  const { fieldErrors, username, ageBand } = validateAccount(values);
  const passwordError = validateTemporaryPassword(password, username);
  if (passwordError) fieldErrors.password = passwordError;
  if (Object.keys(fieldErrors).length > 0 || !username || !ageBand) {
    return { error: CHECK_FIELDS, fieldErrors, values };
  }

  const result = await createStudent(actor, { username, ageBand, password, consent: values.consent });
  if (!result.ok) return fromResult(result, values);

  redirect(`/admin/cuentas/${result.id}?aviso=creada`);
}

export async function updateAccountAction(
  id: string,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdmin();
  const values = readAccountFields(formData);

  const { fieldErrors, username, ageBand } = validateAccount(values);
  if (Object.keys(fieldErrors).length > 0 || !username || !ageBand) {
    return { error: CHECK_FIELDS, fieldErrors, values };
  }

  const result = await updateStudent(actor, id, { username, ageBand, consent: values.consent });
  if (!result.ok) return fromResult(result, values);

  redirect(`/admin/cuentas/${id}?aviso=guardada`);
}

export async function resetPasswordAction(
  id: string,
  username: string,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const password = String(formData.get("contrasena") ?? "");

  const passwordError = validateTemporaryPassword(password, username);
  if (passwordError) return { error: CHECK_FIELDS, fieldErrors: { password: passwordError } };

  const result = await resetStudentPassword(id, password);
  if (!result.ok) return fromResult(result);

  redirect(`/admin/cuentas/${id}?aviso=restablecida`);
}

/** Vacío: vuelve al límite de su tramo de edad. */
export async function setDailyLimitAction(
  id: string,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const raw = String(formData.get("limite") ?? "").trim();
  const limit = raw === "" ? null : Number(raw);
  if (limit !== null && (!Number.isInteger(limit) || limit < 1 || limit > MAX_DAILY_REPLIES)) {
    return {
      error: CHECK_FIELDS,
      fieldErrors: { limit: `Escribe un número entero entre 1 y ${MAX_DAILY_REPLIES}, o déjalo vacío.` },
      values: { limit: raw },
    };
  }

  const result = await setStudentDailyLimit(id, limit);
  if (!result.ok) return fromResult(result, { limit: raw });

  redirect(`/admin/cuentas/${id}?aviso=limite`);
}

export async function setLevelAction(
  id: string,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const level = formData.get("nivel");
  if (!isEnglishLevel(level)) return { error: "Elige un nivel." };
  const result = await setStudentLevel(id, level);
  if (!result.ok) return { error: result.error };

  redirect(`/admin/cuentas/${id}?aviso=nivel`);
}

export async function resetOnboardingAction(
  id: string,
  _prev: AdminFormState,
  _formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const result = await resetStudentOnboarding(id);
  if (!result.ok) return { error: result.error };

  redirect(`/admin/cuentas/${id}?aviso=perfil-inicial`);
}

export async function setActiveAction(
  id: string,
  active: boolean,
  _prev: AdminFormState,
  _formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const result = await setStudentActive(id, active);
  if (!result.ok) return { error: result.error };

  redirect(`/admin/cuentas/${id}?aviso=${active ? "reactivada" : "desactivada"}`);
}

export async function setArcadeAction(
  id: string,
  enabled: boolean,
  _prev: AdminFormState,
  _formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const result = await setStudentArcade(id, enabled);
  if (!result.ok) return { error: result.error };

  redirect(`/admin/cuentas/${id}?aviso=${enabled ? "arcade" : "sin-arcade"}`);
}

export async function giveConsentsAction(
  id: string,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const actor = await requireAdmin();
  const consent = readConsent(formData);
  const result = await giveStudentConsents(actor, id, consent);
  if (!result.ok) return fromResult(result, { consent });

  redirect(`/admin/cuentas/${id}?aviso=permisos`);
}

const WITHDRAWN_NOTICE: Record<ConsentPurpose, string> = {
  cuenta: "sin-permiso",
  voz_natural: "sin-voz",
  ia: "sin-ia",
  microfono: "sin-microfono",
  pronunciacion: "sin-pronunciacion",
};

export async function withdrawConsentsAction(
  id: string,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  // Lo que llega del navegador se comprueba aquí: no basta con el tipo.
  const sent = [...new Set(formData.getAll("permiso").map(String))];
  const purposes = ALL_PURPOSES.filter((purpose) => sent.includes(purpose));
  if (purposes.length === 0 || purposes.length !== sent.length) {
    return { error: "Marca al menos un permiso para retirarlo." };
  }
  const result = await withdrawStudentConsents(id, purposes);
  if (!result.ok) return { error: result.error };

  const notice = purposes.includes("cuenta")
    ? WITHDRAWN_NOTICE.cuenta
    : purposes.length === 1
      ? WITHDRAWN_NOTICE[purposes[0]]
      : "sin-varios";
  redirect(`/admin/cuentas/${id}?aviso=${notice}`);
}

export async function deleteAccountAction(
  id: string,
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const result = await deleteStudent(id, String(formData.get("confirmacion") ?? "").trim());
  if (!result.ok) return fromResult(result);

  redirect("/admin?aviso=borrada");
}
