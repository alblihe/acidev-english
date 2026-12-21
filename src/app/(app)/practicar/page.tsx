import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/PageHeader";
import { isRealProviderConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/conversations/queries";
import { TOPIC_MAX_LENGTH, topicIdeas } from "@/lib/exercises/content";
import { exerciseMode, getWrittenResults, listTopicRounds } from "@/lib/exercises/service";
import { findFicha } from "@/lib/levels/fichas";
import { packGroupsFor } from "@/lib/levels/packs";
import { PrivacyReminder } from "../conversaciones/_components/DemoNotice";
import { GoToPack } from "./_components/GoToPack";
import { PackForm } from "./_components/PackForm";
import { TopicForm } from "./_components/TopicForm";
import styles from "./practicar.module.css";

export const metadata: Metadata = { title: "Practicar un tema" };

export default function PracticePage({ searchParams }: PageProps<"/practicar">) {
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <Practice searchParams={searchParams} />
    </Suspense>
  );
}

async function Practice({ searchParams }: Pick<PageProps<"/practicar">, "searchParams">) {
  const profile = await requireUser();
  // Desde «Temas para repasar» el tema llega ya escrito.
  const { tema } = await searchParams;
  const topic = typeof tema === "string" ? tema.slice(0, TOPIC_MAX_LENGTH) : "";
  const [mode, rounds, results] = await Promise.all([
    exerciseMode(profile),
    listTopicRounds(profile.id),
    getWrittenResults(profile.id),
  ]);

  const groups = packGroupsFor(profile.age_band, profile.english_level);

  return (
    <>
      <PageHeader eyebrow="Para clase o un examen" title="Practicar un tema" />
      <div className={styles.summary}>
        {mode === "ia" ? (
          <section className={styles.card} aria-label="Elegir el tema">
            <TopicForm
              key={topic}
              ideas={topicIdeas(profile.age_band, profile.english_level)}
              initialTopic={topic}
            />
            <PrivacyReminder />
            {profile.role === "alumno" && (
              <p className="field-hint">Tu tutor puede ver los temas que practicas y tus resultados.</p>
            )}
          </section>
        ) : (
          <div role="note" className="alert alert-info">
            <p>
              <strong>Todavía no puedes pedir un tema.</strong>{" "}
              {isRealProviderConfigured()
                ? "Para que Lemon prepare retos sobre un tema, tu madre, padre o tutor tiene que dar el permiso 3 con el texto nuevo."
                : "La app está en modo demostración: no hay ninguna IA conectada que prepare los retos."}{" "}
              Los retos por nivel, aquí debajo, sí puedes hacerlos.
            </p>
          </div>
        )}

        <section id="niveles" aria-labelledby="niveles-titulo">
          <GoToPack />
          <h2 id="niveles-titulo" className={styles.subtitle}>
            Retos por nivel
          </h2>
          <p>
            Rondas de 8 retos con explicaciones, que no gastan tus respuestas de Lemon.
            {groups.some((group) => group.id === "b1") && " Los de B1 y B2 son práctica para el examen, no un simulacro."} Si
            los repites el mismo día, solo suman puntos la primera vez.
          </p>
          <nav aria-label="Niveles" className={styles.packNav}>
            {groups.map((group) => (
              <a key={group.id} href={`#nivel-${group.id}`} className="button button-secondary button-small">
                {group.short}
              </a>
            ))}
          </nav>
          {groups.map((group) => (
            <section key={group.id} aria-labelledby={`nivel-${group.id}`}>
              <h3 id={`nivel-${group.id}`} className={styles.packTitle}>
                {group.title}
              </h3>
              <p className={styles.packDetail}>{group.detail}</p>
              <ul className={styles.packs}>
                {group.packs.map((pack) => {
                  const result = results.get(pack.slug);
                  return (
                    <li key={pack.slug} id={pack.slug}>
                      <div>
                        <strong>{pack.title}</strong>
                        <span>{pack.detail}</span>
                        {result?.best != null && (
                          <small>
                            Tu mejor resultado: {result.best} de {result.total}
                          </small>
                        )}
                      </div>
                      <div className={styles.packActions}>
                        {findFicha(pack.slug) && (
                          <Link
                            href={`/practicar/ficha/${pack.slug}`}
                            className="button button-secondary button-small"
                            aria-label={`Ver la ficha: ${group.short}, ${pack.title}`}
                          >
                            Ficha
                          </Link>
                        )}
                        <PackForm
                          slug={pack.slug}
                          label={result?.open ? "Seguir" : result ? "Repetir" : "Empezar"}
                          name={`${group.short}, ${pack.title}`}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </section>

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
