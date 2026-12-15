import { z } from "zod";

import { getCurrentProfile } from "@/lib/auth/session";
import { MAX_REPORT_SECONDS } from "@/lib/practice-clock";
import { createAdminClient } from "@/lib/supabase/admin";

const bodySchema = z.object({ seconds: z.number().int().min(1).max(MAX_REPORT_SECONDS) });

/**
 * Segundos del reloj de práctica (D-037). La base de datos no suma más que el
 * tiempo real transcurrido, diga lo que diga el navegador.
 */
export async function POST(request: Request) {
  const profile = await getCurrentProfile();
  if (!profile || !profile.active || profile.must_change_password) return new Response(null, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });

  const { error } = await createAdminClient().rpc("record_practice_time", {
    p_user_id: profile.id,
    p_seconds: parsed.data.seconds,
  });
  if (error) {
    console.error("No se ha podido guardar el tiempo de práctica", error.message);
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
