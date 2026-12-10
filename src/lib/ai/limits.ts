import "server-only";

import { dailyReplyLimit } from "@/lib/accounts";
import type { Profile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import type { TutorProvider } from "./types";

/**
 * Límites de uso (D-021).
 * - Respuestas por persona y día: el de su cuenta o, si no tiene, el de su edad.
 * - AI_MONTHLY_BUDGET_USD: gasto máximo de toda la app al mes con un proveedor
 *   real. El modo demostración no cuesta nada y no lo consume.
 */

export function monthlyBudgetUsd() {
  // Sin presupuesto definido, 0: un proveedor real no responde hasta que se fije.
  const parsed = Number(process.env.AI_MONTHLY_BUDGET_USD);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export async function getUsageSummary(userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin.rpc("ai_usage_summary", { p_user_id: userId }).single();
  if (error || !data) throw new Error(`No se ha podido leer el uso: ${error?.message}`);
  return { repliesToday: data.replies_today, costThisMonth: Number(data.cost_this_month) };
}

export type LimitCheck = { ok: true } | { ok: false; reason: string };

export async function checkLimits(profile: Profile, provider: TutorProvider): Promise<LimitCheck> {
  const { repliesToday, costThisMonth } = await getUsageSummary(profile.id);

  if (repliesToday >= dailyReplyLimit(profile)) {
    return {
      ok: false,
      reason: `Hoy ya has practicado mucho: Lemon te ha respondido ${repliesToday} veces. ¡Mañana seguimos!`,
    };
  }

  if (!provider.isDemo && costThisMonth >= monthlyBudgetUsd()) {
    return {
      ok: false,
      reason: "Lemon ha llegado al límite de uso de este mes. Avisa a quien administra la app.",
    };
  }

  return { ok: true };
}
