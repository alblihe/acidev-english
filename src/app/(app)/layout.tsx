import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { Logo } from "@/components/Logo";
import { ThemeSync } from "@/components/theme/ThemeSwitcher";
import { ageBandLabel } from "@/lib/accounts";
import { arcadeOpen } from "@/lib/arcade/content";
import { getCurrentProfile } from "@/lib/auth/session";
import { CurrentNavItems, NavItems } from "./_components/AppNav";
import { LogoutForm } from "./_components/LogoutForm";
import { ADMIN_ITEM, HELP_ITEM, MAIN_ITEMS, SETTINGS_ITEM, SIDE_ITEMS } from "./_components/nav-items";
import { SideMenu } from "./_components/SideMenu";
import styles from "./layout.module.css";

// Menú lateral en escritorio y tableta, y barra inferior en móvil (D-024 y D-029). Solo lo que depende de la sesión o de la ruta va en <Suspense>.
export default function AppLayout({ children }: LayoutProps<"/">) {
  const mobileItems = [...MAIN_ITEMS, SETTINGS_ITEM];
  return (
    <div className={styles.shell}>
      <ThemeSync />
      <SideMenu
        brand={
          <Link href="/" className={styles.topHome} aria-label="Acidev English, ir al inicio">
            <Logo />
          </Link>
        }
      >
        <Link href="/" className={styles.home} aria-label="Acidev English, ir al inicio">
          <Logo />
        </Link>
        <div className={styles.account}>
          <Suspense fallback={null}>
            <MiniProfile />
          </Suspense>
          <LogoutForm />
        </div>
        <nav aria-label="Secciones" className={styles.nav}>
          <Suspense fallback={<NavItems items={WITHOUT_ARCADE} />}>
            <SideItems />
          </Suspense>
        </nav>
        <div className={styles.foot}>
          <nav aria-label="Tu cuenta" className={styles.nav}>
            <Suspense fallback={null}>
              <AdminLink />
            </Suspense>
            <Suspense fallback={<NavItems items={[HELP_ITEM, SETTINGS_ITEM]} />}>
              <CurrentNavItems items={[HELP_ITEM, SETTINGS_ITEM]} />
            </Suspense>
          </nav>
        </div>
      </SideMenu>

      <main id="contenido" className={styles.main}>
        {children}
      </main>

      <nav aria-label="Secciones" className={styles.bottomNav}>
        <Suspense fallback={<NavItems items={mobileItems} short />}>
          <CurrentNavItems items={mobileItems} short />
        </Suspense>
        <Suspense fallback={null}>
          <AdminLink short />
        </Suspense>
      </nav>
    </div>
  );
}

const WITHOUT_ARCADE = SIDE_ITEMS.filter(({ href }) => href !== "/arcade");

// El Arcade solo sale a quien el tutor se lo ha activado; /arcade lo vuelve a comprobar.
async function SideItems() {
  const profile = await getCurrentProfile();
  return <CurrentNavItems items={profile && arcadeOpen(profile) ? SIDE_ITEMS : WITHOUT_ARCADE} />;
}

// Solo oculta el enlace: el permiso lo comprueba cada página con requireAdmin.
async function AdminLink({ short = false }: { short?: boolean }) {
  const profile = await getCurrentProfile();
  return profile?.role === "admin" ? <CurrentNavItems items={[ADMIN_ITEM]} short={short} /> : null;
}

async function MiniProfile() {
  const profile = await getCurrentProfile();
  if (!profile) return null;
  return (
    <div className={styles.profile}>
      <Avatar id={profile.avatar} />
      <p>
        <strong>{profile.username}</strong>
        <span>{profile.role === "admin" ? "Administración" : ageBandLabel(profile.age_band)}</span>
      </p>
    </div>
  );
}
