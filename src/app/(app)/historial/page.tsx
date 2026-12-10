import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime, listHistory } from "@/lib/conversations/queries";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Historial" };

export default function HistoryPage({ searchParams }: PageProps<"/historial">) {
  return (
    <Suspense fallback={<p role="status">Cargando tu historial…</p>}>
      <History searchParams={searchParams} />
    </Suspense>
  );
}

const countMessages = (count: number) => (count === 1 ? "1 mensaje" : `${count} mensajes`);

async function History({ searchParams }: Pick<PageProps<"/historial">, "searchParams">) {
  const profile = await requireUser();
  const [{ aviso }, conversations] = await Promise.all([searchParams, listHistory(profile.id)]);
  const [last] = conversations;

  return (
    <>
      {aviso === "borrada" && (
        <div role="status" className="alert alert-success">
          Conversación borrada.
        </div>
      )}
      <PageHeader eyebrow="Tu aventura" title="Historial de conversaciones" />

      {!last ? (
        <section className={styles.empty} aria-label="Sin conversaciones">
          <p>Todavía no has empezado ninguna. ¡La primera te espera!</p>
          <Link href="/conversaciones" className="button button-primary">
            Hablar con Lemon
          </Link>
        </section>
      ) : (
        <>
          <section className={styles.resume} aria-labelledby="ultima">
            <div>
              <span className="pixel-badge">Última actividad</span>
              <h2 id="ultima">{last.topic}</h2>
              <p>
                {formatDateTime(last.last_message_at)} · {countMessages(last.messageCount)}
              </p>
            </div>
            <Link href={`/conversaciones/${last.id}`} className="button button-primary">
              <Icon name="play" size={18} />
              Reanudar conversación
            </Link>
          </section>

          <section className={styles.list} aria-labelledby="recientes">
            <h2 id="recientes">Conversaciones recientes</h2>
            <ul>
              {conversations.map((conversation) => (
                <li key={conversation.id}>
                  <Link href={`/conversaciones/${conversation.id}`} className={styles.row}>
                    <span className={styles.icon}>
                      <Icon name="chat" />
                    </span>
                    <span className={styles.rowText}>
                      <strong>{conversation.topic}</strong>
                      <span>
                        {formatDateTime(conversation.last_message_at)} · {countMessages(conversation.messageCount)}
                      </span>
                    </span>
                    <Icon name="arrow" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </>
  );
}
