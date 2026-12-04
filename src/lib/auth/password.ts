import { z } from "zod";

/**
 * Reglas de contraseña. Coinciden con supabase/config.jsonc
 * (minimum_password_length 10, password_requirements letters_digits),
 * que Supabase Auth vuelve a comprobar por su cuenta.
 */
export const PASSWORD_RULES_TEXT = "Al menos 10 caracteres, con letras y números.";

export const newPasswordSchema = z
  .string()
  .min(10, { message: "Tiene que tener al menos 10 caracteres." })
  .max(72, { message: "Tiene que tener como mucho 72 caracteres." })
  .refine((value) => /\p{L}/u.test(value) && /\d/.test(value), {
    message: "Tiene que tener letras y números.",
  });
