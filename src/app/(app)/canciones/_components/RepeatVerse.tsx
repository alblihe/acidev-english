"use client";

import { useState } from "react";

import { Icon } from "@/components/Icon";
import { compareLine, type Comparison } from "@/lib/scenes/compare";
import type { Song } from "@/lib/songs/content";
import { MicButton } from "../../conversaciones/_components/MicButton";
import scenes from "../../expresiones/expresiones.module.css";
import { useVerseVoice } from "./SongPlayer";

/** «Repite un verso»: se oye despacio y se dice. Con micrófono, se comparan las palabras. No se guarda nada. */
export function RepeatVerse({
  song,
  naturalVoice,
  microphone,
}: {
  song: Pick<Song, "slug" | "lines">;
  naturalVoice: boolean;
  microphone: boolean;
}) {
  const voice = useVerseVoice(song, naturalVoice);
  // Los versos repetidos solo salen una vez.
  const verses = song.lines.flatMap(({ en }, i) => (song.lines.findIndex((line) => line.en === en) === i ? [i] : []));
  const [position, setPosition] = useState(0);
  const [check, setCheck] = useState<(Comparison & { said: string }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const index = verses[position];
  const { en, es } = song.lines[index];

  return (
    <>
      <p className={scenes.turnCount} role="status">
        Verso {position + 1} de {verses.length}
      </p>
      <div className={scenes.check} data-perfect={check?.perfect || undefined}>
        <p lang="en" className={scenes.english}>
          {check
            ? check.words.map(({ text, ok }, i) => (
                <span key={i}>
                  {ok ? text : <mark>{text}</mark>}{" "}
                </span>
              ))
            : en}
        </p>
        <p className={scenes.spanish}>{es}</p>
        <div role="status">
          {check && (
            <>
              <p>
                <strong>{check.perfect ? "¡Muy bien! Has dicho todo el verso." : "Casi: mira las palabras marcadas."}</strong>
              </p>
              <p>
                He entendido: <span lang="en">«{check.said}»</span>
              </p>
              {!check.perfect && (
                <p className="field-hint">El micrófono también se equivoca: si lo has dicho bien, sigue adelante.</p>
              )}
            </>
          )}
        </div>
      </div>
      {error && (
        <div role="alert" className="alert alert-error">
          {error}
        </div>
      )}
      <div className={scenes.actions}>
        {voice.canListen && (
          <button
            type="button"
            className="button button-secondary"
            onClick={() => (voice.playing ? voice.stop() : voice.play(index, index, true))}
          >
            <Icon name={voice.playing ? "stop" : "play"} size={18} />
            {voice.playing ? "Parar" : "Escuchar despacio"}
          </button>
        )}
        {microphone && (
          <MicButton
            key={index}
            disabled={false}
            onStart={() => {
              voice.stop();
              setCheck(null);
            }}
            onText={(text) => setCheck({ ...compareLine(en, text), said: text.trim() })}
            onError={setError}
          />
        )}
        <button
          type="button"
          className="button button-primary"
          onClick={() => {
            voice.stop();
            setCheck(null);
            setError(null);
            setPosition((position + 1) % verses.length);
          }}
        >
          {position + 1 === verses.length ? "Volver al primero" : "Siguiente verso"}
          <Icon name="arrow" size={18} />
        </button>
      </div>
      <p role="status" className={voice.notice ? "field-hint" : "visually-hidden"}>
        {voice.notice}
      </p>
      <p className="field-hint">
        {microphone
          ? "Puedes decirlo o cantarlo. Si usas el micrófono, tu voz se envía a OpenAI para pasarla a texto y la app no la guarda."
          : "Dilo o cántalo en voz alta. El micrófono no está disponible en esta cuenta."}{" "}
        No da puntos.
      </p>
    </>
  );
}
