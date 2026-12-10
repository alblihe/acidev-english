import "server-only";

import { z } from "zod";

import { requiredEnv } from "@/lib/env";

/**
 * Nombre de usuario: 3 a 20 caracteres: letras sin tilde, números y "_".
 * Distingue mayúsculas y minúsculas (D-028).
 * Misma regla que la restricción de public.profiles.username.
 */
export const usernameSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_]{3,20}$/, {
    message: "Usa de 3 a 20 caracteres: letras sin tilde ni ñ, números o _.",
  });

function accountEmailDomain() {
  return requiredEnv("ACCOUNT_EMAIL_DOMAIN", process.env.ACCOUNT_EMAIL_DOMAIN);
}

/**
 * Correo interno de una cuenta de alumno (ver docs/DECISIONS.md, D-003).
 * No recibe correo y no se muestra nunca en la interfaz.
 *
 * Supabase Auth guarda los correos en minúsculas, así que cada mayúscula se
 * marca con un guion detrás: «Lemon» → «l-emon». El guion no se admite en los
 * nombres de usuario, por lo que dos nombres distintos nunca dan el mismo correo.
 */
export function usernameToInternalEmail(username: string) {
  const local = usernameSchema.parse(username).replace(/[A-Z]/g, (letter) => `${letter.toLowerCase()}-`);
  return `${local}@${accountEmailDomain()}`;
}

/**
 * Lo que escribe la persona en «Usuario» se convierte en el correo con el que
 * entra en Supabase Auth. El administrador puede usar su correo real.
 */
export function loginIdentifierToEmail(identifier: string): string | null {
  const value = identifier.trim();
  if (value.includes("@")) {
    return z.email().safeParse(value).success ? value.toLowerCase() : null;
  }
  return usernameSchema.safeParse(value).success ? usernameToInternalEmail(value) : null;
}
