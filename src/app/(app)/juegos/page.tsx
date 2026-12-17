import type { Metadata } from "next";
import { Suspense } from "react";

import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { getWrittenResults, type WrittenResult } from "@/lib/exercises/service";
import { JOKE_ROUNDS, type JokeRound } from "@/lib/games/rounds";
import { SCENE_LEVELS, sceneLevelFor } from "@/lib/scenes/content";
import { PackForm } from "../practicar/_components/PackForm";
import { startJokeRoundAction } from "./actions";
import styles from "./juegos.module.css";

export const metadata: Metadata = { title: "Juegos" };

export default function GamesPage() {
  return (
    <>
      <PageHeader eyebrow="Retos de 5 minutos" title="Juegos" />
      <section aria-labelledby="broma">
        <h2 id="broma" className={styles.title}>
          Entiende la broma
        </h2>
        <p className={styles.intro}>
          Muchas bromas en inglés juegan con palabras que tienen dos significados o que suenan igual. Averigua dónde está
          la gracia: cada ronda tiene tres bromas y ganas un rombo por cada acierto.
        </p>
        <Suspense fallback={<p role="status">Cargando las rondas…</p>}>
          <JokeRounds />
        </Suspense>
        <p className="field-hint">
          No gasta respuestas de Lemon. Si repites una ronda el mismo día, solo suma puntos la primera vez.
        </p>
      </section>
    </>
  );
}

async function JokeRounds() {
  const profile = await requireUser();
  const results = await getWrittenResults(profile.id);
  const level = sceneLevelFor(profile.age_band, profile.english_level);
  const groups = [
    { id: "tu-nivel", title: "Para tu nivel", rounds: JOKE_ROUNDS.filter((round) => round.level === level) },
    { id: "otras", title: "Más bromas", rounds: JOKE_ROUNDS.filter((round) => round.level !== level) },
  ];
  return (
    <>
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={group.id}>
          <h3 id={group.id} className={styles.groupTitle}>
            {group.title}
          </h3>
          <ul className={styles.rounds}>
            {group.rounds.map((round) => (
              <JokeCard key={round.slug} round={round} result={results.get(round.slug)} />
            ))}
          </ul>
        </section>
      ))}
      {profile.role === "alumno" && <p className="field-hint">Tu tutor puede ver tus resultados en los juegos.</p>}
    </>
  );
}

function JokeCard({ round, result }: { round: JokeRound; result?: WrittenResult }) {
  return (
    <li>
      <div>
        <strong>{round.title}</strong>
        <span>{round.detail}</span>
        <small>
          {SCENE_LEVELS[round.level]}
          {result?.best != null && (
            <b>
              {" "}
              · Tu mejor resultado: {result.best} de {result.total}
            </b>
          )}
        </small>
      </div>
      <PackForm
        slug={round.slug}
        label={result?.open ? "Seguir" : result ? "Repetir" : "Jugar"}
        name={round.title}
        start={startJokeRoundAction}
      />
    </li>
  );
}
