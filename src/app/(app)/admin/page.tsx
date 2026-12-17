import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { ageBandLabel, needsGuardianConsent } from "@/lib/accounts";
import { listStudents } from "@/lib/admin/queries";
import { requireAdmin } from "@/lib/auth/session";
import { AI_WRITING_VERSIONS, CURRENT_ACCOUNT_VERSIONS } from "@/lib/consent";
import { WorryAlert } from "./_components/WorryAlert";
import styles from "./admin.module.css";

export const metadata: Metadata = { title: "Administración" };

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p role="status">Cargando el panel…</p>}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}

// Todo el panel va detrás de requireAdmin: un alumno no llega a ver ni el título.
async function AdminContent({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  await requireAdmin();
  const { aviso } = await searchParams;
  return (
    <>
      {aviso === "borrada" && (
        <div role="status" className="alert alert-success">
          Cuenta borrada, con sus conversaciones y sus permisos.
        </div>
      )}
      <div className={styles.header}>
        <div>
          <span className="pixel-badge" data-tone="orange">
            Área restringida
          </span>
          <h1 className={styles.title}>Panel de administración</h1>
        </div>
        <div className={styles.headerLinks}>
          <Link href="/admin/uso" className="button button-secondary button-small">
            <Icon name="chart" size={18} />
            Uso y límites
          </Link>
          <Link href="/admin/cuentas/nueva" className="button button-primary button-small">
            <Icon name="plus" size={18} />
            Crear cuenta
          </Link>
        </div>
      </div>
      <WorryAlert />
      <AccountList />
    </>
  );
}

type Student = Awaited<ReturnType<typeof listStudents>>[number];

/** Lo que el tutor tiene que revisar en cada cuenta, para no tener que abrirlas todas. */
function pendingTasks(student: Student) {
  const tasks: string[] = [];
  if (needsGuardianConsent(student.age_band) && !CURRENT_ACCOUNT_VERSIONS.includes(student.consentVersion ?? "")) {
    tasks.push(student.consentVersion ? "Falta aceptar el texto nuevo" : "Falta el consentimiento");
  }
  if (student.aiConsentVersion && !AI_WRITING_VERSIONS.includes(student.aiConsentVersion)) {
    tasks.push("Permiso 3 con texto anterior");
  }
  if (!student.onboarded_at) tasks.push("Perfil inicial sin hacer");
  if (student.must_change_password) tasks.push("Contraseña temporal sin cambiar");
  return tasks;
}

async function AccountList() {
  const students = await listStudents();

  if (students.length === 0) {
    return (
      <section className={styles.empty} aria-labelledby="sin-cuentas">
        <h2 id="sin-cuentas">Todavía no hay cuentas de alumno</h2>
        <p>Crea la primera con «Crear cuenta». Necesitarás un nombre de usuario, el tramo de edad y una contraseña temporal.</p>
      </section>
    );
  }

  return (
    <section aria-labelledby="cuentas">
      <h2 id="cuentas" className={styles.sectionTitle}>
        Cuentas de alumno <span className={styles.count}>{students.length}</span>
      </h2>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Usuario</th>
            <th scope="col">Tramo de edad</th>
            <th scope="col">Estado</th>
            <th scope="col">Pendiente</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <th scope="row" data-label="Usuario">
                <span className={styles.person}>
                  <Avatar id={student.avatar} size={36} />
                  <Link href={`/admin/cuentas/${student.id}`}>{student.username}</Link>
                </span>
              </th>
              <td data-label="Tramo de edad">{ageBandLabel(student.age_band)}</td>
              <td data-label="Estado">
                <span className={`${styles.status} ${student.active ? styles.active : styles.inactive}`}>
                  {student.active ? "Activa" : "Desactivada"}
                </span>
              </td>
              <td data-label="Pendiente">
                <PendingList tasks={pendingTasks(student)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function PendingList({ tasks }: { tasks: string[] }) {
  if (tasks.length === 0) return <span className={styles.note}>Nada</span>;
  return (
    <ul className={styles.pending}>
      {tasks.map((task) => (
        <li key={task}>{task}</li>
      ))}
    </ul>
  );
}
