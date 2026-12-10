import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getStudent } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import { formatDateTime, listConversations } from "@/lib/conversations/queries";
import chatStyles from "../../../../conversaciones/conversaciones.module.css";
import styles from "../../../admin.module.css";

export const metadata: Metadata = { title: "Conversaciones del alumno" };

type Props = PageProps<"/admin/cuentas/[id]/conversaciones">;

export default function StudentConversationsPage({ params }: Props) {
  return (
    <Suspense fallback={<p role="status">Cargando las conversaciones…</p>}>
      <StudentConversations params={params} />
    </Suspense>
  );
}

async function StudentConversations({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const { id } = await params;
  const student = await getStudent(id);
  if (!student) notFound();
  const conversations = await listConversations(student.id);

  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href={`/admin/cuentas/${student.id}`}>← Cuenta de {student.username}</Link>
      </nav>
      <section className={styles.panel} aria-labelledby="titulo">
        <h1 id="titulo" className={chatStyles.title}>
          Conversaciones de {student.username}
        </h1>
        <p className={styles.note}>
          Solo aparecen las que muestran al alumno el aviso de que su tutor puede leerlas.
        </p>
        {conversations.length === 0 ? (
          <p>Todavía no hay ninguna.</p>
        ) : (
          <ul className={chatStyles.history}>
            {conversations.map((conversation) => (
              <li key={conversation.id}>
                <Link
                  href={`/admin/cuentas/${student.id}/conversaciones/${conversation.id}`}
                  className={chatStyles.historyLink}
                >
                  <span className={chatStyles.historyTopic}>{conversation.topic}</span>
                  <span className={chatStyles.historyDate}>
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
