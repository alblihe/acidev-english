import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageActions, PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { AVATARS } from "@/lib/avatars";
import { findListening, listeningView } from "@/lib/listening/content";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { PracticeClock } from "../../_components/PracticeClock";
import scenes from "../../expresiones/expresiones.module.css";
import { ListeningTest } from "../_components/ListeningTest";

export const metadata: Metadata = { title: "Listening" };

export default function ListeningItemPage({ params }: PageProps<"/listening/[slug]">) {
  return (
    <Suspense fallback={<p role="status">Cargando el audio…</p>}>
      <ListeningItem params={params} />
    </Suspense>
  );
}

async function ListeningItem({ params }: Pick<PageProps<"/listening/[slug]">, "params">) {
  const profile = await requireUser();
  const listening = findListening((await params).slug);
  if (!listening) notFound();
  const name = (id: number) => AVATARS[id - 1].name;

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow={`Listening · ${SCENE_LEVELS[listening.level]}`}
        title={listening.title}
        action={
          <PageActions>
            <Link href="/mapa" className="button button-secondary button-small">
              <Icon name="map" size={18} />
              Mapa
            </Link>
            <Link href="/listening" className="button button-secondary button-small">
              <Icon name="headphones" size={18} />
              Todos los audios
            </Link>
          </PageActions>
        }
      />
      <p className={scenes.intro}>
        <strong>{listening.kind}.</strong> {listening.situation}
      </p>
      <ListeningTest
        listening={listeningView(listening)}
        names={[name(listening.cast[0]), name(listening.cast[1])]}
        naturalVoice={await canUseNaturalVoice(profile)}
        student={profile.role === "alumno"}
      />
    </>
  );
}
