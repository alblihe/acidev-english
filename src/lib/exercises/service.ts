import "server-only";

import { dailyReplyLimit } from "@/lib/accounts";
import { getActiveConsents } from "@/lib/admin/consents";
import type { Profile } from "@/lib/auth/session";
import { canShareLearnerProfile } from "@/lib/ai";
import { getUsageSummary, monthlyBudgetUsd } from "@/lib/ai/limits";
import { createStructuredResponse } from "@/lib/ai/openai";
import { TutorDeclinedError, type TutorUsage } from "@/lib/ai/types";
import { AI_EXERCISE_VERSIONS, permissionsFor } from "@/lib/consent";
import { countStudentMessages, getOwnedConversation, loadHistory } from "@/lib/conversations/service";
import { B1_EXERCISES } from "@/lib/levels/b1";
import { B1_2_EXERCISES } from "@/lib/levels/b1_2";
import { B1_3_EXERCISES } from "@/lib/levels/b1_3";
import { B2_EXERCISES } from "@/lib/levels/b2";
import { B2_2_EXERCISES } from "@/lib/levels/b2_2";
import { B2_3_EXERCISES } from "@/lib/levels/b2_3";
import { C1_EXERCISES } from "@/lib/levels/c1";
import { C2_EXERCISES } from "@/lib/levels/c2";
import { JOKES } from "@/lib/games/jokes";
import { GAME_SIZE, gameTopic, type Game } from "@/lib/games/arcade";
import type { Listening } from "@/lib/listening/content";
import { songTotal, type Song } from "@/lib/songs/content";
import type { JokeRound } from "@/lib/games/rounds";
import type { findPack } from "@/lib/levels/packs";
import { PRIMARIA_EXERCISES } from "@/lib/levels/primaria";
import { PRIMARIA_2_EXERCISES } from "@/lib/levels/primaria2";
import { PRIMARIA_3_EXERCISES } from "@/lib/levels/primaria3";
import { SECUNDARIA_EXERCISES } from "@/lib/levels/secundaria";
import { SECUNDARIA_2_EXERCISES } from "@/lib/levels/secundaria2";
import { SECUNDARIA_3_EXERCISES } from "@/lib/levels/secundaria3";
import type { Scene } from "@/lib/scenes/content";
import { SCENE_EXERCISES } from "@/lib/scenes/exercises";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  demoItems,
  exerciseInput,
  exerciseInstructions,
  exerciseSchema,
  MIN_STUDENT_MESSAGES,
  parseGeneratedItems,
  shuffle,
  TOPIC_MAX_LENGTH,
  type ExerciseItem,
  type ExerciseKind,
  type ExerciseSource,
  type RoundSize,
} from "./content";

/**
 * Rondas de retos (D-035). Escriben con la clave secreta, así que cada función
 * recibe el perfil ya comprobado y filtra siempre por su id (D-007).
 */

export type ExerciseResult = { ok: true; id: string } | { ok: false; error: string };

/** Salida máxima por ronda: unos 400 tokens por reto, con ejemplos y una explicación por opción. */
const MAX_OUTPUT_TOKENS: Record<RoundSize, number> = { 4: 2400, 8: 4400 };

/**
 * «ia»: Lemon prepara los retos. «demo»: retos fijos de ejemplo.
 * Un menor necesita el permiso 3 con el texto que menciona los ejercicios.
 */
export function exerciseMode(profile: Profile) {
  return aiMode(profile, AI_EXERCISE_VERSIONS);
}

/** «ia» si hay una IA conectada y, en un menor, su permiso 3 es de una de estas versiones. */
export async function aiMode(profile: Profile, versions: string[]): Promise<"ia" | "demo"> {
  if ((process.env.AI_PROVIDER?.trim() || "demo") !== "openai") return "demo";
  if (!permissionsFor(profile.age_band).includes("ia")) return "ia";
  const consents = await getActiveConsents(profile.id);
  return consents.some((consent) => consent.purpose === "ia" && versions.includes(consent.consent_text_version))
    ? "ia"
    : "demo";
}

export async function checkRoundLimits(profile: Profile, replies: number, usesAi: boolean): Promise<string | null> {
  const { repliesToday, costThisMonth } = await getUsageSummary(profile.id);
  const limit = dailyReplyLimit(profile);
  if (repliesToday + replies > limit) {
    return repliesToday >= limit
      ? `Hoy ya has practicado mucho: Lemon te ha respondido ${repliesToday} veces. ¡Mañana seguimos!`
      : "Te quedan pocas respuestas de Lemon hoy para una ronda de 8 retos. Prueba con 4.";
  }
  if (usesAi && costThisMonth >= monthlyBudgetUsd()) {
    return "Lemon ha llegado al límite de uso de este mes. Avisa a quien administra la app.";
  }
  return null;
}

async function generate(profile: Profile, source: ExerciseSource, size: RoundSize) {
  const level = (await canShareLearnerProfile(profile)) ? profile.english_level : null;
  const { data, usage } = await createStructuredResponse(profile.id, {
    instructions: exerciseInstructions({ source, size, ageBand: profile.age_band, level }),
    input: exerciseInput(source),
    schemaName: "exercises",
    schema: exerciseSchema(size),
    maxOutputTokens: MAX_OUTPUT_TOKENS[size],
  });
  return { items: parseGeneratedItems(data, size), usage };
}

function generationError(error: unknown) {
  console.error("Retos fallidos", error);
  return error instanceof TutorDeclinedError
    ? "Lemon no puede preparar retos con esto. Prueba con otro tema."
    : "Lemon no ha podido preparar los retos. Inténtalo de nuevo en un momento.";
}

async function saveRound(options: {
  profile: Profile;
  source: RoundView["source"];
  topic: string;
  conversationId: string | null;
  scene?: string;
  items: ExerciseItem[];
  provider: string;
  /** Sin uso si los retos ya venían escritos en la app: no cuentan para el límite diario. */
  usage?: TutorUsage;
  replies?: number;
}): Promise<string> {
  const { profile, source, topic, conversationId, scene, items, provider, usage, replies } = options;
  const admin = createAdminClient();

  // Primero el uso: si algo falla después, el gasto ya está contado.
  if (usage) {
    const { error: usageError } = await admin.from("ai_usage").insert({
      user_id: profile.id,
      conversation_id: conversationId,
      provider,
      model: usage.model,
      input_tokens: usage.inputTokens,
      output_tokens: usage.outputTokens,
      cost_usd: usage.costUsd,
      replies,
    });
    if (usageError) throw new Error(`No se ha podido registrar el uso: ${usageError.message}`);
  }

  const { data: round, error } = await admin
    .from("exercise_sets")
    .insert({
      user_id: profile.id,
      source,
      conversation_id: conversationId,
      scene,
      topic,
      provider,
      total: items.length,
    })
    .select("id")
    .single();
  if (error) throw new Error(`No se ha podido guardar la ronda: ${error.message}`);

  const { error: itemsError } = await admin.from("exercise_items").insert(
    items.map((item, i) => ({
      set_id: round.id,
      position: i + 1,
      kind: item.kind,
      context: item.context,
      prompt: item.prompt,
      options: item.options,
      correct_index: item.correctIndex,
      explanation: item.explanation,
      option_feedback: item.optionFeedback,
      hint: item.hint,
    })),
  );
  if (itemsError) {
    await admin.from("exercise_sets").delete().eq("id", round.id);
    throw new Error(`No se han podido guardar los retos: ${itemsError.message}`);
  }
  return round.id;
}

const DEMO_USAGE: TutorUsage = { model: "demo", inputTokens: 0, outputTokens: 0, costUsd: 0 };

/** «Practicar lo de hoy»: 4 retos sobre una conversación. */
export async function createConversationRound(profile: Profile, conversationId: string): Promise<ExerciseResult> {
  const conversation = await getOwnedConversation(conversationId, profile.id);
  if (!conversation) return { ok: false, error: "No encontramos esta conversación." };
  if ((await countStudentMessages(conversation.id)) < MIN_STUDENT_MESSAGES) {
    return {
      ok: false,
      error: `Habla un poco más con Lemon para poder practicar: hacen falta al menos ${MIN_STUDENT_MESSAGES} mensajes tuyos.`,
    };
  }

  const mode = await exerciseMode(profile);
  const limitError = await checkRoundLimits(profile, 1, mode === "ia");
  if (limitError) return { ok: false, error: limitError };

  let items: ExerciseItem[];
  let usage = DEMO_USAGE;
  if (mode === "ia") {
    try {
      const source: ExerciseSource = {
        type: "conversacion",
        topic: conversation.topic,
        transcript: await loadHistory(conversation.id),
      };
      ({ items, usage } = await generate(profile, source, 4));
    } catch (error) {
      return { ok: false, error: generationError(error) };
    }
  } else {
    items = demoItems(profile.age_band, profile.english_level);
  }

  const id = await saveRound({
    profile,
    source: "conversacion",
    topic: conversation.topic,
    conversationId: conversation.id,
    items,
    provider: mode === "ia" ? "openai" : "demo",
    usage,
    replies: 1,
  });
  return { ok: true, id };
}

/** Las frases de las dos últimas rondas del mismo tema, para que la nueva sea distinta. */
async function previousPrompts(userId: string, topic: string) {
  const { data, error } = await createAdminClient()
    .from("exercise_sets")
    .select("exercise_items(prompt)")
    .eq("user_id", userId)
    .eq("source", "tema")
    .eq("topic", topic)
    .order("created_at", { ascending: false })
    .limit(2);
  if (error) throw new Error(`No se han podido leer las rondas anteriores: ${error.message}`);
  return data.flatMap((round) => round.exercise_items.map((item) => item.prompt));
}

/** Las últimas rondas sobre un tema, para repasarlas o terminarlas. */
export async function listTopicRounds(userId: string) {
  const { data, error } = await createAdminClient()
    .from("exercise_sets")
    .select("id, topic, total, answered, correct, created_at")
    .eq("user_id", userId)
    .eq("source", "tema")
    .order("created_at", { ascending: false })
    .limit(5);
  if (error) throw new Error(`No se han podido leer las rondas: ${error.message}`);
  return data;
}

/** «Practicar un tema»: 4 u 8 retos sobre lo que se ve en clase. Solo con IA. */
export async function createTopicRound(profile: Profile, rawTopic: string, size: RoundSize): Promise<ExerciseResult> {
  const topic = rawTopic.trim().replace(/\s+/g, " ");
  if (!topic) return { ok: false, error: "Escribe qué quieres practicar." };
  if (topic.length > TOPIC_MAX_LENGTH) {
    return { ok: false, error: `Escríbelo más corto: como mucho ${TOPIC_MAX_LENGTH} caracteres.` };
  }
  if ((await exerciseMode(profile)) !== "ia") {
    return { ok: false, error: "Practicar un tema necesita que Lemon prepare los retos, y ahora no puede." };
  }

  const replies = size === 8 ? 2 : 1;
  const limitError = await checkRoundLimits(profile, replies, true);
  if (limitError) return { ok: false, error: limitError };

  let items: ExerciseItem[];
  let usage: TutorUsage;
  try {
    ({ items, usage } = await generate(profile, { type: "tema", topic, avoid: await previousPrompts(profile.id, topic) }, size));
  } catch (error) {
    return { ok: false, error: generationError(error) };
  }

  const id = await saveRound({
    profile,
    source: "tema",
    topic,
    conversationId: null,
    items,
    provider: "openai",
    usage,
    replies,
  });
  return { ok: true, id };
}

/** Los retos de una escena (D-040). */
export function startSceneRound(profile: Profile, scene: Scene) {
  return startWrittenRound(profile, "escena", scene.slug, scene.title, SCENE_EXERCISES[scene.slug]);
}

const LEVEL_EXERCISES: Record<string, ExerciseItem[]> = {
  ...PRIMARIA_EXERCISES,
  ...PRIMARIA_2_EXERCISES,
  ...PRIMARIA_3_EXERCISES,
  ...SECUNDARIA_EXERCISES,
  ...SECUNDARIA_2_EXERCISES,
  ...SECUNDARIA_3_EXERCISES,
  ...B1_EXERCISES,
  ...B1_2_EXERCISES,
  ...B1_3_EXERCISES,
  ...B2_EXERCISES,
  ...B2_2_EXERCISES,
  ...B2_3_EXERCISES,
  ...C1_EXERCISES,
  ...C2_EXERCISES,
};

/** Los retos de un nivel (D-041). */
export function startPackRound(profile: Profile, pack: NonNullable<ReturnType<typeof findPack>>) {
  return startWrittenRound(profile, "nivel", pack.slug, pack.topic, LEVEL_EXERCISES[pack.slug]);
}

/** Una ronda de «Entiende la broma» (D-043). */
export function startJokeRound(profile: Profile, round: JokeRound) {
  return startWrittenRound(profile, "juego", round.slug, round.title, JOKES[round.slug]);
}

/**
 * Guarda una partida de «Ordena la frase» o «Parejas». Los aciertos los cuenta
 * el navegador: aquí solo se comprueba que sean posibles. Como suman una vez al
 * día, hacer trampa no lleva muy lejos.
 */
export function saveGame(profile: Profile, game: Game, correct: number) {
  return recordGame(profile, game.slug, gameTopic(game), GAME_SIZE[game.kind], correct);
}

/** La práctica de una canción (D-044). Cuenta como un juego. */
export function saveSong(profile: Profile, song: Song, correct: number) {
  return recordGame(profile, song.slug, song.title, songTotal(song), correct);
}

async function recordGame(profile: Profile, slug: string, topic: string, total: number, correct: number) {
  if (!Number.isInteger(correct) || correct < 0 || correct > total) return false;
  const { error } = await createAdminClient().rpc("record_game", {
    p_user_id: profile.id,
    p_game: slug,
    p_topic: topic,
    p_total: total,
    p_correct: correct,
  });
  if (error) throw new Error(`No se ha podido guardar la partida: ${error.message}`);
  return true;
}

/** Un audio de Listening ya corregido en el servidor (D-045). */
export async function saveListening(profile: Profile, listening: Listening, correct: number, exam: boolean) {
  const { error } = await createAdminClient().rpc("record_listening", {
    p_user_id: profile.id,
    p_listening: listening.slug,
    p_topic: exam ? `${listening.title} (modo examen)` : listening.title,
    p_total: listening.questions.length,
    p_correct: correct,
  });
  if (error) throw new Error(`No se ha podido guardar el audio: ${error.message}`);
}

/** Una historia (D-065): se guarda como un audio de Listening, con su título. */
export async function saveStory(profile: Profile, story: { slug: string; title: string }, total: number, correct: number) {
  const { error } = await createAdminClient().rpc("record_listening", {
    p_user_id: profile.id,
    p_listening: story.slug,
    p_topic: `Historia: ${story.title}`,
    p_total: total,
    p_correct: correct,
  });
  if (error) throw new Error(`No se ha podido guardar la historia: ${error.message}`);
}

/** Retos ya escritos, sin IA ni límite diario. Si hay una ronda a medias, se sigue. */
async function startWrittenRound(
  profile: Profile,
  source: "escena" | "nivel" | "juego",
  slug: string,
  topic: string,
  items: ExerciseItem[],
): Promise<string> {
  const { data: open, error } = await createAdminClient()
    .from("exercise_sets")
    .select("id")
    .eq("user_id", profile.id)
    .eq("scene", slug)
    .is("completed_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`No se han podido leer las rondas: ${error.message}`);
  if (open) return open.id;

  return saveRound({
    profile,
    source,
    topic,
    conversationId: null,
    scene: slug,
    items: items.map((item) => shuffle(item)),
    provider: "app",
  });
}

export type WrittenResult = { best: number | null; total: number; open: boolean };

/** Por escena, grupo de retos de un nivel o ronda de un juego: el mejor resultado y si hay una ronda sin terminar. */
export async function getWrittenResults(userId: string, slug?: string): Promise<Map<string, WrittenResult>> {
  let query = createAdminClient()
    .from("exercise_sets")
    .select("scene, total, correct, completed_at")
    .eq("user_id", userId)
    .not("scene", "is", null)
    .order("created_at", { ascending: false });
  if (slug) query = query.eq("scene", slug);
  const { data, error } = await query;
  if (error) throw new Error(`No se han podido leer las rondas: ${error.message}`);

  const results = new Map<string, WrittenResult>();
  for (const round of data) {
    const result = results.get(round.scene!) ?? { best: null, total: round.total, open: false };
    if (round.completed_at) result.best = Math.max(result.best ?? 0, round.correct);
    else result.open = true;
    results.set(round.scene!, result);
  }
  return results;
}

// ---------------------------------------------------------------------------
// Lectura y respuestas
// ---------------------------------------------------------------------------

/** Lo que llega al navegador: la correcta y la explicación, solo si ya ha contestado. */
export type RoundItemView = {
  position: number;
  kind: ExerciseKind;
  context: string;
  prompt: string;
  options: string[];
  hint: string;
  result: { chosenIndex: number; correctIndex: number; explanation: string; feedback: string } | null;
};

export type RoundView = {
  id: string;
  source: "conversacion" | "tema" | "escena" | "nivel" | "juego";
  topic: string;
  conversationId: string | null;
  /** El slug de la escena, del grupo de retos de un nivel o de la ronda de un juego. */
  scene: string | null;
  isDemo: boolean;
  /** Los ha preparado la IA, no son retos escritos para la app (D-055). */
  isAi: boolean;
  total: number;
  items: RoundItemView[];
};

export async function getRound(roundId: string, userId: string): Promise<RoundView | null> {
  const admin = createAdminClient();
  const { data: round, error } = await admin
    .from("exercise_sets")
    .select("id, source, topic, conversation_id, scene, provider, total")
    .eq("id", roundId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error(`No se ha podido leer la ronda: ${error.message}`);
  if (!round) return null;

  const { data: items, error: itemsError } = await admin
    .from("exercise_items")
    .select("*")
    .eq("set_id", round.id)
    .order("position");
  if (itemsError) throw new Error(`No se han podido leer los retos: ${itemsError.message}`);
  // «Ordena la frase» y «Parejas» solo guardan el resultado.
  if (items.length === 0) return null;

  return {
    id: round.id,
    source: round.source as RoundView["source"],
    topic: round.topic,
    conversationId: round.conversation_id,
    scene: round.scene,
    isDemo: round.provider === "demo",
    isAi: round.provider !== "demo" && round.provider !== "app",
    total: round.total,
    items: items.map((item) => ({
      position: item.position,
      kind: item.kind as ExerciseKind,
      context: item.context,
      prompt: item.prompt,
      options: item.options,
      hint: item.hint,
      result:
        item.chosen_index === null
          ? null
          : {
              chosenIndex: item.chosen_index,
              correctIndex: item.correct_index,
              explanation: item.explanation,
              feedback: item.option_feedback[item.chosen_index] ?? "",
            },
    })),
  };
}

export type AnswerResult =
  | { ok: true; correct: boolean; correctIndex: number; explanation: string; feedback: string }
  | { ok: false; error: string };

/** Guarda la respuesta una sola vez: si ya había contestado, devuelve lo que eligió entonces. */
export async function answerItem(userId: string, roundId: string, position: number, choice: number): Promise<AnswerResult> {
  if (!Number.isInteger(position) || position < 1 || position > 8 || ![0, 1, 2].includes(choice)) {
    return { ok: false, error: "Elige una de las opciones." };
  }
  const admin = createAdminClient();
  const { data: round } = await admin
    .from("exercise_sets")
    .select("id")
    .eq("id", roundId)
    .eq("user_id", userId)
    .maybeSingle();
  if (!round) return { ok: false, error: "No encontramos estos retos." };

  await admin
    .from("exercise_items")
    .update({ chosen_index: choice, answered_at: new Date().toISOString() })
    .eq("set_id", round.id)
    .eq("position", position)
    .is("answered_at", null);

  const { data: items, error } = await admin
    .from("exercise_items")
    .select("position, chosen_index, correct_index, explanation, option_feedback")
    .eq("set_id", round.id);
  if (error) throw new Error(`No se han podido leer los retos: ${error.message}`);
  const item = items.find((row) => row.position === position);
  if (!item || item.chosen_index === null) return { ok: false, error: "No encontramos este reto." };

  const answered = items.filter((row) => row.chosen_index !== null);
  const correct = answered.filter((row) => row.chosen_index === row.correct_index).length;
  const { error: updateError } = await admin
    .from("exercise_sets")
    .update({
      answered: answered.length,
      correct,
      completed_at: answered.length === items.length ? new Date().toISOString() : null,
    })
    .eq("id", round.id);
  if (updateError) throw new Error(`No se ha podido guardar el resultado: ${updateError.message}`);

  return {
    ok: true,
    correct: item.chosen_index === item.correct_index,
    correctIndex: item.correct_index,
    explanation: item.explanation,
    feedback: item.option_feedback[item.chosen_index] ?? "",
  };
}
