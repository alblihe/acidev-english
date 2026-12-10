import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { getTutorProvider } from "@/lib/ai";
import { requireUser } from "@/lib/auth/session";
import { getConversationWithMessages } from "@/lib/conversations/queries";
import { Chat, type ChatMessage } from "../_components/Chat";
import { DeleteConversationForm } from "../_components/DeleteConversationForm";
import { DemoNotice, PrivacyReminder } from "../_components/DemoNotice";
import styles from "../conversaciones.module.css";

export const metadata: Metadata = { title: "Conversación con Lemon" };

export default function ConversationPage({ params }: PageProps<"/conversaciones/[id]">) {
  return (
    <Suspense fallback={<p role="status">Cargando la conversación…</p>}>
      <Conversation params={params} />
    </Suspense>
  );
}

async function Conversation({ params }: Pick<PageProps<"/conversaciones/[id]">, "params">) {
  await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const data = await getConversationWithMessages(id);
  if (!data) notFound();
  const { conversation, messages } = data;
  const isDemo = getTutorProvider().isDemo;

  const chatMessages: ChatMessage[] = messages.map((message) => ({
    id: message.id,
    role: message.role as ChatMessage["role"],
    kind: message.kind as ChatMessage["kind"],
    content: message.content,
    demo: message.provider === "demo",
  }));

  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href="/conversaciones">← Tus conversaciones</Link>
      </nav>

      <section className={styles.panel} aria-labelledby="tema">
        <span className="pixel-badge" data-tone="cyan">
          Conversación
        </span>
        <h1 id="tema" className={styles.title}>
          {conversation.topic}
        </h1>
        {isDemo && <DemoNotice />}
        <Chat
          conversationId={conversation.id}
          initialMessages={chatMessages}
          initialNextReviewAt={conversation.next_review_at}
        />
        <PrivacyReminder />
      </section>

      <section className={styles.panel} aria-labelledby="borrar">
        <h2 id="borrar">Borrar la conversación</h2>
        <DeleteConversationForm id={conversation.id} />
      </section>
    </>
  );
}
