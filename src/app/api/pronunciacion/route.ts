import { getCurrentProfile } from "@/lib/auth/session";
import { MAX_SECONDS } from "@/lib/pronunciation/content";
import { assessAttempt } from "@/lib/pronunciation/service";

/**
 * Pronunciación (D-064): recibe la frase («grupo:posición») y la grabación en
 * WAV, y devuelve las notas. La grabación no se guarda.
 */

export const maxDuration = 30;

/** WAV de 16 kHz y 16 bits: 32 000 bytes por segundo, más un margen. */
const MAX_BYTES = 44 + 32_000 * (MAX_SECONDS + 1);

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) {
    return jsonError(401, "Tu sesión ha caducado. Vuelve a entrar.");
  }

  const form = await request.formData().catch(() => null);
  const phrase = form?.get("frase");
  const audio = form?.get("audio");
  if (typeof phrase !== "string" || !(audio instanceof File)) return jsonError(400, "Petición no válida.");
  if (audio.size > MAX_BYTES) return jsonError(413, `Graba como mucho ${MAX_SECONDS} segundos.`);

  try {
    const result = await assessAttempt(profile, phrase, await audio.arrayBuffer());
    if (!result.ok) return jsonError(result.status, result.error);
    return Response.json({ scores: result.scores }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Pronunciación fallida", error);
    return jsonError(502, "No se ha podido evaluar la grabación. Inténtalo otra vez.");
  }
}
