import "server-only";

import type { ConsentPurpose } from "@/lib/consent";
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
      .select("id, username, age_band, active, must_change_password, created_at, daily_reply_limit, onboarded_at, avatar")
      .eq("role", "alumno")
      .order("username"),
    supabase
      .from("guardian_consents")
      .select("student_id, purpose, consent_text_version")
      .in("purpose", ["cuenta", "ia"])
      .is("revoked_at", null),
  ]);

  if (error) throw new Error("No se han podido cargar las cuentas.");
  const versionOf = (purpose: string) =>
    new Map(
      (consents ?? [])
        .filter((consent) => consent.purpose === purpose)
        .map((consent) => [consent.student_id, consent.consent_text_version]),
    );
  const account = versionOf("cuenta");
  const ai = versionOf("ia");
  return (students ?? []).map((student) => ({
    ...student,
    /** Versión del texto aceptado para la cuenta, o null si no hay permiso vigente. */
    consentVersion: account.get(student.id) ?? null,
    /** Versión del permiso de la IA, o null si no lo tiene. */
    aiConsentVersion: ai.get(student.id) ?? null,
  }));
}

export async function getStudent(id: string) {
  const supabase = await createClient();
  const { data: student } = await supabase
    .from("profiles")
    .select(
      "id, username, role, age_band, active, must_change_password, created_at, daily_reply_limit, english_level, english_level_source, learning_goals, spanish_help, weekly_goal, daily_minutes, onboarded_at, avatar, arcade_enabled",
    )
    .eq("id", id)
    .eq("role", "alumno")
    .maybeSingle();
  if (!student) return null;

  const { data: consents } = await supabase
    .from("guardian_consents")
    .select("purpose, granted_at, consent_text_version")
    .eq("student_id", id)
    .is("revoked_at", null);

  const { data: lastTest } = await supabase
    .from("level_tests")
    .select("kind, correct, answered, total, suggested_level, created_at")
    .eq("user_id", id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Las últimas rondas de retos (D-035). Con la sesión no se leen las respuestas correctas.
  const { data: rounds } = await supabase
    .from("exercise_sets")
    .select("id, source, scene, topic, provider, total, answered, correct, created_at, conversations(tutor_can_read)")
    .eq("user_id", id)
    .order("created_at", { ascending: false })
    .limit(5);

  const active = (purpose: ConsentPurpose) => consents?.find((consent) => consent.purpose === purpose) ?? null;
  return {
    ...student,
    accountConsent: active("cuenta"),
    voiceConsent: active("voz_natural"),
    aiConsent: active("ia"),
    micConsent: active("microfono"),
    pronunciationConsent: active("pronunciacion"),
    lastTest,
    // Las conversaciones anteriores al aviso de lectura son privadas: tampoco se enseña su tema (D-019).
    rounds: (rounds ?? []).map(({ conversations, ...round }) => ({
      ...round,
      topic: round.source !== "conversacion" || conversations?.tutor_can_read ? round.topic : null,
    })),
  };
}

/** Formato de fecha en español, en la zona horaria de la familia. */
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeZone: "Europe/Madrid",
  }).format(new Date(value));
}
