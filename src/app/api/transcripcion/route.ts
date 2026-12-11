import { transcribe } from "@/lib/ai/transcription";
import { getCurrentProfile } from "@/lib/auth/session";

/**
 * Micrófono (D-031): recibe una grabación y devuelve el texto. No se guarda
 * el audio ni el texto; el alumno lo revisa y lo envía como un mensaje más.
 */
export async function POST(request: Request) {
  const noStore = { "Cache-Control": "no-store" };
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) {
    return Response.json({ error: "Tu sesión ha caducado. Vuelve a entrar." }, { status: 401, headers: noStore });
  }

  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof File)) {
    return Response.json({ error: "No ha llegado ninguna grabación." }, { status: 400, headers: noStore });
  }

  const result = await transcribe(profile, audio, Number(form?.get("segundos")));
  return result.ok
    ? Response.json({ text: result.text }, { headers: noStore })
    : Response.json({ error: result.error }, { status: result.status, headers: noStore });
}
