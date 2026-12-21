"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { Avatar } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { AVATARS } from "@/lib/avatars";
import type { Celebration as Won } from "@/lib/rewards/service";
import { claimRewardsAction } from "../vitrina/actions";
import styles from "./Celebration.module.css";

/** La frase con la que recibe un avatar. `once` cambia cada día y con cada inicio de sesión. */
type Greeting = { avatar: number; en: string; es: string; once: string };

const SEEN = "saludo:";

/** Si aún no se ha saludado. Lo apunta en el navegador y borra los anteriores. */
function firstTime(once: string) {
  try {
    if (localStorage.getItem(SEEN + once)) return false;
    for (const key of Object.keys(localStorage)) if (key.startsWith(SEEN)) localStorage.removeItem(key);
    localStorage.setItem(SEEN + once, "1");
    return true;
  } catch {
    // Sin almacenamiento saldría en cada visita: mejor no interrumpir. La frase está también en Inicio.
    return false;
  }
}

/**
 * Pide los premios nuevos al aparecer y, si hay alguno, los entrega (D-050). Se
 * pone donde acaba una actividad y en Inicio. Si falla, no molesta: el premio
 * se entrega la próxima vez.
 *
 * Con `onRequest`, en las páginas con correcciones o explicaciones, no se abre
 * solo: aparece un botón «Ver tu premio», para leer primero lo que importa.
 */
export function Celebration({ greeting, onRequest = false }: { greeting?: Greeting; onRequest?: boolean }) {
  const [greets, setGreets] = useState(false);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  const once = greeting?.once;
  const [won, setWon] = useState<Won | null>(null);

  // Next conserva las páginas visitadas: al volver a enseñarlas, se pregunta otra vez.
  useEffect(() => {
    claimRewardsAction().then(
      // Cada premio llega una sola vez: no se descarta aunque la página se haya ocultado mientras tanto.
      (result) => {
        if (result) setWon(result);
      },
      () => {},
    );
  }, []);

  useEffect(() => {
    if (!once) return;
    queueMicrotask(() => {
      if (firstTime(once)) setGreets(true);
    });
  }, [once]);

  // Primero el saludo y, al cerrarlo, los premios.
  if (greeting && greets) return <GreetingDialog greeting={greeting} onClose={() => setGreets(false)} />;
  if (!onRequest) return won && <PrizeDialog won={won} onClose={() => setWon(null)} />;
  return (
    <>
      <span role="status" className="visually-hidden">
        {won && !seen ? "Tienes un premio nuevo." : ""}
      </span>
      {won && !seen && (
        <button type="button" className={`button button-primary ${styles.prizeButton}`} onClick={() => setOpen(true)}>
          <Icon name="spark" size={18} />
          Ver tu premio
        </button>
      )}
      {seen && <VitrinaLink />}
      {won && open && (
        <PrizeDialog
          won={won}
          onClose={() => {
            setOpen(false);
            setSeen(true);
          }}
        />
      )}
    </>
  );
}

/** Ocupa el sitio del botón al cerrar el premio, y recibe el foco para no perderlo. */
function VitrinaLink() {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <Link ref={ref} href="/vitrina" className="button button-secondary">
      <Icon name="box" size={18} />
      Ver mi vitrina
    </Link>
  );
}

const COLORS = ["#b9f43a", "#41e8e4", "#ff9e44", "#c99bff", "#ffc93d", "#ff8cc2"];
const SPARKS = 14;

/** Tres estallidos de píxeles, una vez. Con movimiento reducido no se ven. */
function Fireworks() {
  return (
    <div className={styles.fireworks} aria-hidden="true">
      {[0, 1, 2].map((burst) => (
        <span key={burst} className={styles.burst}>
          {Array.from({ length: SPARKS }, (_, i) => {
            const angle = (i / SPARKS) * 2 * Math.PI;
            const reach = i % 2 ? 70 : 110;
            return (
              <i
                key={i}
                style={
                  {
                    "--x": `${Math.round(Math.cos(angle) * reach)}px`,
                    "--y": `${Math.round(Math.sin(angle) * reach)}px`,
                    background: COLORS[(i + burst * 2) % COLORS.length],
                  } as CSSProperties
                }
              />
            );
          })}
        </span>
      ))}
    </div>
  );
}

/** Lo que hay que esperar para seguir, para que dé tiempo a leer. */
const READING_MS = 3000;

/** Un premio por pantalla, en inglés y con la traducción escondida. */
function PrizeDialog({ won: { prizes, more, speaker }, onClose }: { won: Won; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const steps = prizes.length + Number(more > 0);
  const next = () => (step + 1 < steps ? setStep(step + 1) : onClose());
  const prize = prizes[step];
  return (
    <BlockingDialog onClose={onClose}>
      {steps > 1 && (
        <p className={styles.counter} lang="en">
          {step + 1} of {steps}
        </p>
      )}
      {prize ? (
        <PrizeStep key={prize.id} prize={prize} speaker={speaker} last={step + 1 === steps} onNext={next} />
      ) : (
        <MoreStep more={more} onNext={next} />
      )}
    </BlockingDialog>
  );
}

function GreetingDialog({ greeting: { avatar, en, es }, onClose }: { greeting: Greeting; onClose: () => void }) {
  return (
    <BlockingDialog onClose={onClose}>
      <Title>{AVATARS[avatar - 1].name}</Title>
      <div className={styles.greeter}>
        <Avatar id={avatar} size={128} />
      </div>
      <p id="premio-texto" lang="en" className={styles.english}>
        {en}
      </p>
      <Translation>
        <p>{es}</p>
      </Translation>
      <ContinueButton label="Let's go!" onNext={onClose} />
    </BlockingDialog>
  );
}

/**
 * Hay que leerla para seguir: hasta que el botón se activa, no se cierra ni con
 * Escape. El fondo no se desplaza mientras está abierta (globals.css).
 */
function BlockingDialog({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    // Los navegadores que no lo conocen se quedan con onCancel.
    dialog?.setAttribute("closedby", "none");
    dialog?.showModal();
    // Al título, y no al primer botón: así un lector de pantalla empieza por el principio.
    dialog?.querySelector("h2")?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="premio"
      aria-describedby="premio-texto"
      onCancel={(event) => event.preventDefault()}
      onClose={() => !dialogRef.current?.open && onClose()}
    >
      {children}
    </dialog>
  );
}

/** Recibe el foco al aparecer, también al pasar de una pantalla a otra. */
function Title({ children, lang }: { children: ReactNode; lang?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <h2 id="premio" ref={ref} tabIndex={-1} lang={lang}>
      {children}
    </h2>
  );
}

function PrizeStep({
  prize: { kind, image, en, es },
  speaker,
  last,
  onNext,
}: {
  prize: Won["prizes"][number];
  speaker: Won["speaker"];
  last: boolean;
  onNext: () => void;
}) {
  const [opened, setOpened] = useState(kind !== "cofre");

  if (!opened)
    return (
      <>
        <Title key="cofre-titulo" lang="en">
          You found a treasure chest!
        </Title>
        <p id="premio-texto" lang="en">
          You did three activities in one day.
        </p>
        <Image src="/premios/cofre.svg" alt="" width={144} height={144} unoptimized className={styles.chest} />
        <Translation key="cofre">
          <p>¡Has ganado un cofre! Has hecho tres actividades en un día.</p>
        </Translation>
        <button type="button" className="button button-primary" lang="en" onClick={() => setOpened(true)}>
          Open the chest
        </button>
      </>
    );

  return (
    <>
      <Fireworks />
      <Title key="premio-titulo" lang="en">
        {en.title}
      </Title>
      <Image src={`/premios/${image}.svg`} alt="" width={120} height={120} unoptimized className={styles.prize} />
      <div id="premio-texto" lang="en" className={styles.english}>
        <p>{en.example ? <strong>{en.text}</strong> : en.text}</p>
        {en.example && <p>{en.example}</p>}
      </div>
      <div className={styles.speech}>
        <Avatar id={speaker.avatar} size={56} />
        <p lang="en">{speaker.en}</p>
      </div>
      <Translation key="premio">
        <p>
          <strong>{es.title}.</strong> {es.example ? `«${en.text}» significa «${es.text}».` : es.text}
        </p>
        {es.example && <p>{es.example}</p>}
        <p>{speaker.es}</p>
      </Translation>
      <ContinueButton label={last ? "Continue" : "Next prize"} onNext={onNext} />
    </>
  );
}

function MoreStep({ more, onNext }: { more: number; onNext: () => void }) {
  return (
    <>
      <Title lang="en">{more === 1 ? "And one more prize!" : `And ${more} more prizes!`}</Title>
      <Image src="/premios/cofre-abierto.svg" alt="" width={120} height={120} unoptimized className={styles.prize} />
      <p id="premio-texto" lang="en" className={styles.english}>
        You can find all your prizes in your trophy cabinet.
      </p>
      <Translation>
        <p>{more === 1 ? "¡Y un premio más!" : `¡Y ${more} premios más!`} Los tienes todos en tu vitrina.</p>
      </Translation>
      <ContinueButton label="Continue" onNext={onNext} />
    </>
  );
}

function Translation({ children }: { children: ReactNode }) {
  return (
    <details className={styles.translation}>
      <summary>Ver la traducción</summary>
      {children}
    </details>
  );
}

function ContinueButton({ label, onNext }: { label: string; onNext: () => void }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), READING_MS);
    return () => clearTimeout(timer);
  }, []);

  // Una vez leído, Escape también sirve para seguir.
  useEffect(() => {
    if (!ready) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onNext();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [ready, onNext]);

  // aria-disabled, y no disabled: así se puede llegar con el tabulador y saber por qué espera.
  return (
    <>
      <button
        type="button"
        className={`button button-primary ${styles.next}`}
        aria-disabled={!ready}
        onClick={() => ready && onNext()}
      >
        <span lang="en">{ready ? label : "Read it first…"}</span>
      </button>
      <span role="status" className="visually-hidden">
        {ready && "Ya puedes continuar."}
      </span>
    </>
  );
}
