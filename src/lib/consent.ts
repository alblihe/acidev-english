import type { AgeBand } from "@/lib/accounts";

/**
 * Permisos del tutor para menores de edad (D-026, D-030, D-031 y D-063).
 * Si cambia cualquier texto, sube la versión, guárdala en docs/PRIVACIDAD.md y
 * añade el texto anterior a PREVIOUS_TEXTS (más abajo), para que la ficha lo siga enseñando.
 */

export const CONSENT_VERSION = "2026-12-v8";

/** Versiones cuyo permiso 1 es el actual: desde la v2 solo han cambiado los permisos 3 y 4, y la v8 añade el 5. */
export const CURRENT_ACCOUNT_VERSIONS = [
  "2026-12-v2",
  "2026-12-v3",
  "2026-12-v4",
  "2026-12-v5",
  "2026-12-v6",
  "2026-12-v7",
  CONSENT_VERSION,
];

/**
 * Versiones del permiso 3 que incluyen el nivel y los objetivos (D-032). Con
 * una anterior, Lemon sigue respondiendo, pero sin enviar esos datos a OpenAI.
 */
export const AI_PROFILE_VERSIONS = ["2026-12-v5", "2026-12-v6", "2026-12-v7", CONSENT_VERSION];

/**
 * Versiones del permiso 3 que incluyen preparar ejercicios (D-035). Con una
 * anterior, los retos son de ejemplo y no se puede practicar un tema.
 */
export const AI_EXERCISE_VERSIONS = ["2026-12-v6", "2026-12-v7", CONSENT_VERSION];

/**
 * Versiones del permiso 3 que incluyen corregir textos y explicar fragmentos, y
 * guardarlos (D-046). Con una anterior, Writing funciona sin corrección y sin guardar el texto.
 */
export const AI_WRITING_VERSIONS = ["2026-12-v7", CONSENT_VERSION];

export type ConsentPurpose = "cuenta" | "voz_natural" | "ia" | "microfono" | "pronunciacion";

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
    text: "Autorizo que el tema, el tramo de edad, el nivel de inglés y los objetivos de aprendizaje que haya elegido y los últimos mensajes de la conversación se envíen a OpenAI para que Lemon responda y prepare ejercicios, también sobre los temas que el alumno pida practicar. También los textos que el alumno escriba en Writing, para corregirlos, y los fragmentos en inglés que traiga, para explicárselos. Esos textos y sus correcciones se guardan en su cuenta: el alumno puede borrarlos y quien administra la app puede leerlos, como tutor. No se envía el nombre de usuario. OpenAI puede tratarlos fuera de la Unión Europea, también en Estados Unidos, y conservarlos hasta 30 días para detectar abusos. Indica que no los usa para entrenar sus modelos, salvo que se le autorice. La inteligencia artificial puede equivocarse. Sin este permiso, Lemon solo da respuestas y ejercicios de ejemplo, y los textos de Writing ni se corrigen ni se guardan.",
  },
  {
    purpose: "microfono",
    field: "permiso_microfono",
    title: "4. Micrófono",
    text: "Autorizo que la voz del alumno se grabe cuando pulse el micrófono y se envíe a OpenAI para pasarla a texto, también fuera de la Unión Europea. Acidev English no guarda la grabación, solo el texto que el alumno envíe. OpenAI indica que tampoco la guarda. Sin este permiso, el alumno puede escribir.",
  },
  {
    purpose: "pronunciacion",
    field: "permiso_pronunciacion",
    title: "5. Pronunciación",
    text: "Autorizo que, cuando el alumno practique la pronunciación y pulse el micrófono, su voz se grabe y se envíe a Microsoft, en la Unión Europea, junto con la frase en inglés que intenta decir, para darle una nota por palabra. No se envía el nombre de usuario. Acidev English no guarda la grabación, solo las notas, como el resto de su progreso. Microsoft indica que no guarda el audio ni el resultado. La nota es orientativa y puede equivocarse. Sin este permiso, el alumno no ve los ejercicios de pronunciación.",
  },
];

export const ALL_PURPOSES = CONSENT_PERMISSIONS.map(({ purpose }) => purpose);

/** Menores de 14: todos los permisos. De 14 a 17: los de OpenAI, porque su contrato exige el del tutor. */
export function permissionsFor(ageBand: AgeBand | null | undefined): ConsentPurpose[] {
  if (ageBand === "6_9" || ageBand === "10_13") return ["cuenta", "voz_natural", "ia", "microfono", "pronunciacion"];
  if (ageBand === "14_17") return ["ia", "microfono"];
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
    ? "Con 14 años o más, el alumno puede usar su cuenta sin tu permiso. Para que Lemon responda con inteligencia artificial y para usar el micrófono, OpenAI exige además el de su madre, padre o tutor. Los dos son opcionales."
    : "Puedes aceptar solo una parte. El permiso 1 es necesario para tener cuenta; los demás son opcionales.";
}

export const CONSENT_RIGHTS =
  "Puedes retirar cualquier permiso cuando quieras, sin que afecte a lo hecho hasta entonces. También puedes pedir ver, corregir o borrar los datos a quien administra la app, y reclamar ante la Agencia Española de Protección de Datos (aepd.es). Las conversaciones se guardan hasta que se borren o se elimine la cuenta.";

export const GUARDIAN_FIELD = "soy_tutor";
export const GUARDIAN_STATEMENT = "Declaro que soy madre, padre o tutor legal de este alumno.";

/* ---------- Textos de versiones anteriores ---------- */

const PREFIX = "2026-12-v";

/** Primera versión en la que existe cada permiso. */
const FIRST_VERSION: Record<ConsentPurpose, number> = { cuenta: 1, voz_natural: 2, ia: 3, microfono: 4, pronunciacion: 8 };

/** Permiso 3 de la v3 y la v4: aún no mencionaba el nivel ni los objetivos. La v5 los añadió, sin los ejercicios. */
const AI_TEXT_V3 =
  "Autorizo que el tema, el tramo de edad y los últimos mensajes de la conversación se envíen a OpenAI para que Lemon responda. No se envía el nombre de usuario. OpenAI puede tratarlos fuera de la Unión Europea, también en Estados Unidos, y conservarlos hasta 30 días para detectar abusos. Indica que no los usa para entrenar sus modelos, salvo que se le autorice. La inteligencia artificial puede equivocarse. Sin este permiso, Lemon solo da respuestas de ejemplo.";

/**
 * Solo los textos que cambiaron, sacados del historial de git (D-034). Si una
 * versión no está aquí, su texto es el actual.
 */
const PREVIOUS_TEXTS: Partial<Record<ConsentPurpose, Record<string, { text: string; statement?: string }>>> = {
  cuenta: {
    "2026-12-v1": {
      text: "Como madre, padre o tutor legal, autorizo que Acidev English trate los datos mínimos de esta cuenta (nombre de usuario, tramo de edad, actividad y progreso) para que pueda aprender inglés con la app. Sé que puedo pedir que se borren en cualquier momento.",
      statement: "Doy mi consentimiento como madre, padre o tutor legal.",
    },
  },
  ia: {
    "2026-12-v3": { text: AI_TEXT_V3 },
    "2026-12-v4": { text: AI_TEXT_V3 },
    "2026-12-v6": {
      text: "Autorizo que el tema, el tramo de edad, el nivel de inglés y los objetivos de aprendizaje que haya elegido y los últimos mensajes de la conversación se envíen a OpenAI para que Lemon responda y prepare ejercicios, también sobre los temas que el alumno pida practicar. No se envía el nombre de usuario. OpenAI puede tratarlos fuera de la Unión Europea, también en Estados Unidos, y conservarlos hasta 30 días para detectar abusos. Indica que no los usa para entrenar sus modelos, salvo que se le autorice. La inteligencia artificial puede equivocarse. Sin este permiso, Lemon solo da respuestas y ejercicios de ejemplo.",
    },
    "2026-12-v5": {
      text: "Autorizo que el tema, el tramo de edad, el nivel de inglés y los objetivos de aprendizaje que haya elegido y los últimos mensajes de la conversación se envíen a OpenAI para que Lemon responda. No se envía el nombre de usuario. OpenAI puede tratarlos fuera de la Unión Europea, también en Estados Unidos, y conservarlos hasta 30 días para detectar abusos. Indica que no los usa para entrenar sus modelos, salvo que se le autorice. La inteligencia artificial puede equivocarse. Sin este permiso, Lemon solo da respuestas de ejemplo.",
    },
  },
};

/** El texto que se aceptó con esa versión, o null si no es una versión conocida. */
export function acceptedConsentText(purpose: ConsentPurpose, version: string) {
  const number = version.startsWith(PREFIX) ? Number(version.slice(PREFIX.length)) : NaN;
  const current = Number(CONSENT_VERSION.slice(PREFIX.length));
  if (!Number.isInteger(number) || number < FIRST_VERSION[purpose] || number > current) return null;
  const previous = PREVIOUS_TEXTS[purpose]?.[version];
  return {
    text: previous?.text ?? CONSENT_PERMISSIONS.find((permission) => permission.purpose === purpose)!.text,
    statement: previous?.statement ?? GUARDIAN_STATEMENT,
  };
}

/** Lo marcado en el formulario. */
export type ConsentInput = { purposes: ConsentPurpose[]; guardian: boolean };

export function readConsent(formData: FormData): ConsentInput {
  return {
    purposes: CONSENT_PERMISSIONS.filter(({ field }) => formData.get(field) === "si").map(({ purpose }) => purpose),
    guardian: formData.get(GUARDIAN_FIELD) === "si",
  };
}
