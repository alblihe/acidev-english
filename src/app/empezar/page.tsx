import type { Metadata } from "next";
import { Suspense } from "react";

import { Logo } from "@/components/Logo";
import { requireUser } from "@/lib/auth/session";
import { isEnglishLevel, isSpanishHelp } from "@/lib/learning";
import { Onboarding } from "./Onboarding";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Tu perfil de aprendizaje" };

// Perfil inicial (D-032), a pantalla completa como en el prototipo.
export default function StartPage() {
  return (
    <div className={styles.page}>
      <Suspense fallback={<p role="status">Cargando…</p>}>
        <Start />
      </Suspense>
    </div>
  );
}

async function Start() {
  const profile = await requireUser({ allowPendingOnboarding: true });
  const editing = Boolean(profile.onboarded_at);

  return (
    <Onboarding
      logo={<Logo />}
      ageBand={profile.age_band}
      editing={editing}
      initial={{
        level: isEnglishLevel(profile.english_level) ? profile.english_level : null,
        goals: profile.learning_goals,
        spanishHelp: isSpanishHelp(profile.spanish_help) ? profile.spanish_help : "cuando_lo_necesite",
      }}
    />
  );
}
