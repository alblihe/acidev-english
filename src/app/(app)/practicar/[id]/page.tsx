import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { Icon, type IconName } from "@/components/Icon";
import { requireUser } from "@/lib/auth/session";
import { getRound, type RoundView } from "@/lib/exercises/service";
import { findFicha } from "@/lib/levels/fichas";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { PracticeClock } from "../../_components/PracticeClock";
import { ExerciseRound } from "../_components/ExerciseRound";
import styles from "../practicar.module.css";

export const metadata: Metadata = { title: "Retos" };

export default function RoundPage({ params }: PageProps<"/practicar/[id]">) {
  return (
    <Suspense fallback={<p role="status">Cargando los retos…</p>}>
      <Round params={params} />
    </Suspense>
  );
}

async function Round({ params }: Pick<PageProps<"/practicar/[id]">, "params">) {
  const profile = await requireUser();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const round = await getRound(id, profile.id);
  if (!round) notFound();
  const back = backOf(round);
  return (
    <>
      {/* Se puede salir cuando se quiera: la ronda queda a medias. */}
      <nav aria-label="Salir de los retos" className={styles.roundNav}>
        <Link href="/mapa" className="button button-secondary button-small">
          <Icon name="map" size={18} />
          Mapa
        </Link>
        <Link href={back.href} className="button button-secondary button-small">
          <Icon name={back.icon} size={18} />
          {back.label}
        </Link>
      </nav>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <ExerciseRound round={round} ficha={round.source === "nivel" ? findFicha(round.scene) : null} />
    </>
  );
}

/** Adónde vuelve cada ronda: a su canción, escena, conversación, juegos o temas. */
function backOf({ source, scene, conversationId }: RoundView): { href: string; label: string; icon: IconName } {
  if (scene?.startsWith("cancion-"))
    return { href: `/canciones/${scene}`, label: "Volver a la canción", icon: "headphones" };
  if (source === "escena" && scene)
    return { href: `/expresiones/${scene}`, label: "Volver a la escena", icon: "spark" };
  if (source === "conversacion" && conversationId)
    return { href: `/conversaciones/${conversationId}`, label: "Volver a la conversación", icon: "chat" };
  if (source === "juego") return { href: "/juegos", label: "Todos los juegos", icon: "game" };
  return { href: "/practicar", label: "Todos los temas", icon: "doc" };
}
