import "server-only";

import type { ChatMessage } from "@/app/(app)/conversaciones/_components/MessageItem";
import { createClient } from "@/lib/supabase/server";
import type { Conversation, Message } from "./service";

/**
 * Lecturas con la sesión de la persona, protegidas por RLS.
 *
 * Siempre se filtra también por dueño: el administrador puede leer las de los
 * alumnos (D-019) y, sin el filtro, se mezclarían con las suyas.
 */

export async function listConversations(ownerId: string, limit = 50): Promise<Conversation[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("user_id", ownerId)
    .order("last_message_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`No se han podido leer tus conversaciones: ${error.message}`);
  return data;
}

export type HistoryEntry = Conversation & { messageCount: number };

export async function listHistory(ownerId: string, limit = 50): Promise<HistoryEntry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("*, messages(count)")
    .eq("user_id", ownerId)
    .order("last_message_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`No se ha podido leer tu historial: ${error.message}`);
  return data.map(({ messages, ...conversation }) => ({
    ...conversation,
    messageCount: messages[0]?.count ?? 0,
  }));
}

export async function getConversationWithMessages(
  id: string,
  ownerId: string,
): Promise<{ conversation: Conversation; messages: Message[] } | null> {
  const supabase = await createClient();
  const { data: conversation, error } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", id)
    .eq("user_id", ownerId)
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

/** Lo que necesita la pantalla para pintar cada mensaje. */
export function toChatMessages(messages: Message[]): ChatMessage[] {
  return messages.map((message) => ({
    id: message.id,
    role: message.role as ChatMessage["role"],
    kind: message.kind as ChatMessage["kind"],
    content: message.content,
    demo: message.provider === "demo",
  }));
}

const dateFormat = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Europe/Madrid",
});

export function formatDateTime(value: string) {
  return dateFormat.format(new Date(value));
}
