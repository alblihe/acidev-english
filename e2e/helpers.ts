import { expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

import type { Database } from "../src/lib/supabase/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secretKey = process.env.SUPABASE_SECRET_KEY!;
const domain = process.env.ACCOUNT_EMAIL_DOMAIN!;

if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url ?? "")) {
  throw new Error("Las pruebas e2e solo se ejecutan contra Supabase en local.");
}

const admin = createClient<Database>(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export type TestAccount = { id: string; username: string; password: string };

const created: string[] = [];

/** Crea un alumno de prueba con una contraseña temporal. Con guardianId, menor de 14. */
export async function createTestStudent(
  options: {
    active?: boolean;
    mustChangePassword?: boolean;
    guardianId?: string;
    ageBand?: "6_9" | "10_13" | "14_17" | "18_mas";
    /** Por defecto ya ha completado el perfil inicial, para no pasar por él en cada prueba. */
    onboarded?: boolean;
    /** Versión del permiso 1. */
    consentVersion?: string;
    /** Arcade activado por el tutor (D-053). */
    arcade?: boolean;
  } = {},
): Promise<TestAccount> {
  const username = `prueba_e2e_${randomBytes(3).toString("hex")}`;
  const password = `Temporal${randomBytes(4).toString("hex")}7`;

  const { data, error } = await admin.auth.admin.createUser({
    email: `${username}@${domain}`,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  created.push(data.user.id);

  const { error: rpcError } = await admin.rpc("admin_create_profile", {
    p_user_id: data.user.id,
    p_username: username,
    p_role: "alumno",
    p_age_band: options.ageBand === "6_9" ? "6_9" : options.guardianId ? "10_13" : (options.ageBand ?? "14_17"),
    p_granted_by: options.guardianId,
    p_consent_text_version: options.guardianId && (options.consentVersion ?? "prueba"),
  });
  if (rpcError) throw rpcError;

  await admin
    .from("profiles")
    .update({
      active: options.active ?? true,
      must_change_password: options.mustChangePassword ?? true,
      onboarded_at: options.onboarded === false ? null : new Date().toISOString(),
      arcade_enabled: options.arcade ?? false,
    })
    .eq("id", data.user.id);

  return { id: data.user.id, username, password };
}

/** Crea un administrador de prueba (entra con su usuario, como un alumno). */
export async function createTestAdmin(): Promise<TestAccount> {
  const username = `prueba_e2e_adm_${randomBytes(2).toString("hex")}`;
  const password = `Admin${randomBytes(4).toString("hex")}7x`;

  const { data, error } = await admin.auth.admin.createUser({
    email: `${username}@${domain}`,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  created.push(data.user.id);

  const { error: rpcError } = await admin.rpc("admin_create_profile", {
    p_user_id: data.user.id,
    p_username: username,
    p_role: "admin",
    p_age_band: "18_mas",
  });
  if (rpcError) throw rpcError;
  await admin.from("profiles").update({ must_change_password: false }).eq("id", data.user.id);

  return { id: data.user.id, username, password };
}

/** Nombre de usuario de prueba nuevo, para cuentas que crea el propio panel. */
export function testUsername(prefix = "prueba_e2e_") {
  return `${prefix}${randomBytes(3).toString("hex")}`;
}

export async function getProfileByUsername(username: string) {
  const { data } = await admin.from("profiles").select("*").eq("username", username).maybeSingle();
  return data;
}

/** Falla si algún elemento obliga a desplazarse en horizontal. */
export async function expectNoHorizontalScroll(page: Page) {
  const offenders = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= viewport) return [];
    return [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > viewport + 0.01)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return `${el.tagName.toLowerCase()}.${String(el.className)} (${r.left.toFixed(0)}–${r.right.toFixed(0)})`;
      })
      .slice(0, 10);
  });
  expect(offenders, "elementos que se salen por la derecha").toEqual([]);
}

/** El aviso de la app (Next.js añade su propio role="alert" vacío). */
export function appAlert(page: Page) {
  return page.locator(".alert[role=alert]");
}

/** Cifras de uso de una persona, para comprobar los límites. */
export async function countUsage(userId: string) {
  const { count } = await admin
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  return count ?? 0;
}

/** Caracteres leídos con la voz natural. */
export async function getVoiceUsage(userId: string) {
  const { data } = await admin.from("voice_usage").select("voice, characters").eq("user_id", userId);
  return data ?? [];
}

export async function addVoiceUsage(userId: string, characters: number, voice = "prueba") {
  const { error } = await admin
    .from("voice_usage")
    .insert({ user_id: userId, provider: "prueba", voice, characters });
  if (error) throw error;
}

/** Todo lo que queda unido a una cuenta. Vacío tras borrarla. */
export async function countLinkedRows(userId: string) {
  const count = async (table: "ai_usage" | "voice_usage" | "transcription_usage" | "conversations") =>
    (await admin.from(table).select("id", { count: "exact", head: true }).eq("user_id", userId)).count;
  const { data: auth } = await admin.auth.admin.getUserById(userId);
  return {
    account: auth.user ? 1 : 0,
    conversations: await count("conversations"),
    usage: (await count("ai_usage"))! + (await count("voice_usage"))! + (await count("transcription_usage"))!,
    consents: (await admin.from("guardian_consents").select("id").eq("student_id", userId)).data?.length,
  };
}

/** Uso de la voz por nombre de voz, aunque ya no tenga dueño. Lo borra al leerlo. */
export async function takeVoiceUsageByVoice(voice: string) {
  const { data } = await admin.from("voice_usage").delete().eq("voice", voice).select("user_id, characters");
  return data ?? [];
}

export async function getConsents(studentId: string) {
  const { data } = await admin
    .from("guardian_consents")
    .select("purpose, consent_text_version, revoked_at")
    .eq("student_id", studentId)
    .order("id");
  return (data ?? []).map((row) => `${row.purpose} ${row.consent_text_version} ${row.revoked_at ? "retirado" : "vigente"}`);
}

/** Hace que toque el repaso en todas las conversaciones de una persona. */
export async function makeReviewDue(userId: string) {
  const { error } = await admin.from("conversations").update({ next_review_at: 1 }).eq("user_id", userId);
  if (error) throw error;
}

export async function getConversations(userId: string) {
  const { data } = await admin.from("conversations").select("*").eq("user_id", userId);
  return data ?? [];
}

export async function getTutorMessageIds(conversationId: string) {
  const { data } = await admin
    .from("messages")
    .select("id")
    .eq("conversation_id", conversationId)
    .eq("role", "tutor");
  return (data ?? []).map((row) => row.id);
}

/** Quita el aviso de lectura, como en las conversaciones anteriores a él. */
export async function removeReaderNotice(userId: string) {
  const { error } = await admin.from("conversations").update({ tutor_can_read: false }).eq("user_id", userId);
  if (error) throw error;
}

/** Respuestas de ayer a mediodía, en los minutos indicados. */
export async function addUsageYesterday(userId: string, minutes: number[], costUsd: number) {
  const noon = new Date();
  noon.setUTCDate(noon.getUTCDate() - 1);
  noon.setUTCHours(12, 0, 0, 0);
  const { error } = await admin.from("ai_usage").insert(
    minutes.map((minute) => ({
      user_id: userId,
      provider: "prueba",
      model: "prueba",
      cost_usd: costUsd,
      created_at: new Date(noon.getTime() + minute * 60_000).toISOString(),
    })),
  );
  if (error) throw error;
}

/** Simula que una persona ya ha agotado sus respuestas de hoy. */
export async function fillDailyUsage(userId: string, replies: number) {
  const rows = Array.from({ length: replies }, () => ({
    user_id: userId,
    provider: "demo",
    model: "demo",
  }));
  const { error } = await admin.from("ai_usage").insert(rows);
  if (error) throw error;
}

/** Como si el avatar ya hubiera saludado: su ventana taparía Inicio en cada prueba. */
export async function skipGreeting(page: Page) {
  await page.addInitScript(() => {
    const getItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      return key.startsWith("saludo:") ? "1" : getItem.call(this, key);
    };
  });
}

export async function login(page: Page, username: string, password: string, { greeting = false } = {}) {
  if (!greeting) await skipGreeting(page);
  await page.goto("/acceso");
  await page.getByLabel("Usuario").fill(username);
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
}

/** Borra las cuentas creadas por las pruebas, también las creadas desde el panel. */
export async function deleteTestAccounts() {
  const { data } = await admin
    .from("profiles")
    .select("id, role")
    .like("username", "prueba\\_e2e\\_%");
  const rows = data ?? [];
  const admins = new Set(rows.filter((row) => row.role === "admin").map((row) => row.id));
  const ids = [...new Set([...created.splice(0), ...rows.map((row) => row.id)])];
  // Primero los alumnos: el consentimiento impide borrar antes al administrador que lo dio.
  ids.sort((a, b) => Number(admins.has(a)) - Number(admins.has(b)));
  // Al borrar una cuenta su uso queda anónimo: sin esto se acumularía en los topes mensuales.
  await admin.from("ai_usage").delete().in("user_id", ids);
  await admin.from("voice_usage").delete().in("user_id", ids);
  await admin.from("transcription_usage").delete().in("user_id", ids);
  for (const id of ids) {
    const { error } = await admin.auth.admin.deleteUser(id);
    // Alguna prueba ya la ha borrado desde el panel.
    if (error?.code === "user_not_found") continue;
    if (error) throw new Error(`No se ha podido borrar la cuenta de prueba ${id}: ${error.message}`);
  }
}

/** Peticiones que ha recibido el OpenAI falso (e2e/openai-falso.mjs). */
export async function openaiRequests(): Promise<{ body: Record<string, unknown> & { input: { role: string; content: string }[]; instructions: string }; authorization: string; path: string }[]> {
  return (await fetch(process.env.OPENAI_TEST_URL!)).json();
}

/** Respuesta del micrófono en el OpenAI falso. clearOpenaiRequests la devuelve a «ok». */
export async function setTranscription(mode: "ok" | "averia" | "vacia" | "escena") {
  await fetch(`${process.env.OPENAI_TEST_URL}/transcripcion/${mode}`, { method: "PUT" });
}

export async function getTranscriptionUsage(userId: string) {
  const { data } = await admin.from("transcription_usage").select("model, seconds, cost_usd").eq("user_id", userId);
  return data ?? [];
}

/** Grabaciones de hace unos días (0 es hoy), para ver el panel con datos. */
export async function addTranscriptionUsage(userId: string, daysAgo: number, seconds: number, costUsd: number) {
  const { error } = await admin.from("transcription_usage").insert({
    user_id: userId,
    provider: "prueba",
    model: "prueba",
    seconds,
    cost_usd: costUsd,
    created_at: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  });
  if (error) throw error;
}

/** Una ronda de 8 retos: una petición que gasta 2 respuestas. */
export async function addRoundUsage(userId: string) {
  const { error } = await admin.from("ai_usage").insert({ user_id: userId, provider: "prueba", model: "prueba", replies: 2 });
  if (error) throw error;
}

/** Da un permiso del tutor directamente en la base de datos. */
export async function grantTestConsent(studentId: string, guardianId: string, purpose: string, version = "prueba") {
  const { error } = await admin
    .from("guardian_consents")
    .insert({ student_id: studentId, granted_by: guardianId, purpose, consent_text_version: version });
  if (error) throw error;
}

export async function clearOpenaiRequests() {
  await fetch(process.env.OPENAI_TEST_URL!, { method: "DELETE" });
}

export async function getUsageRows(userId: string) {
  const { data } = await admin.from("ai_usage").select("provider, model, input_tokens, output_tokens, cost_usd").eq("user_id", userId);
  return data ?? [];
}

/** Rondas de retos de una cuenta, de la más antigua a la más reciente. */
export async function getExerciseRounds(userId: string) {
  const { data } = await admin
    .from("exercise_sets")
    .select("source, topic, provider, total, answered, correct, completed_at, conversation_id")
    .eq("user_id", userId)
    .order("created_at");
  return data ?? [];
}

export async function getRepliesToday(userId: string) {
  const { data } = await admin.rpc("ai_usage_summary", { p_user_id: userId }).single();
  return data?.replies_today ?? 0;
}

/** Gasto de hoy; deleteUsage lo quita para no afectar al presupuesto de otras pruebas. */
export async function addCostToday(userId: string, costUsd: number) {
  const { error } = await admin.from("ai_usage").insert({ user_id: userId, provider: "prueba", model: "prueba", cost_usd: costUsd });
  if (error) throw error;
}

export async function deleteUsage(userId: string) {
  await admin.from("ai_usage").delete().eq("user_id", userId);
}

export async function getPracticeDays(userId: string) {
  const { data } = await admin.from("practice_days").select("*").eq("user_id", userId).order("day");
  return data ?? [];
}

/** Práctica de un día concreto (AAAA-MM-DD), para ver el progreso con datos. */
export async function setPracticeDay(userId: string, day: string, values: { seconds?: number; messages?: number; topic_answers?: number; rounds?: number }) {
  const { error } = await admin.from("practice_days").upsert({ user_id: userId, day, ...values });
  if (error) throw error;
}

/** Sustituye la síntesis de voz del navegador por una que apunta lo que le piden. Con `ends`, cada lectura termina sola. */
export async function fakeVoices(page: Page, voices: { name: string; lang: string; localService: boolean }[], ends = false) {
  await page.addInitScript(({ list, ends }) => {
    const spoken: unknown[] = [];
    class FakeUtterance {
      voice: { name: string } | null = null;
      lang = "";
      rate = 1;
      pitch = 1;
      onend: (() => void) | null = null;
      constructor(public text: string) {}
    }
    const synth = Object.assign(new EventTarget(), {
      getVoices: () => list.map((voice) => ({ ...voice, voiceURI: voice.name })),
      cancel: () => {},
      speak: (u: FakeUtterance) => {
        spoken.push({ text: u.text, voice: u.voice?.name, rate: u.rate, pitch: u.pitch });
        if (ends) setTimeout(() => u.onend?.(), 20);
      },
    });
    Object.defineProperty(window, "speechSynthesis", { value: synth });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: FakeUtterance });
    Object.defineProperty(window, "__spoken", { value: spoken });
  }, { list: voices, ends });
}

/** Semana con el objetivo cumplido; `weeksAgo` 0 es la actual. */
export async function setPracticeWeek(userId: string, weeksAgo: number) {
  const now = new Date();
  const monday = new Date(now.getTime() - (((now.getUTCDay() + 6) % 7) + weeksAgo * 7) * 86_400_000).toISOString().slice(0, 10);
  const { error } = await admin.from("practice_weeks").insert({ user_id: userId, week: monday, goal: 3, met_on: monday });
  if (error) throw error;
}

/** Resultados de actividades escritas en la app, ya terminadas. */
export async function setStopResults(userId: string, results: { source: string; scene: string; total: number; correct: number }[]) {
  const { error } = await admin.from("exercise_sets").insert(
    results.map((result) => ({
      ...result,
      user_id: userId,
      topic: result.scene,
      provider: "app",
      answered: result.total,
      completed_at: new Date().toISOString(),
    })),
  );
  if (error) throw error;
}

export async function setLevel(userId: string, level: string, source: "alumno" | "admin") {
  const { error } = await admin
    .from("profiles")
    .update({ english_level: level, english_level_source: source })
    .eq("id", userId);
  if (error) throw error;
}

/** Las pruebas de nivel entregadas (D-051). */
export async function getExams(userId: string) {
  const { data, error } = await admin.from("level_exams").select("*").eq("user_id", userId).order("day");
  if (error) throw error;
  return data;
}

/** Como si las pruebas de nivel se hubieran hecho ayer o antes. */
export async function moveExamsBack(userId: string) {
  const { error } = await admin.from("level_exams").update({ day: "2026-01-10" }).eq("user_id", userId);
  if (error) throw error;
}

/** Fichas del Arcade (D-053). */
export async function getArcadeTokens(userId: string) {
  const { data } = await admin.from("arcade_tokens").select("tokens").eq("user_id", userId).maybeSingle();
  return data?.tokens ?? 0;
}

export async function setArcadeTokens(userId: string, tokens: number) {
  const { error } = await admin.from("arcade_tokens").upsert({ user_id: userId, tokens });
  if (error) throw error;
}

export async function getArcadePlays(userId: string) {
  const { data, error } = await admin.from("arcade_plays").select("*").eq("user_id", userId).order("started_at");
  if (error) throw error;
  return data;
}

/** Suma a los contadores del día como lo haría una actividad. */
export async function addPracticeToday(userId: string, values: { rounds?: number; messages?: number }) {
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const { data } = await admin.from("practice_days").select("rounds, messages").eq("user_id", userId).eq("day", day).maybeSingle();
  const { error } = await admin.from("practice_days").upsert({
    user_id: userId,
    day,
    rounds: (data?.rounds ?? 0) + (values.rounds ?? 0),
    messages: (data?.messages ?? 0) + (values.messages ?? 0),
  });
  if (error) throw error;
}

/** Repaso (D-058). */
export async function getReviewItems(userId: string) {
  const { data, error } = await admin
    .from("review_items")
    .select("kind, ficha, word, step, due_on, lapses")
    .eq("user_id", userId)
    .order("created_at");
  if (error) throw error;
  return data;
}

export async function setReviewItems(userId: string, values: { step?: number; due_on?: string }, kind?: string) {
  let query = admin.from("review_items").update(values).eq("user_id", userId);
  if (kind) query = query.eq("kind", kind);
  const { error } = await query;
  if (error) throw error;
}

export async function addSavedExpression(userId: string, text: string, meaning: string) {
  const { error } = await admin.from("saved_expressions").insert({
    user_id: userId,
    kind: "modismo",
    text,
    meaning,
    usage: "Se usa al hablar de algo muy fácil.",
    examples: [{ en: "The test was a piece of cake.", es: "El examen fue pan comido." }],
    source: "otro",
  });
  if (error) throw error;
}

/** Una ronda de un tema con un reto fallado. */
export async function addFailedItem(userId: string) {
  const { data: set, error } = await admin
    .from("exercise_sets")
    .insert({
      user_id: userId,
      source: "tema",
      topic: "Past simple",
      provider: "app",
      total: 4,
      answered: 1,
      correct: 0,
    })
    .select("id")
    .single();
  if (error) throw error;
  const { error: itemError } = await admin.from("exercise_items").insert({
    set_id: set.id,
    position: 1,
    kind: "completar",
    context: "Ayer.",
    prompt: "Yesterday I ___ to the park.",
    options: ["went", "goed", "go"],
    correct_index: 0,
    explanation: "«Go» es irregular: en pasado es «went».",
    hint: "",
    chosen_index: 1,
    answered_at: new Date().toISOString(),
  });
  if (itemError) throw itemError;
}

/** Informe semanal (D-070): una ronda terminada hoy, un reto fallado tres veces y una palabra aprendida. */
export async function seedWeeklyReport(userId: string) {
  const now = new Date().toISOString();
  const { data: set, error } = await admin
    .from("exercise_sets")
    .insert({
      user_id: userId,
      source: "tema",
      topic: "Past simple",
      provider: "demo",
      total: 8,
      answered: 8,
      correct: 5,
      completed_at: now,
    })
    .select("id")
    .single();
  if (error) throw error;
  const { data: item, error: itemError } = await admin
    .from("exercise_items")
    .insert({
      set_id: set.id,
      position: 1,
      kind: "completar",
      context: "",
      prompt: "Yesterday I ___ to the cinema.",
      options: ["went", "go", "goed"],
      correct_index: 0,
      explanation: "Pasado irregular de go.",
      hint: "Es irregular.",
      chosen_index: 2,
      answered_at: now,
    })
    .select("id")
    .single();
  if (itemError) throw itemError;
  const { error: reviewError } = await admin.from("review_items").insert([
    { user_id: userId, kind: "reto", exercise_item_id: item.id, step: 0, lapses: 2, reviewed_at: now },
    { user_id: userId, kind: "palabra", ficha: "sec-sentimientos", word: "thrilled", step: 4, lapses: 0, reviewed_at: now },
  ]);
  if (reviewError) throw reviewError;
}
