import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon, type IconName } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { arcadeOpen } from "@/lib/arcade/content";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime, listConversations } from "@/lib/conversations/queries";
import { getReviewSummary, syncReview } from "@/lib/review/service";
import { QuickTopicForm } from "./_components/QuickTopicForm";
import { WelcomeBack } from "./_components/WelcomeBack";
import { WorryAlert } from "./admin/_components/WorryAlert";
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

type Mission = { title: string; text: string; icon: IconName; tone: string; href: string };

const MISSIONS: Mission[] = [
  { title: "Conversación", text: "Habla con Lemon", icon: "chat", tone: "cyan", href: "/conversaciones" },
  { title: "Practicar un tema", text: "Para clase o un examen", icon: "doc", tone: "lime", href: "/practicar" },
  { title: "Expresiones", text: "Inglés de verdad", icon: "spark", tone: "violet", href: "/expresiones" },
  { title: "Listening", text: "Escucha y responde", icon: "play", tone: "cyan", href: "/listening" },
  { title: "Historias", text: "Cuentos con preguntas", icon: "book", tone: "orange", href: "/historias" },
  { title: "Writing", text: "Escribe y mejora", icon: "edit", tone: "violet", href: "/writing" },
  { title: "Descifra un texto", text: "Canciones, series, libros…", icon: "search", tone: "lime", href: "/descifra" },
  { title: "Canciones", text: "Aprende con ritmo", icon: "headphones", tone: "orange", href: "/canciones" },
  { title: "Juegos", text: "Retos de 5 minutos", icon: "game", tone: "lime", href: "/juegos" },
  { title: "Arcade", text: "Tu premio: penaltis, canasta…", icon: "arcade", tone: "orange", href: "/arcade" },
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
  const [[lastConversation], review] = await Promise.all([
    listConversations(profile.id, 1),
    syncReview(profile.id).then(() => getReviewSummary(profile.id)),
  ]);

  return (
    <>
      <PageHeader
        eyebrow={todayFormat.format(new Date())}
        title={`¡Hola, ${profile.username}!`}
        image={profile.avatar ? <Avatar id={profile.avatar} size={64} /> : undefined}
      />

      {profile.role === "admin" && <WorryAlert />}

      <WelcomeBack profile={profile} />

      {review.total > 0 && (
        <Link href="/repaso" className={styles.continue}>
          <span className={styles.mapIcon} aria-hidden="true">
            <Icon name="refresh" size={28} />
          </span>
          <span className={styles.continueText}>
            <span className={styles.continueLabel}>Repaso de hoy</span>
            <strong>{review.due ? `Tienes ${review.due} para repasar` : "¡Lo tienes al día!"}</strong>
            <span>
              {review.due ? "Unos minutos para no olvidar lo aprendido." : "Mañana habrá más."}
              {review.learned > 0 && ` Llevas ${review.learned} aprendidas.`}
            </span>
          </span>
          <span className={styles.play}>
            <Icon name="arrow" />
          </span>
        </Link>
      )}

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
          {MISSIONS.filter(({ href }) => href !== "/arcade" || arcadeOpen(profile)).map((mission) => (
            <li key={mission.title}>
              <Link href={mission.href} className={styles.mission}>
                <span className={styles.missionIcon} data-tone={mission.tone}>
                  <Icon name={mission.icon} size={28} />
                </span>
                <span className={styles.missionText}>
                  <strong>{mission.title}</strong>
                  <span>{mission.text}</span>
                </span>
                <Icon name="arrow" />
              </Link>
            </li>
          ))}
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
