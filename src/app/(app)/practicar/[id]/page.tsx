import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { requireUser } from "@/lib/auth/session";
import { getRound } from "@/lib/exercises/service";
import { findFicha } from "@/lib/levels/fichas";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { PracticeClock } from "../../_components/PracticeClock";
import { ExerciseRound } from "../_components/ExerciseRound";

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
  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <ExerciseRound round={round} ficha={round.source === "nivel" ? findFicha(round.scene) : null} />
    </>
  );
}
