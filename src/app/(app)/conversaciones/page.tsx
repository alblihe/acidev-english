import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { getTutorProvider } from "@/lib/ai";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime, listConversations } from "@/lib/conversations/queries";
import { DemoNotice, PrivacyReminder } from "./_components/DemoNotice";
import { StartConversationForm } from "./_components/StartConversationForm";
import styles from "./conversaciones.module.css";

export const metadata: Metadata = { title: "Hablar con Lemon" };

export default function ConversationsPage({ searchParams }: PageProps<"/conversaciones">) {
  return (
    <Suspense fallback={<p role="status">Cargando tus conversaciones…</p>}>
      <Conversations searchParams={searchParams} />
    </Suspense>
  );
}

async function Conversations({ searchParams }: Pick<PageProps<"/conversaciones">, "searchParams">) {
  await requireUser();
  const [{ aviso }, conversations] = await Promise.all([searchParams, listConversations()]);
  const isDemo = getTutorProvider().isDemo;

  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href="/">← Inicio</Link>
      </nav>

      {aviso === "borrada" && (
        <div role="status" className="alert alert-success">
          Conversación borrada.
        </div>
      )}

      <section className={styles.panel} aria-labelledby="hablar">
        <div className={styles.panelHeader}>
          <Image src="/mascota/lemon.png" alt="" width={96} height={95} className={styles.mascot} />
          <div>
            <span className="pixel-badge" data-tone="cyan">
              Conversación
            </span>
            <h1 id="hablar" className={styles.title}>
              Hablar con Lemon
            </h1>
            <p className={styles.lead}>
              Lemon te habla en inglés, corrige con cariño y te lo explica en español cuando lo
              necesites.
            </p>
          </div>
        </div>
        {isDemo && <DemoNotice />}
        <StartConversationForm />
        <PrivacyReminder />
      </section>

      <section className={styles.panel} aria-labelledby="historial">
        <h2 id="historial">Tus conversaciones</h2>
        {conversations.length === 0 ? (
          <p>Todavía no has empezado ninguna. ¡La primera te espera!</p>
        ) : (
          <ul className={styles.history}>
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <Link href={`/conversaciones/${conversation.id}`} className={styles.historyLink}>
                  <span className={styles.historyTopic}>{conversation.topic}</span>
                  <span className={styles.historyDate}>
                    Último mensaje: {formatDateTime(conversation.last_message_at)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
