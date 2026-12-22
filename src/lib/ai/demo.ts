import { demoGoalsDone, getMission } from "@/lib/missions/content";
import type { TutorChunk, TutorProvider, TutorRequest } from "./types";

/**
 * Tutor de demostración (D-020): respuestas de ejemplo escritas a mano.
 * No usa ninguna IA, no envía datos fuera de la app y no cuesta dinero.
 * La interfaz muestra siempre que está en modo demostración.
 */

const FOLLOW_UPS = [
  "Nice! Can you tell me a little more? Try to use a full sentence.",
  "Good job. Now a question for you: what do you like most about it?",
  "Great! Here is a useful word: \"favourite\" (favorito). Can you use it in a sentence?",
  "Well done. Let's try the past: what did you do yesterday?",
  "Cool! Tip: in English, questions often start with \"Do you…?\". Can you ask me something?",
];

/** Misión (D-062): abre la escena y luego propone el primer objetivo que falte. */
function demoMissionText(request: TutorRequest): string | null {
  const mission = request.mission && getMission(request.mission.slug);
  if (!mission) return null;
  if (request.kind === "inicio") return mission.opener;
  if (request.kind !== "mensaje") return null;
  const said = request.history.filter((turn) => turn.role === "alumno").map((turn) => turn.content).join(" ");
  const done = demoGoalsDone(mission, said);
  const next = mission.goals.find((_, i) => !done[i]);
  return next
    ? `Okay! Now try this: ${next.en.charAt(0).toLowerCase()}${next.en.slice(1)}.`
    : "Great job! You did everything. Now you can finish the mission to see your result.";
}

function demoText(request: TutorRequest): string {
  const studentTurns = request.history.filter((turn) => turn.role === "alumno").length;
  const missionText = demoMissionText(request);
  if (missionText) return missionText;

  switch (request.kind) {
    case "inicio":
      return `Hi! I'm Lemon, your English tutor. Today we are going to talk about "${request.topic}". To start: how are you today?`;
    case "explicacion":
      return "Te lo explico en español: Lemon te ha hecho una pregunta sencilla para que sigas hablando. Contesta con una frase completa, aunque sea corta, por ejemplo: «I like it because it is fun». (Modo demostración: con la IA real, la explicación será sobre su último mensaje).";
    case "repaso":
      return "Quick review! Hoy has practicado frases completas y preguntas con «Do you…?». Recuerda: «I like…» = me gusta…, «What did you do?» = ¿qué hiciste? (Modo demostración: con la IA real, el repaso usará tus propias frases).";
    case "mensaje":
      return FOLLOW_UPS[(studentTurns - 1 + FOLLOW_UPS.length) % FOLLOW_UPS.length];
  }
}

const WORD_DELAY_MS = 12;

export const demoTutor: TutorProvider = {
  id: "demo",
  isDemo: true,
  async *reply(request, signal): AsyncIterable<TutorChunk> {
    const words = demoText(request).split(/(?<= )/);
    for (const word of words) {
      if (signal?.aborted) return;
      await new Promise((resolve) => setTimeout(resolve, WORD_DELAY_MS));
      yield { type: "text", text: word };
    }
    yield {
      type: "done",
      usage: { model: "demo", inputTokens: 0, outputTokens: 0, costUsd: 0 },
    };
  },
};
