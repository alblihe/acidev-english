import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/PageHeader";
import { getTutorProvider, isRealProviderConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth/session";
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

async function StartConversation() {
  const profile = await requireUser();
  const isDemo = (await getTutorProvider(profile)).isDemo;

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
    </>
  );
}
