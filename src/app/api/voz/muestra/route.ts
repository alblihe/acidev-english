import { getCurrentProfile } from "@/lib/auth/session";
import { speakResponse } from "@/lib/voice/service";
import { VOICE_SAMPLE } from "@/lib/voice/voices";

/** Frase fija para probar una voz en Ajustes. */
export async function GET(request: Request) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) {
    return Response.json({ error: "Tu sesión ha caducado. Vuelve a entrar." }, { status: 401 });
  }
  return speakResponse(profile, VOICE_SAMPLE, new URL(request.url).searchParams.get("voz"));
}
