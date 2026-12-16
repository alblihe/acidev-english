import { getCurrentProfile } from "@/lib/auth/session";
import { expressionSpeech, findScene, voiceOf } from "@/lib/scenes/content";
import { speakResponse } from "@/lib/voice/service";

/**
 * Lee una pieza de una escena (D-040): una frase («f0») con la voz de su
 * personaje, o una expresión («e0») con la voz elegida. El texto sale siempre
 * del código: no sirve para convertir en voz cualquier texto.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/voz/escena/[slug]/[pieza]">) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) {
    return Response.json({ error: "Tu sesión ha caducado. Vuelve a entrar." }, { status: 401 });
  }

  const { slug, pieza } = await ctx.params;
  const scene = findScene(slug);
  const [, type, index] = /^([fe])(\d)$/.exec(pieza) ?? [];
  const line = type === "f" ? scene?.lines[Number(index)] : undefined;
  if (scene && line) return speakResponse(profile, line[1], voiceOf(scene.cast[line[0]]));

  const expression = type === "e" ? scene?.expressions[Number(index)] : undefined;
  if (!expression) return Response.json({ error: "Esta frase no existe." }, { status: 404 });
  return speakResponse(profile, expressionSpeech(expression), new URL(request.url).searchParams.get("voz"));
}
