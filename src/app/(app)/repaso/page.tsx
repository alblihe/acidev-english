import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { getReviewSession } from "@/lib/review/service";
import { PracticeClock } from "../_components/PracticeClock";
import styles from "../practicar/practicar.module.css";
import { ReviewSession } from "./_components/ReviewSession";

export const metadata: Metadata = { title: "Repaso de hoy" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader eyebrow="Para no olvidar" title="Repaso de hoy" />
      <Suspense fallback={<p role="status">Preparando tu repaso…</p>}>
        <Review />
      </Suspense>
    </>
  );
}

async function Review() {
  const profile = await requireUser();
  const { questions, summary } = await getReviewSession(profile.id);
  return (
    <div className={styles.summary}>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <p>
        Lo que fallas en los retos, las palabras de las fichas de los temas que haces y las expresiones de tu cajón
        vuelven aquí: al día siguiente, a los 3 días, a la semana… Cada vez que aciertas, tardan más en volver.
      </p>
      {questions.length > 0 ? (
        <ReviewSession
          key={questions.map(({ id }) => id).join()}
          questions={questions}
          more={Math.max(summary.due - questions.length, 0)}
        />
      ) : (
        <section className={styles.card} aria-labelledby="repaso-vacio">
          <h2 id="repaso-vacio" className={styles.title}>
            {summary.total ? "¡Lo tienes al día!" : "Todavía no hay nada que repasar"}
          </h2>
          <p>
            {summary.total
              ? "Hoy no te toca repasar nada. Vuelve mañana."
              : "Haz retos del mapa o de un tema, o guarda expresiones en tu cajón, y aparecerán aquí."}
          </p>
          <div className={styles.actions}>
            <Link href="/mapa" className="button button-primary">
              <Icon name="map" size={18} />
              Ir al mapa
            </Link>
          </div>
        </section>
      )}
      {summary.learned > 0 && (
        <p className="field-hint">
          Llevas {summary.learned}{" "}
          {summary.learned === 1 ? "palabra o expresión aprendida" : "palabras y expresiones aprendidas"}.
        </p>
      )}
    </div>
  );
}
