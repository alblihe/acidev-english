import "server-only";

import { createHash } from "node:crypto";

import { TASK_REQUEST, tutorInstructions } from "./prompt";
import { TutorDeclinedError } from "./types";
import type { TutorChunk, TutorProvider, TutorRequest, TutorUsage } from "./types";

/**
 * Tutor con la API Responses de OpenAI (D-030), comprobada el 2026-12-11.
 * - store: false, para que OpenAI no guarde la respuesta como estado (30 días por defecto).
 * - Solo el tema, el tramo de edad y los últimos mensajes; nunca el nombre de usuario.
 * - safety_identifier: un resumen irreversible del id interno, que OpenAI recomienda
 *   para detectar abusos sin bloquear toda la app.
 */

/** Dólares por millón de tokens (precio estándar). Sin precio conocido, no se usa el modelo. */
const PRICES: Record<string, { input: number; cachedInput: number; output: number }> = {
  "gpt-6-luna": { input: 0.1, cachedInput: 0.01, output: 0.5 },
  "gpt-5.6-luna": { input: 0.2, cachedInput: 0.02, output: 1.2 },
  "gpt-6.1-terra": { input: 1, cachedInput: 0.05, output: 5 },
};

const DEFAULT_MODEL = "gpt-6-luna";
const MAX_OUTPUT_TOKENS: Record<TutorRequest["kind"], number> = {
  inicio: 300,
  mensaje: 400,
  explicacion: 500,
  repaso: 600,
};
const TIMEOUT_MS = 45_000;

/** Clave y dirección de la API. También las usa la transcripción del micrófono. */
export function openaiConnection() {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) throw new Error("Falta OPENAI_API_KEY.");
  // Solo las pruebas cambian la dirección, y solo hacia este equipo.
  const testUrl = process.env.OPENAI_TEST_URL?.trim();
  if (testUrl && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(testUrl)) {
    throw new Error("OPENAI_TEST_URL solo puede apuntar a este equipo.");
  }
  return { apiKey, baseUrl: testUrl || "https://api.openai.com" };
}

function config() {
  const { apiKey, baseUrl } = openaiConnection();
  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
  const price = PRICES[model];
  if (!price) throw new Error(`OPENAI_MODEL="${model}" no tiene precio conocido en src/lib/ai/openai.ts.`);
  return { apiKey, model, price, url: `${baseUrl}/v1/responses` };
}

function cost(price: (typeof PRICES)[string], input: number, cached: number, output: number) {
  return ((input - cached) * price.input + cached * price.cachedInput + output * price.output) / 1_000_000;
}

function safetyIdentifier(userId: string) {
  return createHash("sha256").update(`acidev-english:${userId}`).digest("hex");
}

type ResponseUsage = {
  input_tokens?: number;
  input_tokens_details?: { cached_tokens?: number };
  output_tokens?: number;
};

/** Lee un flujo SSE y devuelve cada evento ya convertido de JSON. */
async function* readEvents(body: ReadableStream<Uint8Array>) {
  const decoder = new TextDecoder();
  let buffer = "";
  const reader = body.getReader();
  for (;;) {
    const { done, value: chunk } = await reader.read();
    if (done) break;
    buffer += decoder.decode(chunk, { stream: true });
    let end;
    while ((end = buffer.search(/\r?\n\r?\n/)) !== -1) {
      const block = buffer.slice(0, end);
      buffer = buffer.slice(end).replace(/^\r?\n\r?\n/, "");
      const data = block
        .split(/\r?\n/)
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trimStart())
        .join("\n");
      if (data && data !== "[DONE]") yield JSON.parse(data) as { type: string; [key: string]: unknown };
    }
  }
}

export function createOpenAITutor(userId: string): TutorProvider {
  return {
    id: "openai",
    isDemo: false,
    async *reply(request, signal): AsyncIterable<TutorChunk> {
      const { apiKey, model, price, url } = config();
      const maxOutput = MAX_OUTPUT_TOKENS[request.kind];
      const input = request.history.map((turn) => ({
        role: turn.role === "alumno" ? "user" : "assistant",
        content: turn.content,
      }));
      const taskRequest = TASK_REQUEST[request.kind];
      if (taskRequest) input.push({ role: "user", content: taskRequest });

      const timeout = AbortSignal.timeout(TIMEOUT_MS);
      const response = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          instructions: tutorInstructions(request),
          input,
          stream: true,
          store: false,
          max_output_tokens: maxOutput,
          reasoning: { effort: "none" },
          text: { verbosity: "low" },
          safety_identifier: safetyIdentifier(userId),
        }),
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      if (!response.ok || !response.body) {
        const detail = await response.text().catch(() => "");
        throw new Error(`OpenAI ha respondido ${response.status}: ${detail.slice(0, 300)}`);
      }

      let usage: ResponseUsage | undefined;
      let chars = 0;
      for await (const event of readEvents(response.body)) {
        // Si el modelo se niega, su negativa llega como «refusal» y se muestra igual que el texto.
        if (
          (event.type === "response.output_text.delta" || event.type === "response.refusal.delta") &&
          typeof event.delta === "string"
        ) {
          chars += event.delta.length;
          yield { type: "text", text: event.delta };
        } else if (event.type === "response.completed") {
          usage = (event.response as { usage?: ResponseUsage } | undefined)?.usage;
        } else if (event.type === "response.incomplete") {
          const reason = (event.response as { incomplete_details?: { reason?: string } } | undefined)
            ?.incomplete_details?.reason;
          throw new Error(`OpenAI no ha terminado la respuesta: ${reason ?? "sin motivo"}`);
        } else if (event.type === "response.failed" || event.type === "error") {
          // El filtro de OpenAI ha marcado la petición (code «invalid_prompt»).
          if (/invalid_prompt|flagged/.test(JSON.stringify(event))) {
            throw new TutorDeclinedError(`OpenAI ha rechazado la petición: ${JSON.stringify(event).slice(0, 300)}`);
          }
          throw new Error(`OpenAI ha fallado: ${JSON.stringify(event).slice(0, 300)}`);
        }
      }
      if (chars === 0) throw new Error("OpenAI no ha devuelto texto.");

      // Sin cifras de uso se cuenta lo máximo posible, para no quedarse corto con el presupuesto.
      const inputTokens = usage?.input_tokens ?? Math.ceil(JSON.stringify(input).length / 2) + 1500;
      const outputTokens = usage?.output_tokens ?? maxOutput;
      const cachedTokens = Math.min(usage?.input_tokens_details?.cached_tokens ?? 0, inputTokens);
      const tutorUsage: TutorUsage = {
        model,
        inputTokens,
        outputTokens,
        costUsd: cost(price, inputTokens, cachedTokens, outputTokens),
      };
      yield { type: "done", usage: tutorUsage };
    },
  };
}
