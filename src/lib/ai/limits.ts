import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { TutorProvider } from "./types";

/**
 * Límites de uso (D-021).
 * - AI_DAILY_REPLY_LIMIT: respuestas de Lemon por persona y día (hora de Madrid).
 * - AI_MONTHLY_BUDGET_USD: gasto máximo de toda la app al mes con un proveedor
 *   real. El modo demostración no cuesta nada y no lo consume.
 */

const DEFAULT_DAILY_REPLY_LIMIT = 40;

function positiveNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function dailyReplyLimit() {
  return Math.floor(positiveNumber(process.env.AI_DAILY_REPLY_LIMIT, DEFAULT_DAILY_REPLY_LIMIT));
}

export function monthlyBudgetUsd() {
  // Sin presupuesto definido, 0: un proveedor real no responde hasta que se fije.
  return positiveNumber(process.env.AI_MONTHLY_BUDGET_USD, 0);
}

export type LimitCheck = { ok: true; remainingToday: number } | { ok: false; reason: string };

export async function checkLimits(userId: string, provider: TutorProvider): Promise<LimitCheck> {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("ai_usage_summary", { p_user_id: userId }).single();
  if (error || !data) throw new Error(`No se ha podido leer el uso: ${error?.message}`);

  const limit = dailyReplyLimit();
  if (data.replies_today >= limit) {
    return {
      ok: false,
      reason: `Hoy ya has practicado mucho: Lemon ha respondido ${limit} veces. ¡Mañana seguimos!`,
    };
  }

  if (!provider.isDemo && Number(data.cost_this_month) >= monthlyBudgetUsd()) {
    return {
      ok: false,
      reason:
        "Lemon ha llegado al límite de uso de este mes. Avisa a quien administra la app.",
    };
  }

  return { ok: true, remainingToday: limit - data.replies_today };
}
