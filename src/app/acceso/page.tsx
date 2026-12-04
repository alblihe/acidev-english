import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";

import { Logo } from "@/components/Logo";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { LoginForm } from "./LoginForm";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Entrar" };

const NOTICES: Record<string, { tone: "info" | "error"; text: string }> = {
  salida: { tone: "info", text: "Has cerrado la sesión." },
  desactivada: {
    tone: "error",
    text: "Esta cuenta está desactivada. Habla con quien administra la app.",
  },
};

export default function AccessPage({ searchParams }: PageProps<"/acceso">) {
  return (
    <div className={styles.page}>
      <aside className={styles.brand} aria-label="Acidev English">
        <Logo onDark />
        <Image
          src="/mascota/lemon.png"
          alt="Lemon, el limón con gafas que te acompaña en Acidev English"
          width={260}
          height={256}
          priority
          className={styles.mascot}
        />
        <div>
          <span className="pixel-badge">Aprende a tu ritmo</span>
          <p className={styles.motto}>
            Habla inglés.
            <span>Vive la aventura.</span>
          </p>
          <p className={styles.tagline}>Prácticas cortas, conversación y retos que apetece completar.</p>
        </div>
      </aside>

      <main id="contenido" className={styles.panel}>
        <div className={styles.card}>
          <div className={styles.mobileLogo}>
            <Logo />
          </div>
          <span className="pixel-badge" data-tone="cyan">
            Bienvenida
          </span>
          <h1 className={styles.title}>Entra en tu cuenta</h1>

          <Suspense fallback={null}>
            <Notice searchParams={searchParams} />
          </Suspense>

          <LoginForm />

          <p className={styles.help}>
            Las cuentas las crea quien administra la app. Si olvidas tu contraseña, pídele que la
            restablezca.
          </p>
        </div>
        <div className={styles.theme}>
          <ThemeSwitcher />
        </div>
      </main>
    </div>
  );
}

async function Notice({ searchParams }: { searchParams: PageProps<"/acceso">["searchParams"] }) {
  const { motivo } = await searchParams;
  const notice = typeof motivo === "string" ? NOTICES[motivo] : undefined;
  if (!notice) return null;

  return (
    <div role="status" className={`alert ${notice.tone === "error" ? "alert-error" : "alert-info"}`}>
      {notice.text}
    </div>
  );
}
