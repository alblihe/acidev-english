import "server-only";

import { CONSENT_VERSION, type ConsentPurpose } from "@/lib/consent";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Consentimientos del tutor, con la clave secreta: el alumno no puede leerlos.
 * Para escribir, quien llama TIENE que haber pasado antes por requireAdmin().
 */

/** Permisos vigentes de un alumno. Si falla la lectura, lanza: nunca se da por concedido. */
export async function getActiveConsents(studentId: string) {
  const { data, error } = await createAdminClient()
    .from("guardian_consents")
    .select("purpose, consent_text_version")
    .eq("student_id", studentId)
    .is("revoked_at", null);
  if (error) throw new Error(`No se han podido leer los permisos: ${error.message}`);
  return data;
}

export async function hasActiveConsent(studentId: string, purpose: ConsentPurpose) {
  return (await getActiveConsents(studentId)).some((consent) => consent.purpose === purpose);
}

/** Devuelve false si no se ha guardado ninguno. */
export async function grantConsents(studentId: string, grantedBy: string, purposes: ConsentPurpose[]) {
  const { error } = await createAdminClient().rpc("admin_grant_consents", {
    p_student_id: studentId,
    p_granted_by: grantedBy,
    p_purposes: purposes,
    p_consent_text_version: CONSENT_VERSION,
  });
  return !error;
}

export async function revokeConsents(studentId: string, purposes: ConsentPurpose[]) {
  const { error } = await createAdminClient()
    .from("guardian_consents")
    .update({ revoked_at: new Date().toISOString() })
    .eq("student_id", studentId)
    .in("purpose", purposes)
    .is("revoked_at", null);
  return !error;
}
