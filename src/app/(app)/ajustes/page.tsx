import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { VoicePicker } from "@/components/ListenButtons";
import { PageHeader } from "@/components/PageHeader";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { requireUser } from "@/lib/auth/session";
import { goalLabels, levelLabel, spanishHelpLabel } from "@/lib/learning";
import { canUseNaturalVoice } from "@/lib/voice/service";
import { LogoutForm } from "../_components/LogoutForm";
import { AvatarForm } from "./_components/AvatarForm";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Ajustes" };

export default function SettingsPage() {
  return (
    <Suspense fallback={<p role="status">Cargando tus ajustes…</p>}>
      <Settings />
    </Suspense>
  );
}

// Lee la sesión, así que va dentro de <Suspense> (D-009).
async function Settings() {
  const profile = await requireUser();

  return (
    <>
      <PageHeader eyebrow="A tu gusto" title="Ajustes" />
      <p className={styles.lead}>La voz y el tema se guardan solo en este dispositivo.</p>

      <section id="perfil" className={styles.panel} aria-labelledby="perfil-titulo">
        <h2 id="perfil-titulo">Tu perfil de aprendizaje</h2>
        <dl className={styles.details}>
          <dt>Nivel de inglés</dt>
          <dd>{levelLabel(profile.english_level)}</dd>
          <dt>Objetivos</dt>
          <dd>{goalLabels(profile.learning_goals).join(", ") || "Sin indicar"}</dd>
          <dt>Ayuda en español</dt>
          <dd>{spanishHelpLabel(profile.spanish_help)}</dd>
        </dl>
        <Link href="/empezar" className="button button-secondary">
          Cambiar mi perfil o hacer el test
        </Link>
      </section>

      <section id="avatar" className={styles.panel} aria-labelledby="avatar-titulo">
        <h2 id="avatar-titulo">Tu avatar</h2>
        <AvatarForm current={profile.avatar} />
        {profile.role === "alumno" && <p className={styles.after}>Tu tutor también ve el dibujo que elijas.</p>}
      </section>

      <section id="voz" className={styles.panel} aria-labelledby="voz-titulo">
        <h2 id="voz-titulo">Voz</h2>
        <VoicePicker naturalVoice={await canUseNaturalVoice(profile)} />
      </section>

      <section className={styles.panel} aria-labelledby="aspecto-titulo">
        <h2 id="aspecto-titulo">Aspecto</h2>
        <ThemeSwitcher />
      </section>

      <section className={styles.panel} aria-labelledby="contrasena-titulo">
        <h2 id="contrasena-titulo">Contraseña</h2>
        <Link href="/cambiar-contrasena" className="button button-secondary">
          Cambiar mi contraseña
        </Link>
      </section>

      <section className={styles.panel} aria-labelledby="ayuda-titulo">
        <h2 id="ayuda-titulo">Ayuda</h2>
        <p className={styles.after}>Cómo se usa cada parte de la app, con ejemplos y capturas.</p>
        <Link href="/ayuda" className="button button-secondary">
          Ver la ayuda
        </Link>
      </section>

      <LogoutForm onlyMobile />
    </>
  );
}
