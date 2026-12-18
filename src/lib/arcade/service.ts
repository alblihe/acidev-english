import "server-only";

import type { Profile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { arcadeOpen, findArcadeGame } from "./content";

/**
 * Arcade (D-053). Escribe con la clave secreta, así que cada función recibe el
 * perfil ya comprobado y filtra siempre por su id (D-007).
 */

/** Fichas y récords. Con la sesión: RLS deja ver lo propio o, al administrador, todo. */
export async function getArcade(userId: string) {
  const supabase = await createClient();
  const [tokens, plays] = await Promise.all([
    supabase.from("arcade_tokens").select("tokens").eq("user_id", userId).maybeSingle(),
    supabase.from("arcade_plays").select("game, score").eq("user_id", userId).not("score", "is", null),
  ]);
  if (tokens.error) throw new Error(`No se han podido leer las fichas: ${tokens.error.message}`);
  if (plays.error) throw new Error(`No se han podido leer las partidas: ${plays.error.message}`);
  const records = new Map<string, number>();
  for (const { game, score } of plays.data) records.set(game, Math.max(records.get(game) ?? 0, score ?? 0));
  return { tokens: tokens.data?.tokens ?? 0, records, played: plays.data.length };
}

export type StartResult = { ok: true; playId: string } | { ok: false; error: string };

/** Gasta una ficha. */
export async function startPlay(profile: Profile, slug: string): Promise<StartResult> {
  if (!findArcadeGame(slug)) return { ok: false, error: "This game doesn't exist." };
  if (!arcadeOpen(profile)) return { ok: false, error: "The Arcade is closed for your account." };
  const { data, error } = await createAdminClient().rpc("start_arcade_play", { p_user_id: profile.id, p_game: slug });
  if (error) throw new Error(`No se ha podido empezar la partida: ${error.message}`);
  if (!data) return { ok: false, error: "You have no tokens left. Finish an activity to get one!" };
  return { ok: true, playId: data };
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Apunta la puntuación y dice si es un récord. */
export async function finishPlay(profile: Profile, playId: string, slug: string, raw: number) {
  const game = findArcadeGame(slug);
  if (!game || !UUID.test(playId) || !Number.isInteger(raw) || raw < 0 || raw > game.maxScore) return null;
  const { records } = await getArcade(profile.id);
  const before = records.get(slug) ?? 0;
  const { data, error } = await createAdminClient().rpc("finish_arcade_play", {
    p_user_id: profile.id,
    p_play_id: playId,
    p_score: raw,
  });
  if (error) throw new Error(`No se ha podido guardar la partida: ${error.message}`);
  if (!data) return null;
  return { record: raw > before && raw > 0, best: Math.max(before, raw) };
}
