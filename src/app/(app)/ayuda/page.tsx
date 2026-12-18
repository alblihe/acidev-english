import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";

import { PageHeader } from "@/components/PageHeader";
import { requireUser } from "@/lib/auth/session";
import { STUDENT_HELP, TUTOR_HELP, type HelpSection } from "@/lib/help/content";
import styles from "./ayuda.module.css";

export const metadata: Metadata = { title: "Ayuda" };

export default function HelpPage() {
  return (
    <>
      <PageHeader eyebrow="Cómo se usa" title="Ayuda" />
      <p className={styles.lead}>
        Qué tiene Acidev English y cómo se usa cada parte, con un ejemplo. Las capturas son de cuentas inventadas: en la
        tuya verás tu nombre, tu avatar y tu nivel. En algunas, Lemon sale en modo de ejemplo, que es como se ve cuando
        una cuenta no tiene permiso para usar la inteligencia artificial.
      </p>
      <Suspense fallback={<Sections title="Para alumnos y familias" id="alumnos" sections={STUDENT_HELP} />}>
        <Help />
      </Suspense>
    </>
  );
}

// La parte del tutor solo la ve el administrador. Lee la sesión, así que va dentro de <Suspense>.
async function Help() {
  const profile = await requireUser();
  const tutor = profile.role === "admin";
  return (
    <>
      <nav aria-labelledby="indice" className={styles.toc}>
        <h2 id="indice">Índice</h2>
        <div className={styles.tocGroups}>
          <TocGroup title="Para alumnos y familias" sections={STUDENT_HELP} />
          {tutor && <TocGroup title="Para el tutor" sections={TUTOR_HELP} />}
        </div>
      </nav>
      <Sections title="Para alumnos y familias" id="alumnos" sections={STUDENT_HELP} />
      {tutor && <Sections title="Para el tutor" id="tutor" sections={TUTOR_HELP} />}
    </>
  );
}

function TocGroup({ title, sections }: { title: string; sections: HelpSection[] }) {
  return (
    <div>
      <h3>{title}</h3>
      <ol>
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`}>{title}</a>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Sections({ title, id, sections }: { title: string; id: string; sections: HelpSection[] }) {
  return (
    <section aria-labelledby={id} className={styles.part}>
      <h2 id={id} className={styles.partTitle}>
        {title}
      </h2>
      {sections.map((section) => (
        <Section key={section.id} {...section} />
      ))}
    </section>
  );
}

function Section({ id, title, intro, steps, example, image, alt = "", size = [1032, 720] }: HelpSection) {
  return (
    <article id={id} aria-labelledby={`${id}-titulo`} className={styles.section} data-text-only={!image || undefined}>
      <div className={styles.text}>
        <h3 id={`${id}-titulo`}>{title}</h3>
        <p>{intro}</p>
        <ul>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
        {example && (
          <p className={styles.example}>
            <strong>Ejemplo:</strong> {example}
          </p>
        )}
        <p className={styles.top}>
          <a href="#indice">Volver al índice</a>
        </p>
      </div>
      {image && (
        <figure className={styles.figure}>
          <Image
            src={`/ayuda/${image}.jpg`}
            alt={alt}
            width={size[0]}
            height={size[1]}
            sizes="(max-width: 60rem) 100vw, 36rem"
            className={styles.image}
          />
        </figure>
      )}
    </article>
  );
}
