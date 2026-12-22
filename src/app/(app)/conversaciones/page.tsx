import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/PageHeader";
import { getTutorProvider, isRealProviderConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth/session";
import { journeyLevel } from "@/lib/journey/service";
import { missionsFor, type Mission } from "@/lib/missions/content";
import { SCENE_LEVELS, type SceneLevel } from "@/lib/scenes/content";
import { MissionList, type MissionCard } from "./_components/MissionList";
import { AnyQuestionNotice, DemoNotice, PrivacyReminder } from "./_components/DemoNotice";
import { StartConversationForm } from "./_components/StartConversationForm";
import styles from "./conversaciones.module.css";

export const metadata: Metadata = { title: "Hablar con Lemon" };

export default function ConversationsPage() {
  return (
    <Suspense fallback={<p role="status">Cargando…</p>}>
      <StartConversation />
    </Suspense>
  );
}

const card = (mission: Mission): MissionCard => ({
  slug: mission.slug,
  title: mission.title,
  summary: mission.summary,
  goals: mission.goals.map((goal) => goal.es),
});

async function StartConversation() {
  const profile = await requireUser();
  const isDemo = (await getTutorProvider(profile)).isDemo;
  const level = journeyLevel(profile);
  const others = (Object.keys(SCENE_LEVELS) as SceneLevel[])
    .filter((item) => item !== level)
    .map((item) => ({ label: SCENE_LEVELS[item], missions: missionsFor(item).map(card) }));

  return (
    <>
      <PageHeader
        eyebrow="Conversación"
        title="Hablar con Lemon"
        action={
          <Link href="/historial" className="button button-secondary">
            Ver mi historial
          </Link>
        }
      />
      <section className={styles.panel} aria-label="Empezar una conversación">
        <div className={styles.panelHeader}>
          <Image src="/mascota/lemon.png" alt="" width={96} height={95} className={styles.mascot} />
          <p className={styles.lead}>
            Lemon te habla en inglés, corrige con cariño y te lo explica en español cuando lo
            necesites.
          </p>
        </div>
        {isDemo && <DemoNotice waitingForConsent={isRealProviderConfigured()} />}
        <StartConversationForm />
        {profile.role === "alumno" && (
          <p className="field-hint">
            <strong>Tu tutor podrá leer las conversaciones que empieces, para ayudarte a aprender.</strong>
          </p>
        )}
        {!isDemo && <AnyQuestionNotice />}
        <PrivacyReminder />
      </section>
      <section id="misiones" className={styles.panel} aria-labelledby="misiones-titulo">
        <span className="pixel-badge" data-tone="cyan">
          Misiones
        </span>
        <h2 id="misiones-titulo" className={styles.missionsTitle}>
          Practica una situación real
        </h2>
        <p className={styles.lead}>
          Lemon hace un papel y tú tienes tres objetivos. Al terminar, te dice cuáles has cumplido
          {isDemo ? "." : " y qué puedes mejorar."}
        </p>
        <MissionList missions={missionsFor(level).map(card)} others={others} />
      </section>
    </>
  );
}
