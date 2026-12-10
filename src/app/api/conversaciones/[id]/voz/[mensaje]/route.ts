import { z } from "zod";

import { getCurrentProfile } from "@/lib/auth/session";
import { getOwnedConversation, getTutorMessage } from "@/lib/conversations/service";
import { speakResponse } from "@/lib/voice/service";

/**
 * Lee en voz alta un mensaje de Lemon. Solo mensajes ya guardados y de una
 * conversación propia: no sirve para convertir en voz cualquier texto.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/conversaciones/[id]/voz/[mensaje]">) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) {
    return Response.json({ error: "Tu sesión ha caducado. Vuelve a entrar." }, { status: 401 });
  }

  const { id, mensaje } = await ctx.params;
  const notFound = () => Response.json({ error: "Este mensaje no existe." }, { status: 404 });
  if (!z.uuid().safeParse(id).success || !/^\d{1,15}$/.test(mensaje)) return notFound();

  const conversation = await getOwnedConversation(id, profile.id);
  if (!conversation) return notFound();
  const message = await getTutorMessage(conversation.id, Number(mensaje));
  if (!message) return notFound();

  return speakResponse(profile, message.content, new URL(request.url).searchParams.get("voz"));
}
