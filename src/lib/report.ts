import "server-only";

import { madridDay } from "@/lib/progress";
import { LEARNED_STEP } from "@/lib/review/service";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Informe semanal para el tutor (D-070): lo que ha hecho una persona de lunes a
 * domingo. Solo junta datos que el tutor ya podía ver en su ficha; no guarda nada.
 */

const DAY_MS = 86_400_000;

export type ReportWeek = "esta" | "pasada";

export type WeeklyReport = {
  /** Lunes y domingo de la semana, AAAA-MM-DD. */
  from: string;
  to: string;
  seconds: number;
  previousSeconds: number;
  days: number;
  /** Días en los que llegó a su meta de minutos. */
  goalDays: number;
  topics: { topic: string; rounds: number; correct: number; total: number }[];
  /** Retos que ha vuelto a fallar en el repaso. */
  errors: { prompt: string; answer: string; times: number }[];
  learned: string[];
};

function monday(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  return new Date(date.getTime() - ((date.getUTCDay() + 6) % 7) * DAY_MS);
}
const shift = (date: Date, days: number) => new Date(date.getTime() + days * DAY_MS).toISOString().slice(0, 10);

/** Medianoche de Madrid de un día, como instante: sirve para comparar con columnas timestamptz. */
function madridMidnight(day: string) {
  // Probamos el desfase de ese día (+1 en invierno, +2 en verano).
  const noon = new Date(`${day}T12:00:00Z`);
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", hour12: false }).format(noon),
  );
  return new Date(Date.parse(`${day}T00:00:00Z`) - (hour - 12) * 3_600_000).toISOString();
}

export async function getWeeklyReport(userId: string, dailyMinutes: number, week: ReportWeek): Promise<WeeklyReport> {
  const admin = createAdminClient();
  const start = monday(madridDay());
  const offset = week === "pasada" ? -7 : 0;
  const from = shift(start, offset);
  const to = shift(start, offset + 6);
  const previousFrom = shift(start, offset - 7);
  const since = madridMidnight(from);
  const until = madridMidnight(shift(start, offset + 7));

  const [days, rounds, errors, learned] = await Promise.all([
    admin
      .from("practice_days")
      .select("day, seconds, points")
      .eq("user_id", userId)
      .gte("day", previousFrom)
      .lte("day", to),
    admin
      .from("exercise_sets")
      .select("topic, total, correct")
      .eq("user_id", userId)
      .not("completed_at", "is", null)
      .gte("completed_at", since)
      .lt("completed_at", until),
    admin
      .from("review_items")
      .select("lapses, exercise_items (prompt, options, correct_index)")
      .eq("user_id", userId)
      .eq("kind", "reto")
      .gte("lapses", 1)
      .gte("reviewed_at", since)
      .lt("reviewed_at", until)
      .order("lapses", { ascending: false })
      .limit(5),
    admin
      .from("review_items")
      .select("kind, word, saved_expressions (text)")
      .eq("user_id", userId)
      .in("kind", ["palabra", "expresion"])
      .gte("step", LEARNED_STEP)
      .gte("reviewed_at", since)
      .lt("reviewed_at", until)
      .order("reviewed_at")
      .limit(50),
  ]);
  for (const result of [days, rounds, errors, learned]) {
    if (result.error) throw new Error(`No se ha podido leer el informe: ${result.error.message}`);
  }

  const thisWeek = days.data!.filter((row) => row.day >= from);
  const lastWeek = days.data!.filter((row) => row.day < from);
  const topics = new Map<string, WeeklyReport["topics"][number]>();
  for (const round of rounds.data!) {
    const key = round.topic.toLowerCase();
    const entry = topics.get(key) ?? { topic: round.topic, rounds: 0, correct: 0, total: 0 };
    topics.set(key, {
      ...entry,
      rounds: entry.rounds + 1,
      correct: entry.correct + round.correct,
      total: entry.total + round.total,
    });
  }

  return {
    from,
    to,
    seconds: thisWeek.reduce((sum, row) => sum + row.seconds, 0),
    previousSeconds: lastWeek.reduce((sum, row) => sum + row.seconds, 0),
    days: thisWeek.filter((row) => row.points > 0 || row.seconds >= 60).length,
    goalDays: thisWeek.filter((row) => row.seconds >= dailyMinutes * 60).length,
    topics: [...topics.values()].sort((a, b) => b.rounds - a.rounds),
    errors: errors.data!.flatMap(({ lapses, exercise_items: item }) =>
      item ? [{ prompt: item.prompt, answer: item.options[item.correct_index], times: lapses + 1 }] : [],
    ),
    learned: learned.data!.flatMap(({ kind, word, saved_expressions: saved }) =>
      kind === "palabra" ? (word ? [word] : []) : saved ? [saved.text] : [],
    ),
  };
}
