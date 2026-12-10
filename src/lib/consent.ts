/**
 * Permisos del tutor para menores de 14 años (D-026).
 * Si cambia cualquier texto, sube la versión y guárdala en docs/PRIVACIDAD.md.
 */

export const CONSENT_VERSION = "2026-12-v2";

export type ConsentPurpose = "cuenta" | "voz_natural";

export const CONSENT_INTRO =
  "Puedes aceptar solo una parte. El permiso 1 es necesario para tener cuenta; el 2 es opcional.";

export const CONSENT_PERMISSIONS: { purpose: ConsentPurpose; field: string; title: string; text: string }[] = [
  {
    purpose: "cuenta",
    field: "permiso_cuenta",
    title: "1. Cuenta y conversaciones",
    text: "Autorizo que Acidev English guarde el nombre de usuario, el tramo de edad, las conversaciones con Lemon y los datos de uso y progreso de este alumno, para que aprenda inglés. No se piden su nombre real ni su fecha de nacimiento. Los datos se alojan en Supabase y la web funciona en Vercel. Sé que quien administra la app puede leer las conversaciones, como tutor, y que el alumno ve un aviso.",
  },
  {
    purpose: "voz_natural",
    field: "permiso_voz",
    title: "2. Voz natural de Lemon",
    text: "Autorizo que los mensajes de Lemon que el alumno quiera escuchar se envíen a Microsoft para convertirlos en voz, en la Unión Europea. Pueden repetir algo que haya escrito el alumno. Microsoft indica que no guarda el texto ni el audio. Sin este permiso se usa la voz del dispositivo.",
  },
];

export const CONSENT_RIGHTS =
  "Puedes retirar cualquier permiso cuando quieras, sin que afecte a lo hecho hasta entonces. También puedes pedir ver, corregir o borrar los datos a quien administra la app, y reclamar ante la Agencia Española de Protección de Datos (aepd.es). Las conversaciones se guardan hasta que se borren o se elimine la cuenta.";

export const GUARDIAN_FIELD = "soy_tutor";
export const GUARDIAN_STATEMENT = "Declaro que soy madre, padre o tutor legal de este alumno.";

/** Lo marcado en el formulario. */
export type ConsentInput = { purposes: ConsentPurpose[]; guardian: boolean };

export function readConsent(formData: FormData): ConsentInput {
  return {
    purposes: CONSENT_PERMISSIONS.filter(({ field }) => formData.get(field) === "si").map(({ purpose }) => purpose),
    guardian: formData.get(GUARDIAN_FIELD) === "si",
  };
}
