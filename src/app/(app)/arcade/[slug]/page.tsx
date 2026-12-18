import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { arcadeOpen, findArcadeGame } from "@/lib/arcade/content";
import { getArcade } from "@/lib/arcade/service";
import { requireUser } from "@/lib/auth/session";
import { GameStage } from "../_components/GameStage";

export const metadata: Metadata = { title: "Arcade" };

type Props = PageProps<"/arcade/[slug]">;

export default function ArcadeGamePage({ params }: Props) {
  return (
    <Suspense fallback={<p role="status">Loading the game…</p>}>
      <ArcadeGameView params={params} />
    </Suspense>
  );
}

async function ArcadeGameView({ params }: Pick<Props, "params">) {
  const game = findArcadeGame((await params).slug);
  if (!game) notFound();
  const profile = await requireUser();
  if (!arcadeOpen(profile)) redirect("/arcade");
  const { tokens, records } = await getArcade(profile.id);
  return (
    <>
      <PageHeader
        eyebrow={`Arcade · ${game.titleEs}`}
        title={game.title}
        lang="en"
        action={
          <Link href="/arcade" className="button button-secondary button-small">
            <Icon name="arcade" size={18} />
            All games
          </Link>
        }
      />
      <GameStage game={game} tokens={tokens} best={records.get(game.slug) ?? 0} player={profile.avatar} />
    </>
  );
}
