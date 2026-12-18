"use server";

import { requireUser } from "@/lib/auth/session";
import { isDecodeSource } from "@/lib/decode/content";
import { decodeText, deleteExpression, saveExpression, type DecodeResult, type SaveResult } from "@/lib/decode/service";

/** Envía el fragmento a Lemon. No se guarda. */
export async function decodeAction(text: string, source: string, spoken: boolean): Promise<DecodeResult> {
  const profile = await requireUser();
  if (typeof text !== "string" || !isDecodeSource(source))
    return { ok: false, error: "Elige de dónde viene el texto." };
  return decodeText(profile, text, source, spoken === true);
}

/** Guarda una expresión en el cajón. */
export async function saveExpressionAction(expression: unknown, source: string): Promise<SaveResult> {
  const profile = await requireUser();
  if (!isDecodeSource(source)) return { ok: false, error: "No se ha podido guardar esta expresión." };
  return saveExpression(profile, expression, source);
}

export async function deleteExpressionAction(id: string): Promise<boolean> {
  const profile = await requireUser();
  return deleteExpression(profile.id, String(id));
}
