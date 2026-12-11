"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

import { ListenButtons } from "@/components/ListenButtons";
import type { AgeBand } from "@/lib/accounts";
import {
  GOALS,
  levelLabel,
  levelsFor,
  SPANISH_HELP,
  type EnglishLevel,
  type LearningGoal,
  type SpanishHelp,
} from "@/lib/learning";
import { scoreTest, shouldStop, testKindFor, testQuestions, type TestResult } from "@/lib/level-test";
import { saveOnboarding, type OnboardingState } from "./actions";
import styles from "./page.module.css";

type Step = 1 | 2 | 3;

export function Onboarding({
  logo,
  ageBand,
  editing,
  initial,
}: {
  logo: ReactNode;
  ageBand: AgeBand | null;
  /** Ya lo completó: ahora lo está cambiando desde Ajustes. */
  editing: boolean;
  initial: { level: EnglishLevel | null; goals: string[]; spanishHelp: SpanishHelp };
}) {
  const [state, action, pending] = useActionState<OnboardingState, FormData>(saveOnboarding, {});
  const [step, setStep] = useState<Step>(1);
  const [testing, setTesting] = useState(false);
  const [level, setLevel] = useState<EnglishLevel | null>(initial.level);
  const [goals, setGoals] = useState<string[]>(initial.goals.length ? initial.goals : ["conversacion"]);
  const [spanishHelp, setSpanishHelp] = useState<SpanishHelp>(initial.spanishHelp);
  const [testAnswers, setTestAnswers] = useState<number[] | null>(null);
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Al cambiar de paso, el lector de pantalla empieza por el título nuevo.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, testing]);

  // Carga completa de la portada: el navegador guarda en memoria la que visitó
  // al entrar, que traía aquí, y con una navegación normal la reutilizaría.
  useEffect(() => {
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a propósito (D-032)
    if (state.saved) window.location.assign("/?aviso=perfil");
  }, [state.saved]);

  const levels = levelsFor(ageBand);
  const error = stepError ?? state.error;

  function next() {
    if (step === 1 && !level) {
      setStepError("Elige tu nivel de inglés o haz el test.");
      return;
    }
    if (step === 2 && goals.length === 0) {
      setStepError("Elige al menos un objetivo.");
      return;
    }
    setStepError(null);
    setStep((step + 1) as Step);
  }

  function back() {
    setStepError(null);
    setStep((step - 1) as Step);
  }

  function finishTest(answers: number[]) {
    const result = scoreTest(testKindFor(ageBand), answers);
    setTesting(false);
    if (!result) return;
    setTestAnswers(answers);
    setTestResult(result);
    setLevel(result.suggested);
    setStepError(null);
  }

  function toggleGoal(goal: LearningGoal) {
    setGoals((current) => (current.includes(goal) ? current.filter((item) => item !== goal) : [...current, goal]));
  }

  return (
    <>
      <header className={styles.top}>
        {logo}
        <span>{testing ? "Test de nivel" : `Paso ${step} de 3`}</span>
      </header>
      <div className={styles.progress} aria-hidden="true">
        <i style={{ width: `${step * 33.34}%` }} />
      </div>

      <main id="contenido" className={styles.card}>
        <div className={styles.guide}>
          <Image src="/mascota/lemon.png" alt="" width={70} height={69} />
          <span className="pixel-badge" data-tone="cyan">
            {testing ? "Test de nivel" : editing ? "Tu perfil" : "Configuración inicial"}
          </span>
        </div>

        {testing ? (
          <LevelTest
            ageBand={ageBand}
            headingRef={headingRef}
            onFinish={finishTest}
            onCancel={() => setTesting(false)}
          />
        ) : (
          <form action={action}>
            <input type="hidden" name="nivel" value={level ?? ""} />
            {goals.map((goal) => (
              <input key={goal} type="hidden" name="objetivos" value={goal} />
            ))}
            <input type="hidden" name="espanol" value={spanishHelp} />
            <input type="hidden" name="test" value={testAnswers ? JSON.stringify(testAnswers) : ""} />

            {step === 1 && (
              <>
                <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
                  {editing ? "Tu perfil de aprendizaje" : "Primero, cuéntanos sobre ti"}
                </h1>
                <p className={styles.intro}>
                  Lemon adaptará sus respuestas a tu nivel. Puedes cambiarlo cuando quieras en Ajustes.
                </p>
                {testResult && (
                  <div role="status" className={`alert alert-success ${styles.result}`}>
                    Según el test, tu nivel parece <strong>{levelLabel(testResult.suggested)}</strong>. Has
                    acertado {testResult.correct} de {testResult.answered}. Lo hemos marcado; si crees que es otro,
                    elígelo.
                  </div>
                )}
                <fieldset className={styles.fieldset}>
                  <legend>¿Cuál es tu nivel de inglés?</legend>
                  <div className={`${styles.options} ${styles.levels}`}>
                    {levels.map((item) => (
                      <label key={item.value} className={styles.option}>
                        <input
                          type="radio"
                          name="nivel-opcion"
                          checked={level === item.value}
                          onChange={() => setLevel(item.value)}
                        />
                        <span>
                          {item.label}
                          <small>{item.detail}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <button type="button" className="button button-secondary" onClick={() => setTesting(true)}>
                  {testResult ? "Repetir el test" : "No lo sé: hacer un test corto"}
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
                  ¿Qué quieres conseguir?
                </h1>
                <p className={styles.intro}>Elige uno o varios objetivos. Lemon los tendrá en cuenta.</p>
                <fieldset className={styles.fieldset}>
                  <legend>Mis objetivos</legend>
                  <div className={`${styles.options} ${styles.two}`}>
                    {GOALS.map((goal) => (
                      <label key={goal.value} className={styles.option}>
                        <input
                          type="checkbox"
                          checked={goals.includes(goal.value)}
                          onChange={() => toggleGoal(goal.value)}
                        />
                        <span>{goal.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            {step === 3 && (
              <>
                <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
                  ¿Cuánto español quieres?
                </h1>
                <p className={styles.intro}>
                  Las actividades serán en inglés, pero Lemon puede ayudarte en español.
                </p>
                <fieldset className={styles.fieldset}>
                  <legend>Explicaciones en español</legend>
                  <div className={`${styles.options} ${styles.three}`}>
                    {SPANISH_HELP.map((option) => (
                      <label key={option.value} className={styles.option}>
                        <input
                          type="radio"
                          name="espanol-opcion"
                          checked={spanishHelp === option.value}
                          onChange={() => setSpanishHelp(option.value)}
                        />
                        <span>
                          {option.label}
                          <small>{option.detail}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className={styles.summary}>
                  <strong>{editing ? "Revisa tus cambios" : "Tu aventura está lista"}</strong>
                  <span>
                    {levelLabel(level)} · {goals.length} {goals.length === 1 ? "objetivo" : "objetivos"}
                  </span>
                </div>
              </>
            )}

            {error && (
              <div role="alert" className={`alert alert-error ${styles.result}`}>
                {error}
              </div>
            )}

            <footer className={styles.footer}>
              {step > 1 ? (
                <button type="button" className="button button-secondary" onClick={back}>
                  Atrás
                </button>
              ) : editing ? (
                <Link href="/ajustes" className="button button-secondary">
                  Cancelar
                </Link>
              ) : (
                <span />
              )}
              {/* Claves distintas: si React reutilizara el botón, el clic de «Continuar»
                  del paso 2 acabaría enviando el formulario al convertirse en «submit». */}
              {step < 3 ? (
                <button key="continuar" type="button" className="button button-primary" onClick={next}>
                  Continuar
                </button>
              ) : (
                <button key="enviar" type="submit" className="button button-primary" disabled={pending || state.saved}>
                  {pending ? "Guardando…" : editing ? "Guardar cambios" : "Empezar a aprender"}
                </button>
              )}
            </footer>
          </form>
        )}
      </main>
    </>
  );
}

function LevelTest({
  ageBand,
  headingRef,
  onFinish,
  onCancel,
}: {
  ageBand: AgeBand | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onFinish: (answers: number[]) => void;
  onCancel: () => void;
}) {
  const kind = testKindFor(ageBand);
  const questions = testQuestions(kind);
  const [answers, setAnswers] = useState<number[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const index = answers.length;
  const question = questions[index];

  useEffect(() => {
    headingRef.current?.focus();
  }, [index, headingRef]);

  function nextQuestion() {
    if (choice === null) return;
    const updated = [...answers, choice];
    setChoice(null);
    if (shouldStop(kind, updated)) onFinish(updated);
    else setAnswers(updated);
  }

  return (
    <div>
      <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
        Pregunta {index + 1} de {questions.length}
      </h1>
      {index === 0 && (
        <p className={styles.intro}>
          {kind === "corto"
            ? "Son 5 preguntas. Pulsa «Escuchar» y elige el dibujo."
            : "Como mucho son 10 preguntas, cada vez un poco más difíciles. Si no sabes una, elige la que te parezca."}
        </p>
      )}
      <fieldset className={styles.fieldset}>
        <legend className={styles.question}>{question.prompt}</legend>
        {question.english && (
          <div className={styles.english}>
            <p lang="en">{question.english}</p>
            <ListenButtons text={question.english} className={styles.listen} />
          </div>
        )}
        <div className={`${styles.options} ${styles.three} ${kind === "corto" ? styles.pictures : ""}`}>
          {question.options.map((option, i) => (
            <label key={`${index}-${i}`} className={styles.option}>
              <input type="radio" name={`pregunta-${index}`} checked={choice === i} onChange={() => setChoice(i)} />
              <span lang={kind === "corto" ? undefined : question.english ? "en" : undefined}>{option.text}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <footer className={styles.footer}>
        <button type="button" className="button button-secondary" onClick={onCancel}>
          Salir del test
        </button>
        <button type="button" className="button button-primary" disabled={choice === null} onClick={nextQuestion}>
          {index + 1 === questions.length ? "Terminar" : "Siguiente"}
        </button>
      </footer>
    </div>
  );
}
