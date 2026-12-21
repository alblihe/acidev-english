import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageActions, PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { findGame, GAME_TITLES, newOrderRound, newPairRound } from "@/lib/games/arcade";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { SCENE_LEVELS } from "@/lib/scenes/content";
import { PracticeClock } from "../../_components/PracticeClock";
import { OrderGame } from "../_components/OrderGame";
import { PairGame } from "../_components/PairGame";

export const metadata: Metadata = { title: "Juego" };

export default function GamePage({ params }: PageProps<"/juegos/[slug]">) {
  return (
    <Suspense fallback={<p role="status">Preparando la partida…</p>}>
      <GameView params={params} />
    </Suspense>
  );
}

async function GameView({ params }: Pick<PageProps<"/juegos/[slug]">, "params">) {
  // Primero la sesión: después ya se puede usar el azar.
  const profile = await requireUser();
  const game = findGame((await params).slug);
  if (!game) notFound();
  const { slug, kind, level } = game;

  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <PageHeader
        eyebrow={`Juegos · ${SCENE_LEVELS[level]}`}
        title={GAME_TITLES[kind]}
        action={
          <PageActions>
            <Link href="/mapa" className="button button-secondary button-small">
              <Icon name="map" size={18} />
              Mapa
            </Link>
            <Link href="/juegos" className="button button-secondary button-small">
              <Icon name="game" size={18} />
              Todos los juegos
            </Link>
          </PageActions>
        }
      />
      {kind === "ordena" ? (
        <OrderGame slug={slug} level={level} first={newOrderRound(level)} />
      ) : (
        <PairGame slug={slug} level={level} first={newPairRound(level)} />
      )}
    </>
  );
}
