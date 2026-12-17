import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getStudent } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/conversations/queries";
import { listWritings } from "@/lib/writing/service";
import { WritingReview } from "../../../../writing/_components/WritingReview";
import writingStyles from "../../../../writing/writing.module.css";
import styles from "../../../admin.module.css";
import { markWorrySeenAction } from "../../../writing-actions";

export const metadata: Metadata = { title: "Textos del alumno" };

type Props = PageProps<"/admin/cuentas/[id]/textos">;

export default function StudentWritingsPage({ params }: Props) {
  return (
    <Suspense fallback={<p role="status">Cargando los textos…</p>}>
      <StudentWritings params={params} />
    </Suspense>
  );
}

async function StudentWritings({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const student = await getStudent((await params).id);
  if (!student) notFound();
  const writings = await listWritings(student.id);

  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href={`/admin/cuentas/${student.id}`}>← Cuenta de {student.username}</Link>
      </nav>
      <h1 className={styles.title}>Textos de {student.username}</h1>
      <p className={styles.note}>
        Solo aparecen los que ha corregido Lemon. La pantalla de Writing avisa de que su tutor puede leerlos, y el alumno puede
        borrarlos. Si un texto cuenta algo que preocupa, sale un aviso; Lemon puede no darse cuenta, así que conviene leerlos.
      </p>
      {writings.length === 0 ? (
        <p>Todavía no hay ninguno.</p>
      ) : (
        writings.map((writing) => (
          <details key={writing.id} className={writingStyles.entry} open={writing.alert}>
            <summary>
              <strong>{writing.title}</strong> · {writing.words} palabras · {formatDateTime(writing.created_at)}
            </summary>
            {writing.alert && (
              <div className={`alert alert-error ${writingStyles.worry}`}>
                <p>
                  <strong>Lemon cree que este texto cuenta algo que preocupa.</strong> Habla con esta persona con calma y sin
                  enfadarte. Si hay peligro, llama al 112.
                </p>
                <form action={markWorrySeenAction.bind(null, writing.id)}>
                  <button type="submit" className="button button-secondary button-small">
                    Ya lo he leído: quitar el aviso
                  </button>
                </form>
              </div>
            )}
            <WritingReview writing={writing} />
          </details>
        ))
      )}
    </>
  );
}
