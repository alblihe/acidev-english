import { getCurrentProfile } from "@/lib/auth/session";
import { findSong } from "@/lib/songs/content";
import { speakResponse } from "@/lib/voice/service";
import { DEFAULT_NATURAL_VOICE } from "@/lib/voice/voices";

/** Lee (no canta) un verso de una canción de la app (D-044). El texto sale siempre del código. */
export async function GET(_request: Request, ctx: RouteContext<"/api/voz/cancion/[slug]/[pieza]">) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) {
    return Response.json({ error: "Tu sesión ha caducado. Vuelve a entrar." }, { status: 401 });
  }
  const { slug, pieza } = await ctx.params;
  const index = /^f(\d)$/.exec(pieza)?.[1];
  const line = index ? findSong(slug)?.lines[Number(index)] : undefined;
  if (!line) return Response.json({ error: "Este verso no existe." }, { status: 404 });
  return speakResponse(profile, line.en, DEFAULT_NATURAL_VOICE);
}
