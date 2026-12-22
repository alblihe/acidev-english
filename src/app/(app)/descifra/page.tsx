import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";
import { isRealProviderConfigured } from "@/lib/ai";
import { canUseMicrophone } from "@/lib/ai/transcription";
import { requireUser } from "@/lib/auth/session";
import { CLASSICS } from "@/lib/decode/classics";
import { decodeMode, drawerTexts } from "@/lib/decode/service";
import { journeyLevel } from "@/lib/journey/service";
import { defaultPracticeMinutes } from "@/lib/practice-clock";
import { PracticeClock } from "../_components/PracticeClock";
import { PrivacyReminder } from "../conversaciones/_components/DemoNotice";
import scenes from "../expresiones/expresiones.module.css";
import { Decoder } from "./_components/Decoder";

export const metadata: Metadata = { title: "Descifra un texto" };

export default function DecodePage() {
  return (
    <>
      <PageHeader
        eyebrow="Inglés de verdad"
        title="Descifra un texto"
        action={
          <Link href="/descifra/cajon" className="button button-secondary button-small">
            <Icon name="box" size={18} />
            Mi cajón
          </Link>
        }
      />
      <p className={scenes.intro}>
        Trae unas líneas en inglés de una canción, una serie, un libro o una noticia. Lemon te explica qué quieren decir
        de verdad, el tono, las expresiones y los falsos amigos, con ejemplos. Guarda en tu cajón lo que quieras
        repasar.
      </p>
      <Suspense fallback={<p role="status">Cargando…</p>}>
        <DecodeView />
      </Suspense>
    </>
  );
}

async function DecodeView() {
  const profile = await requireUser();
  const [mode, microphone, saved] = await Promise.all([
    decodeMode(profile),
    canUseMicrophone(profile),
    drawerTexts(profile.id),
  ]);
  return (
    <>
      <PracticeClock ownerId={profile.id} defaultMinutes={defaultPracticeMinutes(profile.age_band)} />
      <Decoder
        explains={mode === "ia"}
        microphone={microphone && mode === "ia"}
        saved={saved}
        classics={journeyLevel(profile) === "c1" ? CLASSICS : []}
        notice={
          mode === "ia" ? (
            <>
              <p className="field-hint">
                Trae solo un trozo, no la canción o el capítulo entero. El texto y la explicación no se guardan: solo lo
                que guardes en tu cajón.
              </p>
              <PrivacyReminder />
            </>
          ) : (
            <p className="field-hint">
              {isRealProviderConfigured()
                ? "Para que Lemon explique tus textos, tu madre, padre o tutor tiene que dar el permiso 3 con el texto nuevo. Mientras tanto, mira cómo funciona con un ejemplo."
                : "La app está en modo demostración: Lemon no puede explicar textos. Mira cómo funciona con un ejemplo."}
            </p>
          )
        }
      />
    </>
  );
}
