import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { canUseMicrophone } from "@/lib/ai/transcription";
import { requireUser } from "@/lib/auth/session";
import { AVATARS } from "@/lib/avatars";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { findScene } from "@/lib/scenes/content";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { PracticeClock } from "../../../_components/PracticeClock";
import { RolePlay } from "../../_components/RolePlay";
import styles from "../../expresiones.module.css";

export const metadata: Metadata = { title: "Interpretar un personaje" };

export default function RolePlayPage({ params }: PageProps<"/expresiones/[slug]/interpretar">) {
  return (
    <Suspense fallback={<p role="status">Cargando la escena…</p>}>
      <RolePlayView params={params} />
    </Suspense>
  );
}

const nameOf = (id: number) => AVATARS.find((avatar) => avatar.id === id)?.name ?? "";

async function RolePlayView({ params }: Pick<PageProps<"/expresiones/[slug]/interpretar">, "params">) {
  const profile = await requireUser();
  const scene = findScene((await params).slug);
  if (!scene) notFound();
  const [naturalVoice, microphone] = await Promise.all([canUseNaturalVoice(profile), canUseMicrophone(profile)]);

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow="Interpretar un personaje"
        title={scene.title}
        action={
          <Link href={`/expresiones/${scene.slug}`} className="button button-secondary button-small">
            <Icon name="spark" size={18} />
            Volver a la escena
          </Link>
        }
      />
      <p className={styles.intro}>
        <strong>{scene.titleEs}</strong> · {scene.place}
      </p>
      <div className={styles.page}>
        <RolePlay
          scene={{ slug: scene.slug, cast: scene.cast, lines: scene.lines, expressions: scene.expressions }}
          names={[nameOf(scene.cast[0]), nameOf(scene.cast[1])]}
          naturalVoice={naturalVoice}
          microphone={microphone}
        />
      </div>
    </>
  );
}
