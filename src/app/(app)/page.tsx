import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon, type IconName } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { isRealProviderConfigured } from "@/lib/ai";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime, listConversations } from "@/lib/conversations/queries";
import { exerciseMode } from "@/lib/exercises/service";
import { QuickTopicForm } from "./_components/QuickTopicForm";
import styles from "./page.module.css";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <Suspense fallback={null}>
        <Notice searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<p role="status">Cargando tu cuenta…</p>}>
        <Welcome />
      </Suspense>
    </>
  );
}

const NOTICES: Record<string, string> = {
  contrasena: "Contraseña guardada. A partir de ahora entra con la nueva.",
  perfil: "Perfil guardado. Lemon se adaptará a tu nivel desde la próxima respuesta.",
};

async function Notice({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { aviso } = await searchParams;
  const text = NOTICES[String(aviso)];
  if (!text) return null;
  return (
    <div role="status" className="alert alert-success">
      {text}
    </div>
  );
}

// Las misiones sin enlace todavía no existen: se anuncian, pero no son botones.
type Mission = { title: string; text: string; icon: IconName; tone: string; href?: string; note?: string };

const MISSIONS: Mission[] = [
  { title: "Conversación", text: "Habla con Lemon", icon: "chat", tone: "cyan", href: "/conversaciones" },
  { title: "Practicar un tema", text: "Para clase o un examen", icon: "doc", tone: "lime", href: "/practicar" },
  { title: "Expresiones", text: "Inglés de verdad", icon: "spark", tone: "violet", href: "/expresiones" },
  { title: "Canciones", text: "Aprende con ritmo", icon: "headphones", tone: "orange" },
  { title: "Juegos", text: "Retos de 5 minutos", icon: "game", tone: "lime" },
];

const todayFormat = new Intl.DateTimeFormat("es-ES", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Europe/Madrid",
});

// Lee la sesión, así que va dentro de <Suspense> (D-009).
async function Welcome() {
  const profile = await requireUser();
  const [[lastConversation], mode] = await Promise.all([listConversations(profile.id, 1), exerciseMode(profile)]);
  // Sin IA no se pueden preparar retos de un tema: la tarjeta dice por qué.
  const missions = MISSIONS.map((mission) =>
    mission.href === "/practicar" && mode === "demo"
      ? {
          ...mission,
          href: undefined,
          note: isRealProviderConfigured() ? "Necesita el permiso de tu tutor" : "No disponible en modo demostración",
        }
      : mission,
  );

  return (
    <>
      <PageHeader
        eyebrow={todayFormat.format(new Date())}
        title={`¡Hola, ${profile.username}!`}
        image={profile.avatar ? <Avatar id={profile.avatar} size={64} /> : undefined}
      />

      <section className={styles.hero} aria-labelledby="aprender">
        <div className={styles.heroCopy}>
          <span className="pixel-badge">Nueva aventura</span>
          <h2 id="aprender" className={styles.heroTitle}>
            ¿Qué quieres <span>aprender hoy?</span>
          </h2>
          <p>Elige un tema o cuéntaselo a Lemon. Tú marcas el camino.</p>
          <QuickTopicForm />
        </div>
        <Image src="/mascota/lemon.png" alt="" width={250} height={246} priority className={styles.mascot} />
      </section>

      <section aria-labelledby="misiones">
        <div className={styles.sectionTitle}>
          <span className="pixel-badge" data-tone="cyan">
            Elige tu misión
          </span>
          <h2 id="misiones">Prácticas rápidas</h2>
        </div>
        <ul className={styles.missions}>
          {missions.map((mission) => {
            const content = (
              <>
                <span className={styles.missionIcon} data-tone={mission.tone}>
                  <Icon name={mission.icon} size={28} />
                </span>
                <span className={styles.missionText}>
                  <strong>{mission.title}</strong>
                  <span>{mission.text}</span>
                  {!mission.href && <em>{mission.note ?? "Próximamente"}</em>}
                </span>
                {mission.href && <Icon name="arrow" />}
              </>
            );
            return (
              <li key={mission.title}>
                {mission.href ? (
                  <Link href={mission.href} className={styles.mission}>
                    {content}
                  </Link>
                ) : (
                  <div className={styles.mission}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {lastConversation && (
        <Link href={`/conversaciones/${lastConversation.id}`} className={styles.continue}>
          <span className={styles.mapIcon} aria-hidden="true">
            ◆
          </span>
          <span className={styles.continueText}>
            <span className={styles.continueLabel}>Continuar donde lo dejé</span>
            <strong>{lastConversation.topic}</strong>
            <span>Último mensaje: {formatDateTime(lastConversation.last_message_at)}</span>
          </span>
          <span className={styles.play}>
            <Icon name="play" />
          </span>
        </Link>
      )}
    </>
  );
}
