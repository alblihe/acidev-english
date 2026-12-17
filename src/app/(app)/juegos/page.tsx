import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { getWrittenResults, type WrittenResult } from "@/lib/exercises/service";
import { GAME_TITLES, GAMES, type GameKind } from "@/lib/games/arcade";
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
      <nav aria-label="Juegos" className={styles.games}>
        <a href="#broma">Entiende la broma</a>
        <a href="#ordena">Ordena la frase</a>
        <a href="#parejas">Parejas</a>
      </nav>
      <p className={styles.intro}>
        No gastan respuestas de Lemon. Cada ronda o nivel suma puntos una vez al día, aunque lo repitas.
      </p>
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
      </section>
      <section aria-labelledby="ordena">
        <h2 id="ordena" className={styles.title}>
          Ordena la frase
        </h2>
        <p className={styles.intro}>
          Cinco frases con las palabras mezcladas: tócalas en el orden correcto. Ganas un rombo por cada una que aciertes a
          la primera.
        </p>
        <Suspense fallback={<p role="status">Cargando los niveles…</p>}>
          <GameLevels kind="ordena" />
        </Suspense>
      </section>
      <section aria-labelledby="parejas">
        <h2 id="parejas" className={styles.title}>
          Parejas
        </h2>
        <p className={styles.intro}>
          Une seis expresiones de las escenas con lo que significan. Ganas un rombo por cada pareja sin fallos.
        </p>
        <Suspense fallback={<p role="status">Cargando los niveles…</p>}>
          <GameLevels kind="parejas" />
        </Suspense>
      </section>
      <p className="field-hint">El tutor de un alumno puede ver sus resultados en los juegos.</p>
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

/** Un nivel por tarjeta, con el de la persona primero. Las frases cambian en cada partida. */
async function GameLevels({ kind }: { kind: GameKind }) {
  const profile = await requireUser();
  const results = await getWrittenResults(profile.id);
  const mine = sceneLevelFor(profile.age_band, profile.english_level);
  const games = GAMES.filter((game) => game.kind === kind).sort((a, b) => Number(b.level === mine) - Number(a.level === mine));
  return (
    <ul className={`${styles.rounds} ${styles.levels}`}>
      {games.map(({ slug, level }) => {
        const result = results.get(slug);
        return (
          <li key={slug}>
            <div>
              <strong>{SCENE_LEVELS[level]}</strong>
              {level === mine && <span>Para tu nivel</span>}
              {result?.best != null && (
                <small>
                  <b>
                    Tu mejor resultado: {result.best} de {result.total}
                  </b>
                </small>
              )}
            </div>
            <Link
              href={`/juegos/${slug}`}
              className="button button-secondary button-small"
              aria-label={`Jugar: ${GAME_TITLES[kind]}, ${SCENE_LEVELS[level]}`}
            >
              Jugar
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
