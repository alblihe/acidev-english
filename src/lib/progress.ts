import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

/**
 * «Mi progreso» (D-037), objetivo semanal y logros (D-038). Lecturas con la sesión, protegidas por RLS: cada
 * persona lee lo suyo y el administrador, lo de todos. Siempre se filtra por id.
 */

type Row = Database["public"]["Tables"]["practice_days"]["Row"];

export type Period = "semana" | "mes";

export type ChartDay = { day: string; minutes: number; isToday: boolean; isFuture: boolean };

type Score = { answers: number; correct: number };

type Totals = {
  days: number;
  seconds: number;
  points: number;
  rounds: number;
  conversation: Score;
  topic: Score;
  scene: Score;
  game: Score;
  listening: Score;
  /** Textos de Writing, uno al día por tarea como mucho. */
  writings: number;
  decoded: number;
};

const DAY_MS = 86_400_000;

/** El día en España, como AAAA-MM-DD. */
export function madridDay(date = new Date()) {
  // en-CA da el formato AAAA-MM-DD, el mismo que devuelve la base de datos.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(date);
}

const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date) => date.toISOString().slice(0, 10);

/** Los días de esta semana (de lunes a domingo) o de este mes. */
function periodDays(period: Period, today: string): string[] {
  const now = toDate(today);
  const start =
    period === "semana"
      ? new Date(now.getTime() - ((now.getUTCDay() + 6) % 7) * DAY_MS)
      : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const count =
    period === "semana" ? 7 : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => toDay(new Date(start.getTime() + i * DAY_MS)));
}

/** Abrir la app sin hacer nada no es practicar: hace falta un mensaje, un reto o un minuto. */
const practised = (row: Row) => row.points > 0 || row.seconds >= 60;

/** Actividades de un día para abrir el cofre (D-050). */
export const CHEST_STEPS = 3;

/** Rondas, textos, descifrar un texto (una vez) y, con cinco mensajes, hablar con Lemon. */
const stepsOf = (row: Row) =>
  row.rounds + row.writing_texts + Math.min(row.decoded_texts, 1) + Number(row.messages >= 5);

type Counter =
  | "seconds"
  | "points"
  | "rounds"
  | "conversation_answers"
  | "conversation_correct"
  | "topic_answers"
  | "topic_correct"
  | "scene_answers"
  | "scene_correct"
  | "game_answers"
  | "game_correct"
  | "listening_answers"
  | "listening_correct"
  | "writing_texts"
  | "decoded_texts";

function sum(rows: Row[]): Totals {
  const total = (key: Counter) => rows.reduce((value, row) => value + row[key], 0);
  return {
    days: rows.filter(practised).length,
    seconds: total("seconds"),
    points: total("points"),
    rounds: total("rounds"),
    conversation: { answers: total("conversation_answers"), correct: total("conversation_correct") },
    topic: { answers: total("topic_answers"), correct: total("topic_correct") },
    scene: { answers: total("scene_answers"), correct: total("scene_correct") },
    game: { answers: total("game_answers"), correct: total("game_correct") },
    listening: { answers: total("listening_answers"), correct: total("listening_correct") },
    writings: total("writing_texts"),
    decoded: total("decoded_texts"),
  };
}

async function loadDays(userId: string): Promise<Row[]> {
  const supabase = await createClient();
  const rows: Row[] = [];
  const size = 1000; // Lo máximo que devuelve Supabase de una vez.
  for (;;) {
    const { data, error } = await supabase
      .from("practice_days")
      .select("*")
      .eq("user_id", userId)
      .order("day")
      .range(rows.length, rows.length + size - 1);
    if (error) throw new Error(`No se ha podido leer el progreso: ${error.message}`);
    rows.push(...data);
    if (data.length < size) return rows;
  }
}

/** Los días con cofre, del primero al último. */
export async function getChestDays(userId: string) {
  return (await loadDays(userId)).filter((row) => stepsOf(row) >= CHEST_STEPS).map((row) => row.day);
}

async function loadWeeks(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("practice_weeks")
    .select("week, met_on")
    .eq("user_id", userId)
    .order("week");
  if (error) throw new Error(`No se han podido leer las semanas: ${error.message}`);
  return data;
}

type Achievement = {
  name: string;
  detail: string;
  target: number;
  /** Cuánto lleva, sin pasar de target. */
  value: number;
  /** Día en que se consiguió (AAAA-MM-DD), o null. */
  earnedOn: string | null;
};

const ACHIEVEMENTS: { name: string; detail: string; target: number; amount: (row: Row) => number }[] = [
  { name: "Primera conversación", detail: "Escribe tu primer mensaje a Lemon", target: 1, amount: (row) => row.messages },
  { name: "Primera ronda", detail: "Completa una ronda de retos", target: 1, amount: (row) => row.rounds },
  { name: "Ronda perfecta", detail: "Acierta todos los retos de una ronda", target: 1, amount: (row) => row.perfect_rounds },
  { name: "Diez días", detail: "Practica 10 días, seguidos o no", target: 10, amount: (row) => Number(practised(row)) },
  { name: "Cien mensajes", detail: "Escribe 100 mensajes a Lemon", target: 100, amount: (row) => row.messages },
  {
    name: "Cien retos",
    detail: "Contesta 100 retos, aciertes o no",
    target: 100,
    amount: (row) =>
      row.conversation_answers + row.topic_answers + row.scene_answers + row.game_answers + row.listening_answers,
  },
  { name: "Primer texto", detail: "Termina una tarea de Writing", target: 1, amount: (row) => row.writing_texts },
  { name: "Cinco horas", detail: "Practica 5 horas en total", target: 5, amount: (row) => row.seconds / 3600 },
];

/**
 * Los logros salen de cifras que nunca bajan, así que no se pueden perder ni
 * hace falta guardarlos. La fecha es la del día en que se llegó a la cifra.
 */
function achievements(rows: Row[], weeks: { met_on: string }[]): Achievement[] {
  const list: Achievement[] = ACHIEVEMENTS.map(({ amount, ...item }) => {
    let total = 0;
    let earnedOn: string | null = null;
    for (const row of rows) {
      total += amount(row);
      if (total >= item.target) {
        earnedOn = row.day;
        break;
      }
    }
    return { ...item, value: Math.min(item.target, Math.floor(total)), earnedOn };
  });
  list.splice(3, 0, {
    name: "Primera semana",
    detail: "Cumple tu objetivo semanal",
    target: 1,
    value: Math.min(1, weeks.length),
    earnedOn: weeks[0]?.met_on ?? null,
  });
  return list;
}

/**
 * Racha (D-049): semanas con el objetivo cumplido. No vuelve a cero: si se pasa
 * una semana entera sin cumplirlo, queda en pausa hasta la siguiente cumplida.
 */
export function streakOf(weeks: { week: string }[], monday: string) {
  const last = weeks.at(-1)?.week;
  const previous = toDay(new Date(toDate(monday).getTime() - 7 * DAY_MS));
  return { weeks: weeks.length, paused: last !== undefined && last < previous };
}

export async function getProgress(userId: string, period: Period) {
  const [rows, weeks] = await Promise.all([loadDays(userId), loadWeeks(userId)]);
  const today = madridDay();
  const days = periodDays(period, today);
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const chart: ChartDay[] = days.map((day) => ({
    day,
    minutes: Math.round((byDay.get(day)?.seconds ?? 0) / 60),
    isToday: day === today,
    isFuture: day > today,
  }));
  const week = periodDays("semana", today);
  const now = byDay.get(today);
  return {
    chart,
    current: sum(days.flatMap((day) => byDay.get(day) ?? [])),
    all: sum(rows),
    week: {
      days: sum(week.flatMap((day) => byDay.get(day) ?? [])).days,
      met: weeks.some((item) => item.week === week[0]),
    },
    /** Minutos de reloj de hoy, para la meta diaria (D-070). */
    minutesToday: Math.floor((now?.seconds ?? 0) / 60),
    /** Actividades de hoy, para el cofre. */
    stepsToday: now ? stepsOf(now) : 0,
    weeksMet: weeks.length,
    streak: streakOf(weeks, week[0]),
    achievements: achievements(rows, weeks),
  };
}

const WEAK_BELOW = 0.7;

/**
 * Temas para repasar: los que pide el alumno con menos del 70 % de aciertos en
 * sus dos últimas rondas terminadas. Al mejorar, desaparecen. También los retos por nivel.
 */
export async function getWeakTopics(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("exercise_sets")
    .select("topic, scene, total, correct")
    .eq("user_id", userId)
    .in("source", ["tema", "nivel"])
    .not("completed_at", "is", null)
    .order("completed_at", { ascending: false })
    .limit(60);
  if (error) throw new Error(`No se han podido leer los temas: ${error.message}`);

  const topics = new Map<string, { topic: string; scene: string | null; rounds: number; total: number; correct: number }>();
  for (const round of data) {
    const key = round.topic.toLowerCase();
    const entry = topics.get(key) ?? { topic: round.topic, scene: round.scene, rounds: 0, total: 0, correct: 0 };
    if (entry.rounds === 2) continue;
    topics.set(key, {
      ...entry,
      rounds: entry.rounds + 1,
      total: entry.total + round.total,
      correct: entry.correct + round.correct,
    });
  }
  return [...topics.values()]
    .filter((entry) => entry.correct / entry.total < WEAK_BELOW)
    .sort((a, b) => a.correct / a.total - b.correct / b.total)
    .slice(0, 3);
}

/** «15 de diciembre de 2026», a partir de AAAA-MM-DD. */
export function formatDay(day: string) {
  return toDate(day).toLocaleDateString("es-ES", { dateStyle: "long", timeZone: "UTC" });
}

/** «6 h 40 min», «12 min». */
export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (!hours) return `${minutes} min`;
  return minutes % 60 ? `${hours} h ${minutes % 60} min` : `${hours} h`;
}

export function percentage({ answers, correct }: Score) {
  return answers ? `${Math.round((correct / answers) * 100)} %` : "—";
}

export function plural(value: number, singular: string, pluralForm: string) {
  return `${value.toLocaleString("es-ES")} ${value === 1 ? singular : pluralForm}`;
}
