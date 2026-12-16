"use client";

import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";

import { Avatar } from "@/components/Avatar";
import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { MissingVoiceHint } from "@/components/ListenButtons";
import { startClockOnPractice } from "@/lib/practice-clock";
import { compareLine, firstLetters, type Comparison } from "@/lib/scenes/compare";
import type { Scene } from "@/lib/scenes/content";
import { MicButton } from "../../conversaciones/_components/MicButton";
import styles from "../expresiones.module.css";
import { Highlighted } from "./ScenePlayer";
import { useSceneAudio } from "./useSceneAudio";

type Mode = "leyendo" | "memoria";
/** Cómo ha ido cada frase del alumno: lo comparado, o null si la ha dicho sin comprobar. */
type Results = Record<number, Comparison | null>;
type Check = Comparison & { said: string; spoken: boolean };

const MODES: { value: Mode; label: string; detail: string }[] = [
  { value: "leyendo", label: "Leyendo", detail: "Ves tu frase en inglés" },
  { value: "memoria", label: "De memoria", detail: "Solo ves la traducción, con pistas si las pides" },
];

/**
 * Interpretar a un personaje de la escena (D-042): el otro habla y el alumno
 * dice o escribe sus frases. No se guarda nada y no hay nota de pronunciación.
 */
export function RolePlay({
  scene,
  names,
  naturalVoice,
  microphone,
}: {
  scene: Pick<Scene, "slug" | "cast" | "lines" | "expressions">;
  names: [string, string];
  naturalVoice: boolean;
  microphone: boolean;
}) {
  const audio = useSceneAudio(scene, naturalVoice);
  const [role, setRole] = useState<0 | 1>(0);
  const [mode, setMode] = useState<Mode>("leyendo");
  /** La frase que toca. null: todavía eligiendo. Al pasar de la última, el resultado. */
  const [turn, setTurn] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<0 | 1 | 2>(0);
  const [check, setCheck] = useState<Check | null>(null);
  const [results, setResults] = useState<Results>({});
  const [error, setError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const { lines } = scene;
  const mine = lines.flatMap(([speaker], index) => (speaker === role ? [index] : []));
  const done = turn !== null && turn >= lines.length;

  // Al cambiar de frase o comprobarla, el foco va al título nuevo.
  const phase = `${turn}-${check ? "comprobada" : ""}`;
  const firstPhase = useRef(phase);
  useEffect(() => {
    if (firstPhase.current === phase) return;
    firstPhase.current = "";
    headingRef.current?.focus();
  }, [phase]);

  /** Va a la siguiente frase del alumno. Mientras, suenan las del otro personaje. */
  function goOn(from: number) {
    let next = from;
    while (next < lines.length && lines[next][0] !== role) next++;
    setTurn(next);
    setDraft("");
    setHint(0);
    setCheck(null);
    setError(null);
    if (next > from && audio.canListen) void audio.play(from, next - 1);
    else audio.stop();
  }

  function start() {
    startClockOnPractice();
    setResults({});
    goOn(0);
  }

  function choose() {
    audio.stop();
    setTurn(null);
    setCheck(null);
  }

  function verify(said: string, spoken: boolean) {
    if (turn === null) return;
    if (!said.trim()) {
      setError(microphone ? "Di o escribe tu frase antes de comprobarla." : "Escribe tu frase antes de comprobarla.");
      return;
    }
    const comparison = compareLine(lines[turn][1], said);
    setError(null);
    setCheck({ ...comparison, said: said.trim(), spoken });
    setResults({ ...results, [turn]: comparison });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    audio.stop();
    verify(draft, false);
  }

  function skipCheck() {
    if (turn === null) return;
    setResults({ ...results, [turn]: null });
    goOn(turn + 1);
  }

  if (turn === null) {
    return (
      <section className={styles.card} aria-labelledby="elegir">
        <h2 id="elegir" ref={headingRef} tabIndex={-1}>
          ¿Quién quieres ser?
        </h2>
        <fieldset className={styles.choices}>
          <legend className="visually-hidden">Personaje</legend>
          {([0, 1] as const).map((speaker) => (
            <label key={speaker} className={styles.choice}>
              <input type="radio" name="personaje" checked={role === speaker} onChange={() => setRole(speaker)} />
              <Avatar id={scene.cast[speaker]} size={56} />
              <span>
                <strong>{names[speaker]}</strong>
                <small>
                  {lines.filter(([who]) => who === speaker).length} frases{speaker === 0 && ", empieza la escena"}
                </small>
              </span>
            </label>
          ))}
        </fieldset>
        <h2>¿Cómo?</h2>
        <fieldset className={styles.choices}>
          <legend className="visually-hidden">Cómo quieres hacerlo</legend>
          {MODES.map(({ value, label, detail }) => (
            <label key={value} className={styles.choice}>
              <input type="radio" name="modo" checked={mode === value} onChange={() => setMode(value)} />
              <span>
                <strong>{label}</strong>
                <small>{detail}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <div className={styles.actions}>
          <button type="button" className="button button-primary" onClick={start}>
            <Icon name="play" size={18} />
            Empezar
          </button>
        </div>
        {audio.missingVoice && <MissingVoiceHint />}
        <p className="field-hint">
          {microphone
            ? "Puedes hablar o escribir. Si hablas, tu voz se envía a OpenAI para pasarla a texto y la app no la guarda. La app compara las palabras, no tu pronunciación."
            : "Puedes escribir tus frases o decirlas en voz alta. El micrófono no está disponible en esta cuenta."}{" "}
          No da puntos ni gasta respuestas de Lemon.
        </p>
      </section>
    );
  }

  const expressions = scene.expressions.map(({ text }) => text);
  const shown = lines.slice(0, turn);
  const line = lines[turn];
  // Con la frase comprobada, se ve entera aunque sea de memoria.
  const visible = mode === "leyendo" || hint === 2;

  return (
    <>
      {shown.length > 0 && (
        <section className={styles.card} aria-label="La escena hasta ahora">
          <ol className={`${styles.lines} ${styles.linesFirst}`} aria-label="Diálogo">
            {shown.map(([speaker, english, spanish], index) => {
              const active = audio.playing?.index === index;
              return (
                <li key={index} data-speaker={speaker} data-active={active || undefined}>
                  <Avatar id={scene.cast[speaker]} size={56} />
                  <div className={styles.bubble}>
                    <p className={styles.speaker}>
                      {names[speaker]}
                      {speaker === role && " (tú)"}
                    </p>
                    <p lang="en" className={styles.english}>
                      <Highlighted text={english} expressions={expressions} />
                    </p>
                    <p className={styles.spanish}>{spanish}</p>
                  </div>
                  {audio.canListen && (
                    <button
                      type="button"
                      className={styles.lineButton}
                      aria-label={active ? "Parar" : `Escuchar: ${english}`}
                      onClick={() => (active ? audio.stop() : audio.play(index, index))}
                    >
                      <Icon name={active ? "stop" : "play"} size={20} />
                    </button>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}
      <p role="status" className={audio.notice ? "field-hint" : "visually-hidden"}>
        {audio.notice}
      </p>

      {done ? (
        <RoleResult
          headingRef={headingRef}
          lines={mine.map((index) => ({ text: lines[index][1], result: results[index] ?? null }))}
          onRepeat={start}
          onChange={choose}
        />
      ) : (
        <section className={`${styles.card} ${styles.turn}`} aria-labelledby="turno">
          <p className={styles.turnCount}>
            Tu frase {mine.indexOf(turn) + 1} de {mine.length} · {names[role]}
          </p>
          <h2 id="turno" ref={headingRef} tabIndex={-1}>
            {!check ? "Te toca" : check.perfect ? "¡Muy bien! Has dicho toda la frase" : "Casi: mira las palabras marcadas"}
          </h2>

          {check ? (
            <div className={styles.check} data-perfect={check.perfect || undefined}>
              <p lang="en" className={styles.english}>
                {check.words.map(({ text, ok }, index) => (
                  <span key={index}>
                    {ok ? text : <mark>{text}</mark>}{" "}
                  </span>
                ))}
              </p>
              <p>
                {check.spoken ? "He entendido" : "Has escrito"}: <span lang="en">«{check.said}»</span>
              </p>
              {check.words.some(({ ok }) => !ok) && (
                <p>
                  Faltan o han cambiado:{" "}
                  <strong lang="en">
                    {check.words
                      .filter(({ ok }) => !ok)
                      .map(({ text }) => text.replace(/[.,?!:]+$/, ""))
                      .join(", ")}
                  </strong>
                </p>
              )}
              {check.extra.length > 0 && (
                <p>
                  No están en la frase: <strong lang="en">{check.extra.join(", ")}</strong>
                </p>
              )}
              {check.spoken && !check.perfect && (
                <p className="field-hint">El micrófono también se equivoca: si lo has dicho bien, sigue adelante.</p>
              )}
              <div className={styles.actions}>
                <button type="button" className="button button-primary" onClick={() => goOn(turn + 1)}>
                  Seguir
                  <Icon name="arrow" size={18} />
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setCheck(null);
                    setDraft("");
                  }}
                >
                  <Icon name="refresh" size={18} />
                  Repetir la frase
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className={styles.english} lang={visible ? "en" : undefined}>
                {visible ? <Highlighted text={line[1]} expressions={expressions} /> : line[2]}
              </p>
              {visible && <p className={styles.spanish}>{line[2]}</p>}
              {hint === 1 && (
                <p>
                  Pista: <strong lang="en">{firstLetters(line[1])}</strong>
                </p>
              )}
              <div className={styles.links}>
                {visible && audio.canListen && (
                  <button type="button" className="link-button" onClick={() => audio.play(turn, turn)}>
                    Escuchar mi frase
                  </button>
                )}
                {!visible && (
                  <button type="button" className="link-button" onClick={() => setHint(hint === 0 ? 1 : 2)}>
                    {hint === 0 ? "Dame una pista" : "Ver la frase"}
                  </button>
                )}
              </div>
              <form onSubmit={submit} noValidate>
                <FormError message={error ?? undefined} state={error} />
                <div className="field">
                  <label htmlFor="tu-frase">Tu frase en inglés</label>
                  <input
                    id="tu-frase"
                    className="input"
                    lang="en"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    maxLength={300}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                </div>
                <div className={styles.actions}>
                  {microphone && (
                    <MicButton
                      key={turn}
                      disabled={false}
                      onStart={audio.stop}
                      onText={(text) => verify(text, true)}
                      onError={setError}
                    />
                  )}
                  <button type="submit" className="button button-primary">
                    Comprobar
                  </button>
                  <button type="button" className="button button-secondary" onClick={skipCheck}>
                    Ya la he dicho
                  </button>
                </div>
                <p className="field-hint">«Ya la he dicho» sigue adelante sin comprobar la frase.</p>
              </form>
            </>
          )}
        </section>
      )}
    </>
  );
}

/** El final: qué frases han salido y cuáles conviene repasar. */
function RoleResult({
  headingRef,
  lines,
  onRepeat,
  onChange,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  lines: { text: string; result: Comparison | null }[];
  onRepeat: () => void;
  onChange: () => void;
}) {
  const review = lines.filter(({ result }) => result && !result.perfect).length;
  const perfect = lines.filter(({ result }) => result?.perfect).length;
  const summary =
    perfect === lines.length
      ? "Has dicho bien todas tus frases."
      : review > 0
        ? `${review === 1 ? "Hay una frase" : `Hay ${review} frases`} para repasar.`
        : "Has llegado hasta el final.";
  return (
    <section className={`${styles.card} ${styles.turn}`} aria-labelledby="final">
      <h2 id="final" ref={headingRef} tabIndex={-1}>
        ¡Escena terminada!
      </h2>
      <p>{summary}</p>
      <ul className={styles.review} aria-label="Tus frases">
        {lines.map(({ text, result }, index) => (
          <li key={index} data-state={result ? (result.perfect ? "bien" : "repasar") : "sin"}>
            <span lang="en">{text}</span>
            <strong>{result ? (result.perfect ? "Bien" : "Para repasar") : "Sin comprobar"}</strong>
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <button type="button" className="button button-primary" onClick={onRepeat}>
          <Icon name="refresh" size={18} />
          Repetir la escena
        </button>
        <button type="button" className="button button-secondary" onClick={onChange}>
          Cambiar de personaje o de modo
        </button>
      </div>
    </section>
  );
}
