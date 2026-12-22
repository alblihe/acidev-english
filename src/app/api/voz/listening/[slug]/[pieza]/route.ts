import { getCurrentProfile } from "@/lib/auth/session";
import { findExamAudio } from "@/lib/exam/content";
import { findListening } from "@/lib/listening/content";
import { findStory } from "@/lib/stories/content";
import { voiceOf } from "@/lib/scenes/content";
import { speakResponse } from "@/lib/voice/service";

/** Lee una frase de un audio de «Listening» (D-045), de la prueba de nivel (D-051) o de una historia (D-065). El texto sale siempre del código. */
export async function GET(_request: Request, ctx: RouteContext<"/api/voz/listening/[slug]/[pieza]">) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) {
    return Response.json({ error: "Tu sesión ha caducado. Vuelve a entrar." }, { status: 401 });
  }
  const { slug, pieza } = await ctx.params;
  const listening = findListening(slug) ?? findExamAudio(slug) ?? findStory(slug);
  const index = /^f(\d{1,2})$/.exec(pieza)?.[1];
  const line = index ? listening?.lines[Number(index)] : undefined;
  if (!listening || !line) return Response.json({ error: "Esta frase no existe." }, { status: 404 });
  return speakResponse(profile, line[1], voiceOf(listening.cast[line[0]]));
}
