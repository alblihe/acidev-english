import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/PageHeader";
import { isRealProviderConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/conversations/queries";
import { topicIdeas } from "@/lib/exercises/content";
import { exerciseMode, listTopicRounds } from "@/lib/exercises/service";
import { PrivacyReminder } from "../conversaciones/_components/DemoNotice";
import { TopicForm } from "./_components/TopicForm";
import styles from "./practicar.module.css";

export const metadata: Metadata = { title: "Practicar un tema" };

export default function PracticePage() {
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <Practice />
    </Suspense>
  );
}

async function Practice() {
  const profile = await requireUser();
  const [mode, rounds] = await Promise.all([exerciseMode(profile), listTopicRounds(profile.id)]);

  return (
    <>
      <PageHeader eyebrow="Para clase o un examen" title="Practicar un tema" />
      <div className={styles.summary}>
        {mode === "ia" ? (
          <section className={styles.card} aria-label="Elegir el tema">
            <TopicForm ideas={topicIdeas(profile.age_band, profile.english_level)} />
            <PrivacyReminder />
            {profile.role === "alumno" && (
              <p className="field-hint">Tu tutor puede ver los temas que practicas y tus resultados.</p>
            )}
          </section>
        ) : (
          <div role="note" className="alert alert-info">
            <p>
              <strong>Todavía no está disponible.</strong>{" "}
              {isRealProviderConfigured()
                ? "Para que Lemon prepare retos sobre un tema, tu madre, padre o tutor tiene que dar el permiso 3 con el texto nuevo."
                : "La app está en modo demostración: no hay ninguna IA conectada que prepare los retos."}
            </p>
          </div>
        )}

        {rounds.length > 0 && (
          <section aria-labelledby="rondas">
            <h2 id="rondas" className={styles.subtitle}>
              Tus últimas rondas
            </h2>
            <ul className={styles.rounds}>
              {rounds.map((round) => (
                <li key={round.id}>
                  <Link href={`/practicar/${round.id}`}>{round.topic}</Link>
                  <span>
                    {round.answered < round.total
                      ? `Sin terminar: ${round.answered} de ${round.total} contestados`
                      : `${round.correct} de ${round.total} aciertos`}
                    {" · "}
                    {formatDateTime(round.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
