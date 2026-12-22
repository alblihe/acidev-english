import "server-only";

import type { Profile } from "@/lib/auth/session";
import { getWrittenResults } from "@/lib/exercises/service";
import { madridDay } from "@/lib/progress";
import { sceneLevelFor, type SceneLevel } from "@/lib/scenes/content";
import { createClient } from "@/lib/supabase/server";
import { findWritingTask } from "@/lib/writing/content";
import { getDoneTasks } from "@/lib/writing/service";
import { activityOf, isPassed, PATHS, ZONES, zoneGoal, type Activity, type Zone } from "./content";

/** El mapa (D-049). No guarda nada: sale de los resultados que ya hay. */

export type Stop = Activity & {
  passed: boolean;
  /** Todo acertado. */
  perfect: boolean;
  /** Ronda a medias. */
  open_round: boolean;
  /** «6 de 8», o null si no hay resultado. */
  best: string | null;
};

export type JourneyZone = Zone & {
  stops: Stop[];
  /** Todas superadas: da la medalla. */
  done: boolean;
  /** Se puede entrar: es la primera o la anterior está superada (D-059). */
  open: boolean;
  /** Paradas que abren la siguiente zona. */
  goal: number;
  passed: number;
};

export function journeyLevel(profile: Pick<Profile, "age_band" | "english_level">): SceneLevel {
  return sceneLevelFor(profile.age_band, profile.english_level);
}

/** Lo que ha hecho en todas las paradas, de cualquier nivel. */
export async function loadStopResults(userId: string) {
  const [results, tasks] = await Promise.all([getWrittenResults(userId), getDoneTasks(userId)]);
  return { results, tasks };
}

export async function getJourney(userId: string, level: SceneLevel) {
  return buildJourney(level, await loadStopResults(userId));
}

export function buildJourney(level: SceneLevel, { results, tasks }: Awaited<ReturnType<typeof loadStopResults>>) {
  const done = (slug: string) => {
    const best = results.get(slug)?.best ?? null;
    return tasks.has(slug) || (best !== null && isPassed(best, results.get(slug)!.total));
  };
  // Una zona en la que ya ha superado algo no se vuelve a cerrar, aunque se
  // añadan paradas a las anteriores y suba lo que piden (D-061).
  const reached = PATHS[level].findLastIndex((slugs) => slugs.some(done));
  let open = true;
  const zones: JourneyZone[] = ZONES[level].map((zone, i) => {
    open = open || i <= reached;
    const stops = PATHS[level][i].map((slug): Stop => {
      const result = results.get(slug);
      const best = result?.best ?? null;
      const written = tasks.has(slug);
      return {
        ...activityOf(slug),
        passed: written || (best !== null && isPassed(best, result!.total)),
        perfect: best !== null && best === result!.total,
        open_round: result?.open ?? false,
        best: best === null ? null : `${best} de ${result!.total}`,
      };
    });
    const passed = stops.filter((stop) => stop.passed).length;
    const goal = zoneGoal(stops.length);
    const item = { ...zone, stops, done: passed === stops.length, open, goal, passed };
    // La siguiente se abre al superar casi todas las de esta.
    open = open && passed >= goal;
    return item;
  });
  const stops = zones.flatMap((zone) => zone.stops);
  // Lo siguiente, solo de las zonas abiertas.
  const pending = zones.filter((zone) => zone.open).flatMap((zone) => zone.stops.filter((stop) => !stop.passed));
  // Primero, lo que dejó a medias; después, el orden del camino.
  const steps = [...pending.filter((stop) => stop.open_round), ...pending.filter((stop) => !stop.open_round)].slice(
    0,
    3,
  );
  const passed = stops.filter((stop) => stop.passed).length;
  const castle = zones[zones.length - 1];
  // El castillo se conquista como cualquier zona: abierto y con casi todas superadas.
  return { level, zones, steps, passed, total: stops.length, conquered: castle.open && castle.passed >= castle.goal };
}

const SOURCES: Record<string, string> = {
  conversacion: "Retos de una conversación",
  tema: "Retos sobre un tema",
  escena: "Escena",
  nivel: "Retos",
  juego: "Juego",
  listening: "Listening",
};

/** «hoy», «ayer», «hace 5 días». */
function ago(date: string) {
  const days = Math.round((Date.parse(madridDay()) - Date.parse(madridDay(new Date(date)))) / 86_400_000);
  return days <= 0 ? "hoy" : days === 1 ? "ayer" : `hace ${days} días`;
}

/** Lo último que hizo, para recordárselo al volver. Null si aún no ha hecho nada. */
export async function getLastActivity(userId: string) {
  const supabase = await createClient();
  const [round, writing, conversation] = await Promise.all([
    supabase
      .from("exercise_sets")
      .select("source, scene, topic, total, correct, created_at, completed_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("writings")
      .select("task, topic, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("conversations")
      .select("topic, last_message_at")
      .eq("user_id", userId)
      .order("last_message_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  for (const { error } of [round, writing, conversation])
    if (error) throw new Error(`No se ha podido leer la última actividad: ${error.message}`);

  const list: { at: string; kind: string; title: string; result: string }[] = [];
  if (round.data) {
    const { source, scene, topic, total, correct, created_at, completed_at } = round.data;
    const song = scene?.startsWith("cancion-");
    list.push({
      at: completed_at ?? created_at,
      kind: song ? "Canción" : (SOURCES[source] ?? "Retos"),
      title: topic,
      result: completed_at ? `${correct} de ${total}` : "sin terminar",
    });
  }
  if (writing.data) {
    const { task, topic, created_at } = writing.data;
    list.push({
      at: created_at,
      kind: "Writing",
      title: topic ?? findWritingTask(task)?.title ?? "Texto",
      result: "texto terminado",
    });
  }
  if (conversation.data)
    list.push({
      at: conversation.data.last_message_at,
      kind: "Conversación",
      title: conversation.data.topic,
      result: "con Lemon",
    });
  const last = list.sort((a, b) => Date.parse(b.at) - Date.parse(a.at))[0];
  return last ? { ...last, when: ago(last.at) } : null;
}
