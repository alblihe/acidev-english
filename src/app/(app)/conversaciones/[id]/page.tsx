import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { getTutorProvider, isRealProviderConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth/session";
import { getConversationWithMessages, toChatMessages } from "@/lib/conversations/queries";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { canUseMicrophone } from "@/lib/ai/transcription";
import { exerciseMode } from "@/lib/exercises/service";
import { getMission } from "@/lib/missions/content";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { PracticeClock } from "../../_components/PracticeClock";
import { Chat } from "../_components/Chat";
import { DeleteConversationForm } from "../_components/DeleteConversationForm";
import { PracticeButton } from "../_components/PracticeButton";
import { AnyQuestionNotice, DemoNotice, PrivacyReminder, ReaderNotice } from "../_components/DemoNotice";
import styles from "../conversaciones.module.css";

export const metadata: Metadata = { title: "Conversación con Lemon" };

export default function ConversationPage({ params }: PageProps<"/conversaciones/[id]">) {
  return (
    <Suspense fallback={<p role="status">Cargando la conversación…</p>}>
      <Conversation params={params} />
    </Suspense>
  );
}

async function Conversation({ params }: Pick<PageProps<"/conversaciones/[id]">, "params">) {
  const profile = await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const data = await getConversationWithMessages(id, profile.id);
  if (!data) notFound();
  const { conversation, messages } = data;
  const isDemo = (await getTutorProvider(profile)).isDemo;
  const mission = conversation.mission ? getMission(conversation.mission) : null;

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow={mission ? "Misión" : "Conversación"}
        title={conversation.topic}
        action={
          <Link href="/conversaciones" className="button button-secondary button-small">
            <Icon name="chat" size={18} />
            Todas las conversaciones
          </Link>
        }
      />
      {isDemo && <DemoNotice waitingForConsent={isRealProviderConfigured()} />}
      <div className={styles.layout}>
        <Chat
          conversationId={conversation.id}
          initialMessages={toChatMessages(messages)}
          initialNextReviewAt={conversation.next_review_at}
          naturalVoice={await canUseNaturalVoice(profile)}
          microphone={await canUseMicrophone(profile)}
          notice={profile.role === "alumno" && <ReaderNotice tutorCanRead={conversation.tutor_can_read} />}
          ai={!isDemo}
          mission={
            mission
              ? {
                  slug: mission.slug,
                  title: mission.title,
                  summary: mission.summary,
                  goals: mission.goals.map((goal) => goal.es),
                  done: conversation.mission_done,
                }
              : undefined
          }
        />
        <aside className={styles.side} aria-label="Sobre esta conversación">
          <PracticeButton conversationId={conversation.id} isDemo={(await exerciseMode(profile)) === "demo"} />
          <span className="pixel-badge" data-tone="orange">
            Recuerda
          </span>
          {!isDemo && <AnyQuestionNotice />}
          <PrivacyReminder />
          <h2>Borrar la conversación</h2>
          <DeleteConversationForm id={conversation.id} />
        </aside>
      </div>
    </>
  );
}
