import type { AgeBand } from "@/lib/accounts";

/**
 * Permisos del tutor para menores de edad (D-026 y D-030).
 * Si cambia cualquier texto, sube la versión y guárdala en docs/PRIVACIDAD.md.
 */

export const CONSENT_VERSION = "2026-12-v3";

/** Versiones cuyo permiso 1 es el actual: de la v2 a la v3 solo se añadió el permiso 3. */
export const CURRENT_ACCOUNT_VERSIONS = ["2026-12-v2", CONSENT_VERSION];

export type ConsentPurpose = "cuenta" | "voz_natural" | "ia";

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
  {
    purpose: "ia",
    field: "permiso_ia",
    title: "3. Respuestas con inteligencia artificial",
    text: "Autorizo que el tema, el tramo de edad y los últimos mensajes de la conversación se envíen a OpenAI para que Lemon responda. No se envía el nombre de usuario. OpenAI puede tratarlos fuera de la Unión Europea, también en Estados Unidos, y conservarlos hasta 30 días para detectar abusos. Indica que no los usa para entrenar sus modelos, salvo que se le autorice. La inteligencia artificial puede equivocarse. Sin este permiso, Lemon solo da respuestas de ejemplo.",
  },
];

/** Menores de 14: todos los permisos. De 14 a 17: solo la IA, que exige el contrato de OpenAI. */
export function permissionsFor(ageBand: AgeBand | null | undefined): ConsentPurpose[] {
  if (ageBand === "6_9" || ageBand === "10_13") return ["cuenta", "voz_natural", "ia"];
  if (ageBand === "14_17") return ["ia"];
  return [];
}

/**
 * Permisos que ya tienen su apartado en la ficha de la cuenta: los de su edad
 * actual y, si existe, el de la cuenta. Al editar no se vuelven a pedir.
 */
export function managedPurposes(ageBand: AgeBand | null | undefined, hasAccountConsent: boolean): ConsentPurpose[] {
  const purposes = permissionsFor(ageBand);
  return hasAccountConsent && !purposes.includes("cuenta") ? [...purposes, "cuenta"] : purposes;
}

export function consentIntro(ageBand: AgeBand | null | undefined) {
  return ageBand === "14_17"
    ? "Con 14 años o más, el alumno puede usar su cuenta sin tu permiso. Para que Lemon responda con inteligencia artificial, OpenAI exige además el de su madre, padre o tutor."
    : "Puedes aceptar solo una parte. El permiso 1 es necesario para tener cuenta; los demás son opcionales.";
}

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
