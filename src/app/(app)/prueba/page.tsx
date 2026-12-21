import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { AVATARS } from "@/lib/avatars";
import { examView } from "@/lib/exam/content";
import { getExamPage } from "@/lib/exam/service";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { formatDay } from "@/lib/progress";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { PracticeClock } from "../_components/PracticeClock";
import { LevelExam } from "./_components/LevelExam";
import { PassedSteps, ReviewStops } from "./_components/Outcome";
import styles from "./prueba.module.css";

export const metadata: Metadata = { title: "Prueba de nivel" };

export default function ExamPage() {
  return (
    <Suspense fallback={<p role="status">Cargando la prueba…</p>}>
      <ExamContent />
    </Suspense>
  );
}

async function ExamContent() {
  const profile = await requireUser();
  const { level, journey, passed, last, next, exam } = await getExamPage(profile);
  const name = (id: number) => AVATARS[id - 1].name;
  const cast = exam?.audio.cast ?? [1, 1];

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow="Prueba de nivel"
        title={SCENE_LEVELS[level]}
        action={
          <Link href="/mapa" className="button button-secondary button-small">
            <Icon name="map" size={18} />
            Mapa
          </Link>
        }
      />
      <LevelExam
        exam={exam && examView(exam)}
        names={[name(cast[0]), name(cast[1])]}
        naturalVoice={await canUseNaturalVoice(profile)}
        student={profile.role === "alumno"}
      >
        {passed ? (
          <section className={styles.card} aria-labelledby="estado">
            <Image src={`/premios/copa-${level}.svg`} alt="" width={96} height={96} unoptimized />
            <h2 id="estado">Prueba superada</h2>
            <p>
              La superaste el {formatDay(passed.day)}, con {passed.correct} de {passed.total}.
            </p>
            <PassedSteps next={next} />
          </section>
        ) : !journey.conquered ? (
          <section className={styles.card} aria-labelledby="estado">
            <h2 id="estado">Primero, conquista el castillo</h2>
            <p>
              La prueba se abre al conquistar el castillo, la última zona del mapa de tu nivel. Llevas {journey.passed}{" "}
              de {journey.total} paradas.
            </p>
            <Link href="/mapa" className="button button-primary">
              <Icon name="map" size={18} />
              Ver el mapa
            </Link>
          </section>
        ) : (
          last && (
            <section className={styles.card} aria-labelledby="estado">
              <h2 id="estado">{last.today ? "Mañana puedes volver a intentarlo" : "Vamos otra vez"}</h2>
              <p>
                {last.today ? "Hoy" : `La última vez, el ${formatDay(last.day)},`} acertaste {last.correct} de{" "}
                {last.total}. {last.today ? "La próxima tendrá otras preguntas." : "Esta vez las preguntas son otras."}
              </p>
              <ReviewStops stops={last.review} />
            </section>
          )
        )}
      </LevelExam>
    </>
  );
}
