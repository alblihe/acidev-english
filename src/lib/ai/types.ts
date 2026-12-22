import type { AgeBand } from "@/lib/accounts";

/**
 * Contrato del tutor (D-018). La app solo habla con esta interfaz; cada
 * proveedor (demostración, Anthropic, OpenAI…) es una implementación.
 */

/** Qué se le pide al tutor en este turno. */
export type TutorRequestKind =
  /** Primer mensaje de una conversación nueva. */
  | "inicio"
  /** Respuesta normal al último mensaje del alumno. */
  | "mensaje"
  /** «Explícamelo en español»: explica la última respuesta del tutor. */
  | "explicacion"
  /** Repaso opcional de lo practicado. */
  | "repaso";

export type TutorTurn = {
  role: "alumno" | "tutor";
  content: string;
};

/**
 * Lo único que sale de la app hacia el proveedor. Nunca incluye el nombre de
 * usuario ni ningún otro dato de la cuenta (D-019).
 */
export type TutorRequest = {
  kind: TutorRequestKind;
  topic: string;
  /** Null para el administrador, que es adulto y no tiene tramo. */
  ageBand: AgeBand | null;
  /** Conversación hasta ahora, de la más antigua a la más reciente. */
  history: TutorTurn[];
  /** Perfil de aprendizaje (D-032). Sin datos personales: solo opciones fijas. */
  learner?: { level: string | null; goals: string[]; spanishHelp: string };
  /** Misión de conversación (D-062): textos fijos de la app, sin nada del alumno. */
  mission?: TutorMission;
};

export type TutorMission = {
  /** Solo para el modo demostración; no se envía al proveedor. */
  slug: string;
  role: string;
  setting: string;
  goals: string[];
};

export type TutorUsage = {
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
};

export type TutorChunk = { type: "text"; text: string } | { type: "done"; usage: TutorUsage };

/**
 * El proveedor se ha negado a responder por sus normas de uso. No es una
 * avería: repetir lo mismo suele dar igual, así que se avisa de otra forma.
 */
export class TutorDeclinedError extends Error {}

export interface TutorProvider {
  /** Identificador que se guarda en messages.provider y ai_usage.provider. */
  readonly id: string;
  /** Las respuestas son de ejemplo, no de una IA. La interfaz lo indica. */
  readonly isDemo: boolean;
  /** Devuelve el texto a trozos y termina con un trozo «done» con el uso. */
  reply(request: TutorRequest, signal?: AbortSignal): AsyncIterable<TutorChunk>;
}
