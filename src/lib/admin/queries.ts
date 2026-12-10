import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * Lecturas del panel. Usan la sesión del administrador, no la clave secreta:
 * las reglas RLS se aplican también aquí (D-015).
 */

export async function listStudents() {
  const supabase = await createClient();
  const [{ data: students, error }, { data: consents }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, username, age_band, active, must_change_password, created_at, daily_reply_limit")
      .eq("role", "alumno")
      .order("username"),
    supabase.from("guardian_consents").select("student_id").is("revoked_at", null),
  ]);

  if (error) throw new Error("No se han podido cargar las cuentas.");
  const withConsent = new Set((consents ?? []).map((consent) => consent.student_id));
  return (students ?? []).map((student) => ({ ...student, hasConsent: withConsent.has(student.id) }));
}

export async function getStudent(id: string) {
  const supabase = await createClient();
  const { data: student } = await supabase
    .from("profiles")
    .select("id, username, role, age_band, active, must_change_password, created_at, daily_reply_limit")
    .eq("id", id)
    .eq("role", "alumno")
    .maybeSingle();
  if (!student) return null;

  const { data: consents } = await supabase
    .from("guardian_consents")
    .select("granted_at, consent_text_version, revoked_at")
    .eq("student_id", id)
    .order("granted_at", { ascending: false });

  const activeConsent = (consents ?? []).find((consent) => consent.revoked_at === null) ?? null;
  return { ...student, activeConsent };
}

/** Formato de fecha en español, en la zona horaria de la familia. */
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeZone: "Europe/Madrid",
  }).format(new Date(value));
}
