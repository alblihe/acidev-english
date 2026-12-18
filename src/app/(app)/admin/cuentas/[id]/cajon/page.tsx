import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getStudent } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import { DECODE_SOURCES } from "@/lib/decode/content";
import { listDrawer } from "@/lib/decode/service";
import { ExpressionCard } from "../../../../descifra/_components/ExpressionCard";
import scenes from "../../../../expresiones/expresiones.module.css";
import styles from "../../../admin.module.css";

export const metadata: Metadata = { title: "Cajón del alumno" };

type Props = PageProps<"/admin/cuentas/[id]/cajon">;

export default function StudentDrawerPage({ params }: Props) {
  return (
    <Suspense fallback={<p role="status">Cargando el cajón…</p>}>
      <StudentDrawer params={params} />
    </Suspense>
  );
}

async function StudentDrawer({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const student = await getStudent((await params).id);
  if (!student) notFound();
  const items = await listDrawer(student.id);

  return (
    <>
      <nav aria-label="Ruta" className={styles.breadcrumb}>
        <Link href={`/admin/cuentas/${student.id}`}>← Cuenta de {student.username}</Link>
      </nav>
      <h1 className={styles.title}>Cajón de {student.username}</h1>
      <p className={styles.note}>
        Las expresiones que ha guardado desde Descifra un texto, con la explicación de Lemon. No se guarda el texto del
        que salieron. El alumno puede borrarlas.
      </p>
      {items.length === 0 ? (
        <p>Todavía no hay ninguna.</p>
      ) : (
        <ul className={scenes.expressions}>
          {items.map((item) => (
            <ExpressionCard key={item.id} expression={item} extra={` · ${DECODE_SOURCES[item.source]}`} />
          ))}
        </ul>
      )}
    </>
  );
}
