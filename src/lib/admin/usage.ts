import "server-only";

import { AGE_BANDS, dailyReplyLimit, type AgeBand } from "@/lib/accounts";
import { getUsageSummary, monthlyBudgetUsd } from "@/lib/ai/limits";
import { createAdminClient } from "@/lib/supabase/admin";
import { listStudents } from "./queries";

/**
 * Cifras del panel de uso (D-022). Nunca leen el contenido de los mensajes.
 * Usan la clave secreta: quien llama TIENE que haber pasado por requireAdmin().
 */

export type UsageDay = { day: string; replies: number; minutes: number; cost: number };

/** Medias por día con actividad: los días sin practicar no cuentan. */
export type UsageTotals = {
  activeDays: number;
  replies: number;
  minutes: number;
  cost: number;
  repliesPerDay: number;
  minutesPerDay: number;
  costPerReply: number;
};

function summarize(days: UsageDay[]): UsageTotals {
  const sum = (key: "replies" | "minutes" | "cost") => days.reduce((total, day) => total + day[key], 0);
  const [replies, minutes, cost] = [sum("replies"), sum("minutes"), sum("cost")];
  const activeDays = days.length;
  return {
    activeDays,
    replies,
    minutes,
    cost,
    repliesPerDay: activeDays ? replies / activeDays : 0,
    minutesPerDay: activeDays ? minutes / activeDays : 0,
    costPerReply: replies ? cost / replies : 0,
  };
}

function todayInMadrid() {
  // en-CA da el formato AAAA-MM-DD, el mismo que devuelve la base de datos.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
}

export async function getUsagePanel(adminId: string, periodDays: number) {
  const admin = createAdminClient();
  const [students, summary, { data: rows, error }] = await Promise.all([
    listStudents(),
    getUsageSummary(adminId),
    admin.rpc("ai_usage_daily", { p_days: periodDays }),
  ]);
  if (error) throw new Error(`No se ha podido leer el uso: ${error.message}`);

  const today = todayInMadrid();
  const people = students.map((student) => {
    const days: UsageDay[] = rows
      .filter((row) => row.user_id === student.id)
      .map((row) => ({
        day: row.day,
        replies: row.replies,
        minutes: Number(row.minutes),
        cost: Number(row.cost_usd),
      }));
    return {
      id: student.id,
      username: student.username,
      ageBand: student.age_band as AgeBand,
      customLimit: student.daily_reply_limit,
      limit: dailyReplyLimit(student),
      repliesToday: days.find((day) => day.day === today)?.replies ?? 0,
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

  return { people, byAge, costThisMonth: summary.costThisMonth, budget: monthlyBudgetUsd() };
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

export function formatUsd(value: number, digits = 2) {
  return `${value.toLocaleString("es-ES", { minimumFractionDigits: digits, maximumFractionDigits: digits })} $`;
}
