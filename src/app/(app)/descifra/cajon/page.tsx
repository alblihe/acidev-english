import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { listDrawer } from "@/lib/decode/service";
import scenes from "../../expresiones/expresiones.module.css";
import { Drawer } from "../_components/Drawer";

export const metadata: Metadata = { title: "Mi cajón" };

export default function DrawerPage() {
  return (
    <>
      <PageHeader
        eyebrow="Descifra un texto"
        title="Mi cajón"
        action={
          <Link href="/descifra" className="button button-secondary button-small">
            <Icon name="search" size={18} />
            Descifrar un texto
          </Link>
        }
      />
      <p className={scenes.intro}>
        Las expresiones que has guardado, con su significado y ejemplos. Tu tutor también puede verlas.
      </p>
      <Suspense fallback={<p role="status">Abriendo tu cajón…</p>}>
        <DrawerView />
      </Suspense>
    </>
  );
}

async function DrawerView() {
  const profile = await requireUser();
  const items = await listDrawer(profile.id);
  if (items.length === 0) {
    return (
      <section className={scenes.card} aria-labelledby="vacio">
        <h2 id="vacio">Tu cajón está vacío</h2>
        <p>Cuando Lemon te explique un texto, pulsa «Guardar en mi cajón» en las expresiones que quieras repasar.</p>
        <div className={scenes.actions}>
          <Link href="/descifra" className="button button-primary">
            <Icon name="search" size={18} />
            Descifrar un texto
          </Link>
        </div>
      </section>
    );
  }
  return <Drawer items={items} />;
}
