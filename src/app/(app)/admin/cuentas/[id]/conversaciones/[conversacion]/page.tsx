import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { getStudent } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import { getConversationWithMessages, toChatMessages } from "@/lib/conversations/queries";
import { MessageItem } from "../../../../../conversaciones/_components/MessageItem";
import chatStyles from "../../../../../conversaciones/conversaciones.module.css";
import styles from "../../../../admin.module.css";

export const metadata: Metadata = { title: "Conversación del alumno" };

type Props = PageProps<"/admin/cuentas/[id]/conversaciones/[conversacion]">;

export default function StudentConversationPage({ params }: Props) {
  return (
    <Suspense fallback={<p role="status">Cargando la conversación…</p>}>
      <StudentConversation params={params} />
    </Suspense>
  );
}

async function StudentConversation({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const { id, conversacion } = await params;
  if (!z.uuid().safeParse(conversacion).success) notFound();
  const student = await getStudent(id);
  if (!student) notFound();
  const data = await getConversationWithMessages(conversacion, student.id);
  if (!data) notFound();

  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href={`/admin/cuentas/${student.id}/conversaciones`}>← Conversaciones de {student.username}</Link>
      </nav>
      <section className={styles.panel} aria-labelledby="tema">
        <span className="pixel-badge" data-tone="cyan">
          Solo lectura
        </span>
        <h1 id="tema" className={chatStyles.title}>
          {data.conversation.topic}
        </h1>
        <ol className={chatStyles.messages} aria-label="Mensajes de la conversación">
          {toChatMessages(data.messages).map((message) => (
            <MessageItem key={message.id} message={message} studentLabel={student.username} />
          ))}
        </ol>
      </section>
    </>
  );
}
