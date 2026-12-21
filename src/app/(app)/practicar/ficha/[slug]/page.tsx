import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { findFicha } from "@/lib/levels/fichas";
import { findPack } from "@/lib/levels/packs";
import { FichaView } from "../../_components/FichaView";
import { PackForm } from "../../_components/PackForm";
import styles from "../../practicar.module.css";

export const metadata: Metadata = { title: "Ficha del tema" };

export default function FichaPage({ params }: PageProps<"/practicar/ficha/[slug]">) {
  return (
    <Suspense fallback={<p role="status">Cargando la ficha…</p>}>
      <FichaContent params={params} />
    </Suspense>
  );
}

async function FichaContent({ params }: Pick<PageProps<"/practicar/ficha/[slug]">, "params">) {
  await requireUser();
  const { slug } = await params;
  const pack = findPack(slug);
  const ficha = findFicha(slug);
  if (!pack || !ficha) notFound();
  return (
    <>
      <PageHeader eyebrow={`Ficha del tema · ${pack.topic.split(":")[0]}`} title={pack.title} />
      <article className={`${styles.card} ${styles.fichaPage}`} aria-label={`Ficha: ${pack.title}`}>
        <FichaView ficha={ficha} />
        <div className={styles.actions}>
          <PackForm slug={slug} label="Empezar los retos" primary />
          <Link href={`/practicar#${slug}`} className="button button-secondary">
            <Icon name="level" size={18} />
            Volver a los temas
          </Link>
        </div>
      </article>
    </>
  );
}
