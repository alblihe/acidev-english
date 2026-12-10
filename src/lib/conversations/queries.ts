import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Conversation, Message } from "./service";

/**
 * Lecturas con la sesión de la persona: RLS garantiza que solo ve
 * sus propias conversaciones.
 */

export async function listConversations(limit = 50): Promise<Conversation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .order("last_message_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`No se han podido leer tus conversaciones: ${error.message}`);
  return data;
}

export async function getConversationWithMessages(
  id: string,
): Promise<{ conversation: Conversation; messages: Message[] } | null> {
  const supabase = await createClient();
  const { data: conversation, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`No se ha podido leer la conversación: ${error.message}`);
  if (!conversation) return null;

  const { data: messages, error: messagesError } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", id)
    .order("id", { ascending: true });
  if (messagesError) throw new Error(`No se han podido leer los mensajes: ${messagesError.message}`);

  return { conversation, messages };
}

const dateFormat = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

export function formatDateTime(value: string) {
  return dateFormat.format(new Date(value));
}
