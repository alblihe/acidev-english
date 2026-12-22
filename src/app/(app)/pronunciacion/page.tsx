import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { needsGuardianConsent } from "@/lib/accounts";
import { requireUser } from "@/lib/auth/session";
import { GOOD_SCORE, PRONUNCIATION_SETS } from "@/lib/pronunciation/content";
import { bestScores } from "@/lib/pronunciation/service";
import { SCENE_LEVELS, sceneLevelFor } from "@/lib/scenes/content";
import { canUsePronunciation } from "@/lib/voice/service";
import scenes from "../expresiones/expresiones.module.css";
import styles from "./pronunciacion.module.css";

export const metadata: Metadata = { title: "Pronunciación" };

export default function PronunciationPage() {
  return (
    <>
      <PageHeader eyebrow="Escucha, repite y mejora" title="Pronunciación" />
      <p className={scenes.intro}>
        Escucha una frase, grábate diciéndola y mira la nota de cada palabra. Cada grupo practica un sonido que cuesta a
        quien habla español.
      </p>
      <Suspense fallback={<p role="status">Cargando las frases…</p>}>
        <PronunciationList />
      </Suspense>
    </>
  );
}

async function PronunciationList() {
  const profile = await requireUser();
  if (!(await canUsePronunciation(profile))) {
    return (
      <div className={`alert alert-info ${styles.locked}`}>
        <p>
          {needsGuardianConsent(profile.age_band)
            ? "Para practicar la pronunciación, tu voz se envía a Microsoft para ponerle nota. Pide a tu madre, padre o tutor que active el permiso 5 «Pronunciación» en tu cuenta."
            : "La pronunciación no está disponible ahora mismo."}
        </p>
      </div>
    );
  }

  const best = await bestScores(profile.id);
  const mine = sceneLevelFor(profile.age_band, profile.english_level);
  const sets = PRONUNCIATION_SETS.toSorted((a, b) => Number(b.level === mine) - Number(a.level === mine));
  return (
    <>
      <p className={styles.privacy}>
        Al pulsar «Grabar», tu voz se envía a Microsoft para ponerle nota y no se guarda. Solo se guardan las notas.
      </p>
      <ul className={scenes.scenes} aria-label="Grupos de frases">
        {sets.map(({ slug, level, title, phrases }) => {
          const good = phrases.filter((_, i) => (best.get(`${slug}:${i}`) ?? 0) >= GOOD_SCORE).length;
          return (
            <li key={slug}>
              <Link href={`/pronunciacion/${slug}`} className={scenes.scene}>
                <span className={styles.setIcon} aria-hidden="true">
                  <Icon name="mic" size={32} />
                </span>
                <span className={scenes.sceneText}>
                  <strong>{title}</strong>
                  <span lang="en">{phrases[0].en}</span>
                  <small>
                    {phrases.length} frases{level === mine && " · Para tu nivel"}
                  </small>
                </span>
                <span className={scenes.sceneFoot}>
                  <span className={scenes.level}>{SCENE_LEVELS[level]}</span>
                  <span data-done={good > 0 || undefined}>
                    {good > 0 ? `Bien: ${good} de ${phrases.length}` : "Sin empezar"}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
