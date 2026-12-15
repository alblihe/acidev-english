"use client";

import { useActionState, useState } from "react";

import { FormError } from "@/components/forms/FormError";
import { Icon } from "@/components/Icon";
import { ROUND_SIZES, TOPIC_MAX_LENGTH, type RoundSize } from "@/lib/exercises/content";
import { startTopicPracticeAction, type PracticeState } from "../actions";
import styles from "../practicar.module.css";

const SIZE_TEXT: Record<RoundSize, { label: string; detail: string }> = {
  4: { label: "4 retos", detail: "Un repaso rápido" },
  8: { label: "8 retos", detail: "Para preparar un examen" },
};

const splitTopics = (value: string) =>
  value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

/** Uno o varios temas, escritos o elegidos de las ideas, y cuántos retos. */
export function TopicForm({ ideas, initialTopic = "" }: { ideas: string[]; initialTopic?: string }) {
  const [state, action, pending] = useActionState<PracticeState, FormData>(startTopicPracticeAction, {});
  const [topic, setTopic] = useState(initialTopic);
  const [size, setSize] = useState<RoundSize>(4);
  const chosen = splitTopics(topic);

  function toggleIdea(idea: string) {
    const next = chosen.includes(idea) ? chosen.filter((item) => item !== idea) : [...chosen, idea];
    setTopic(next.join(", "));
  }

  return (
    <form action={action}>
      <FormError message={state.error} state={state} />
      <div className="field">
        <label htmlFor="tema">¿Qué quieres practicar?</label>
        <p id="tema-ayuda" className="field-hint">
          Escribe lo que estás viendo en clase. Puedes poner varios temas separados por comas.
        </p>
        <input
          id="tema"
          name="tema"
          className="input"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          maxLength={TOPIC_MAX_LENGTH}
          aria-describedby="tema-ayuda"
          placeholder="Por ejemplo: present perfect, verbos irregulares"
          autoComplete="off"
          required
        />
      </div>

      <fieldset className={styles.group}>
        <legend>O elige de aquí</legend>
        <div className={styles.ideas}>
          {ideas.map((idea) => {
            const selected = chosen.includes(idea);
            return (
              <button
                key={idea}
                type="button"
                lang="en"
                className="button button-secondary button-small"
                aria-pressed={selected}
                disabled={!selected && [...chosen, idea].join(", ").length > TOPIC_MAX_LENGTH}
                onClick={() => toggleIdea(idea)}
              >
                <Icon name={selected ? "check" : "plus"} size={18} />
                {idea}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend>¿Cuántos retos?</legend>
        <div className={styles.sizes}>
          {ROUND_SIZES.map((value) => (
            <label key={value} className={styles.option}>
              <input type="radio" name="retos" value={value} checked={size === value} onChange={() => setSize(value)} />
              <span>
                {SIZE_TEXT[value].label}
                <small>{SIZE_TEXT[value].detail}</small>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button type="submit" className="button button-primary" disabled={pending}>
        <Icon name="spark" size={18} />
        {pending ? "Lemon está preparando los retos…" : "Preparar los retos"}
      </button>
    </form>
  );
}
