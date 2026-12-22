import { z } from "zod";

import { getTutorProvider } from "@/lib/ai";
import { checkLimits } from "@/lib/ai/limits";
import { TutorDeclinedError } from "@/lib/ai/types";
import { getCurrentProfile } from "@/lib/auth/session";
import {
  addStudentMessage,
  countStudentMessages,
  getOwnedConversation,
  lastMessageRole,
  runTutorTurn,
} from "@/lib/conversations/service";
import { MAX_MESSAGE_LENGTH } from "@/lib/conversations/constants";

/**
 * Un turno de conversación con Lemon.
 *
 * Responde con NDJSON, una línea por evento:
 *   {"type":"text","text":"…"}      trozo de la respuesta
 *   {"type":"saved","message":{…}}  respuesta completa y guardada
 *   {"type":"error","error":"…"}    fallo a medias; no se ha guardado nada
 * Los errores antes de empezar se devuelven como JSON con su código HTTP.
 */

// Margen para proveedores reales lentos.
export const maxDuration = 60;

const bodySchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("mensaje"),
    // Sin contenido: reintentar la respuesta al último mensaje del alumno.
    content: z
      .string()
      .trim()
      .min(1, "Escribe un mensaje.")
      .max(MAX_MESSAGE_LENGTH, `Escribe como máximo ${MAX_MESSAGE_LENGTH} caracteres.`)
      .optional(),
  }),
  z.object({ kind: z.literal("explicacion") }),
  z.object({ kind: z.literal("repaso") }),
]);

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(request: Request, ctx: RouteContext<"/api/conversaciones/[id]/turno">) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) {
    return jsonError(401, "Tu sesión ha caducado. Vuelve a entrar.");
  }

  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) return jsonError(404, "Esta conversación no existe.");

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError(400, parsed.error.issues[0]?.message ?? "Petición no válida.");
  }
  const body = parsed.data;

  const conversation = await getOwnedConversation(id, profile.id);
  if (!conversation) return jsonError(404, "Esta conversación no existe.");
  // Una misión terminada queda cerrada (D-062): para repetirla se empieza otra.
  if (conversation.mission_done) return jsonError(409, "Esta misión ya está terminada. Puedes repetirla o elegir otra.");

  const provider = await getTutorProvider(profile);
  const limits = await checkLimits(profile, provider);
  if (!limits.ok) return jsonError(429, limits.reason);

  if (body.kind === "mensaje") {
    if (body.content) {
      await addStudentMessage(conversation.id, body.content);
    } else if ((await lastMessageRole(conversation.id)) !== "alumno") {
      return jsonError(409, "No hay ningún mensaje tuyo pendiente de respuesta.");
    }
  }
  if (body.kind === "repaso") {
    const studentMessages = await countStudentMessages(conversation.id);
    if (conversation.next_review_at === null || studentMessages < conversation.next_review_at) {
      return jsonError(409, "Todavía no toca repaso en esta conversación.");
    }
  }

  const encoder = new TextEncoder();
  const line = (event: unknown) => encoder.encode(`${JSON.stringify(event)}\n`);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of runTutorTurn({
          provider,
          profile,
          conversation,
          kind: body.kind,
          signal: request.signal,
        })) {
          controller.enqueue(line(event));
        }
      } catch (error) {
        // Si la persona ha cerrado la página, no hay a quién avisar.
        if (request.signal.aborted) return;
        console.error("Turno de conversación fallido", error);
        controller.enqueue(
          line({
            type: "error",
            error:
              error instanceof TutorDeclinedError
                ? "Lemon no puede responder a esto. Prueba con otro mensaje o empieza otra conversación."
                : "Lemon no ha podido responder. Inténtalo otra vez.",
          }),
        );
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
