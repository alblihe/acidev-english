import Link from "next/link";

import { Logo } from "@/components/Logo";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import { logout } from "@/lib/auth/actions";
import styles from "./layout.module.css";

// La cabecera no lee la sesión, así que forma parte de la parte estática.
// Cada página comprueba la sesión dentro de su propio <Suspense>.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link href="/" className={styles.home} aria-label="Acidev English, ir al inicio">
          <Logo />
        </Link>
        <div className={styles.tools}>
          <ThemeSwitcher />
          <form action={logout}>
            <button type="submit" className="button button-secondary">
              Cerrar sesión
            </button>
          </form>
        </div>
      </header>
      <main id="contenido" className={styles.main}>
        {children}
      </main>
    </div>
  );
}
