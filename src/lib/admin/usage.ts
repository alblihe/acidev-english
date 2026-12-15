import "server-only";

import { AGE_BANDS, dailyReplyLimit, type AgeBand } from "@/lib/accounts";
import { getUsageSummary, monthlyBudgetUsd } from "@/lib/ai/limits";
import { createAdminClient } from "@/lib/supabase/admin";
import { listStudents } from "./queries";

/**
 * Cifras del panel de uso (D-022). Nunca leen el contenido de los mensajes.
 * Usan la clave secreta: quien llama TIENE que haber pasado por requireAdmin().
 */

export type UsageDay = {
  day: string;
  replies: number;
  minutes: number;
  /** Coste de las respuestas, sin el micrófono. */
  cost: number;
  micSeconds: number;
  micCost: number;
};

/**
 * Medias por día con respuestas de Lemon: los días sin practicar no cuentan. El
 * micrófono va aparte para no cambiar el coste por respuesta.
 */
export type UsageTotals = {
  activeDays: number;
  replies: number;
  minutes: number;
  cost: number;
  repliesPerDay: number;
  minutesPerDay: number;
  costPerReply: number;
  micSeconds: number;
  /** Respuestas y micrófono. */
  totalCost: number;
};

function summarize(days: UsageDay[]): UsageTotals {
  const sum = (key: Exclude<keyof UsageDay, "day">) => days.reduce((total, day) => total + day[key], 0);
  const [replies, minutes, cost] = [sum("replies"), sum("minutes"), sum("cost")];
  // Cada día con respuestas suma al menos un minuto.
  const activeDays = days.filter((day) => day.minutes > 0).length;
  return {
    activeDays,
    replies,
    minutes,
    cost,
    repliesPerDay: activeDays ? replies / activeDays : 0,
    minutesPerDay: activeDays ? minutes / activeDays : 0,
    costPerReply: replies ? cost / replies : 0,
    micSeconds: sum("micSeconds"),
    totalCost: cost + sum("micCost"),
  };
}

function todayInMadrid() {
  // en-CA da el formato AAAA-MM-DD, el mismo que devuelve la base de datos.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
}

export async function getUsagePanel(adminId: string, periodDays: number) {
  const admin = createAdminClient();
  const [students, summary, { data: rows, error }, mic, micMonth] = await Promise.all([
    listStudents(),
    getUsageSummary(adminId),
    admin.rpc("ai_usage_daily", { p_days: periodDays }),
    admin.rpc("transcription_usage_daily", { p_days: periodDays }),
    admin.rpc("transcription_usage_month").single(),
  ]);
  if (error) throw new Error(`No se ha podido leer el uso: ${error.message}`);
  const micError = mic.error ?? micMonth.error;
  if (micError) throw new Error(`No se ha podido leer el uso del micrófono: ${micError.message}`);
  const micRows = mic.data ?? [];

  const today = todayInMadrid();
  const people = students.map((student) => {
    const replies = new Map(rows.filter((row) => row.user_id === student.id).map((row) => [row.day, row]));
    const voice = new Map(micRows.filter((row) => row.user_id === student.id).map((row) => [row.day, row]));
    // Un día puede tener solo micrófono, si al final no se envió el mensaje.
    const days: UsageDay[] = [...new Set([...replies.keys(), ...voice.keys()])]
      .sort()
      .reverse()
      .map((day) => ({
        day,
        replies: replies.get(day)?.replies ?? 0,
        minutes: Number(replies.get(day)?.minutes ?? 0),
        cost: Number(replies.get(day)?.cost_usd ?? 0),
        micSeconds: voice.get(day)?.seconds ?? 0,
        micCost: Number(voice.get(day)?.cost_usd ?? 0),
      }));
    const todayUsage = days.find((day) => day.day === today);
    return {
      id: student.id,
      username: student.username,
      ageBand: student.age_band as AgeBand,
      customLimit: student.daily_reply_limit,
      limit: dailyReplyLimit(student),
      repliesToday: todayUsage?.replies ?? 0,
      micSecondsToday: todayUsage?.micSeconds ?? 0,
      days,
      totals: summarize(days),
    };
  });

  const byAge = AGE_BANDS.map((band) => {
    const members = people.filter((person) => person.ageBand === band.value);
    return {
      ageBand: band.value,
      people: members.length,
      totals: summarize(members.flatMap((person) => person.days)),
    };
  }).filter((group) => group.people > 0);

  return {
    people,
    byAge,
    costThisMonth: summary.costThisMonth,
    budget: monthlyBudgetUsd(),
    micThisMonth: { seconds: micMonth.data?.seconds ?? 0, cost: Number(micMonth.data?.cost_usd ?? 0) },
  };
}

const dayFormat = new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export function formatDay(day: string) {
  return dayFormat.format(new Date(`${day}T00:00:00Z`));
}

export function formatNumber(value: number) {
  return value.toLocaleString("es-ES", { maximumFractionDigits: 1 });
}

/** «1 respuesta», «2,5 respuestas». */
export function formatCount(value: number, singular: string) {
  const text = formatNumber(value);
  return `${text} ${singular}${text === "1" ? "" : "s"}`;
}

/** Las grabaciones son cortas, así que hacen falta los segundos: «45 s», «3 min 20 s». */
export function formatRecording(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (!minutes) return `${rest} s`;
  return rest ? `${minutes} min ${rest} s` : `${minutes} min`;
}

export function formatUsd(value: number, digits = 2) {
  return `${value.toLocaleString("es-ES", { minimumFractionDigits: digits, maximumFractionDigits: digits })} $`;
}
