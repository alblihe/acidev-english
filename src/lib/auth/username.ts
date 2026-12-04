import "server-only";

import { z } from "zod";

import { requiredEnv } from "@/lib/env";

/**
 * Nombre de usuario: 3 a 20 caracteres, minúsculas, números y "_".
 * Misma regla que la restricción de public.profiles.username.
 */
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,20}$/, {
    message: "Usa de 3 a 20 caracteres: letras minúsculas sin tilde, números o _.",
  });

function accountEmailDomain() {
  return requiredEnv("ACCOUNT_EMAIL_DOMAIN", process.env.ACCOUNT_EMAIL_DOMAIN);
}

/**
 * Correo interno de una cuenta de alumno (ver docs/DECISIONS.md, D-003).
 * No recibe correo y no se muestra nunca en la interfaz.
 */
export function usernameToInternalEmail(username: string) {
  return `${usernameSchema.parse(username)}@${accountEmailDomain()}`;
}

/**
 * Lo que escribe la persona en «Usuario» se convierte en el correo con el que
 * entra en Supabase Auth. El administrador puede usar su correo real.
 */
export function loginIdentifierToEmail(identifier: string): string | null {
  const value = identifier.trim().toLowerCase();
  if (value.includes("@")) {
    return z.email().safeParse(value).success ? value : null;
  }
  const parsed = usernameSchema.safeParse(value);
  return parsed.success ? `${parsed.data}@${accountEmailDomain()}` : null;
}
