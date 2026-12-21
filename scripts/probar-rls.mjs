// Comprueba las reglas RLS contra la base de datos LOCAL.
//
//   npm run test:rls
//
// Crea cuentas de prueba (marcadas con el prefijo "prueba_"), comprueba qué
// puede leer y escribir cada rol y las borra al terminar.

import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const domain = process.env.ACCOUNT_EMAIL_DOMAIN;

if (!url || !publishableKey || !secretKey || !domain) {
  console.error("Faltan variables en .env.local.");
  process.exit(1);
}
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url)) {
  console.error("Este script solo se ejecuta contra Supabase en local.");
  process.exit(1);
}

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, secretKey, options);
const suffix = randomBytes(3).toString("hex");
const password = `Prueba${randomBytes(6).toString("hex")}1`;
const created = [];
let failures = 0;

function check(description, condition) {
  console.log(`${condition ? "OK   " : "FALLO"} ${description}`);
  if (!condition) failures += 1;
}

async function createAccount(username, role, ageBand, grantedBy) {
  const email = `${username}@${domain}`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  created.push(data.user.id);
  const { error: rpcError } = await admin.rpc("admin_create_profile", {
    p_user_id: data.user.id,
    p_username: username,
    p_role: role,
    p_age_band: ageBand,
    p_granted_by: grantedBy,
    p_consent_text_version: grantedBy ? "prueba" : null,
  });
  if (rpcError) throw rpcError;
  return { id: data.user.id, email };
}

async function signedIn(email) {
  const client = createClient(url, publishableKey, options);
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return client;
}

try {
  const adminAccount = await createAccount(`prueba_adm_${suffix}`, "admin", "18_mas", null);
  const kid = await createAccount(`prueba_nino_${suffix}`, "alumno", "10_13", adminAccount.id);
  const teen = await createAccount(`prueba_teen_${suffix}`, "alumno", "14_17", null);
  const testIds = [adminAccount.id, kid.id, teen.id];

  // Menor de 14 sin consentimiento: la base de datos lo rechaza.
  const { data: noConsentUser } = await admin.auth.admin.createUser({
    email: `prueba_sin_${suffix}@${domain}`,
    password,
    email_confirm: true,
  });
  created.push(noConsentUser.user.id);
  const { error: noConsentError } = await admin.rpc("admin_create_profile", {
    p_user_id: noConsentUser.user.id,
    p_username: `prueba_sin_${suffix}`,
    p_role: "alumno",
    p_age_band: "6_9",
    p_granted_by: null,
    p_consent_text_version: null,
  });
  check("un menor de 14 sin consentimiento no se puede crear", Boolean(noConsentError));

  // Sin sesión.
  const anon = createClient(url, publishableKey, options);
  const { data: anonRows } = await anon.from("profiles").select("id");
  check("sin sesión no se ve ningún perfil", (anonRows ?? []).length === 0);

  // Alumno.
  const kidClient = await signedIn(kid.email);
  const { data: kidRows } = await kidClient.from("profiles").select("id").in("id", testIds);
  check("un alumno solo ve su perfil", kidRows?.length === 1 && kidRows[0].id === kid.id);

  const { data: kidConsents } = await kidClient.from("guardian_consents").select("id");
  check("un alumno no ve consentimientos", (kidConsents ?? []).length === 0);

  const { error: roleError } = await kidClient
    .from("profiles")
    .update({ role: "admin" })
    .eq("id", kid.id);
  const { data: kidAfter } = await admin.from("profiles").select("role").eq("id", kid.id).single();
  check("un alumno no puede hacerse administrador", Boolean(roleError) && kidAfter.role === "alumno");

  const { error: flagError } = await kidClient
    .from("profiles")
    .update({ must_change_password: false })
    .eq("id", kid.id);
  check("un alumno no puede saltarse el cambio de contraseña", Boolean(flagError));

  const { error: rpcByUser } = await kidClient.rpc("admin_create_profile", {
    p_user_id: kid.id,
    p_username: "x_x_x",
    p_role: "admin",
    p_age_band: "18_mas",
    p_granted_by: null,
    p_consent_text_version: null,
  });
  check("un alumno no puede llamar a admin_create_profile", Boolean(rpcByUser));

  // Administrador.
  const adminClient = await signedIn(adminAccount.email);
  const { data: adminRows } = await adminClient.from("profiles").select("id").in("id", testIds);
  check("el administrador ve todos los perfiles", adminRows?.length === 3);

  const { data: adminConsents } = await adminClient
    .from("guardian_consents")
    .select("student_id")
    .eq("student_id", kid.id);
  check("el administrador ve el consentimiento del menor", adminConsents?.length === 1);

  const { error: adminWrite } = await adminClient
    .from("profiles")
    .update({ active: false })
    .eq("id", teen.id);
  check("ni el administrador escribe directamente desde el navegador", Boolean(adminWrite));

  // Fase 2: conversaciones con Lemon. El servidor escribe con la clave secreta.
  const { data: conversation } = await admin
    .from("conversations")
    .insert({ user_id: kid.id, topic: "Prueba" })
    .select("id")
    .single();
  await admin.from("messages").insert([
    { conversation_id: conversation.id, role: "tutor", content: "Hi!", provider: "demo" },
    { conversation_id: conversation.id, role: "alumno", content: "Hello" },
  ]);
  await admin
    .from("ai_usage")
    .insert({ user_id: kid.id, conversation_id: conversation.id, provider: "demo", model: "demo" });

  const { data: kidConversations } = await kidClient.from("conversations").select("id");
  const { data: kidMessages } = await kidClient
    .from("messages")
    .select("id")
    .eq("conversation_id", conversation.id);
  check(
    "un alumno ve sus conversaciones y mensajes",
    kidConversations?.length === 1 && kidMessages?.length === 2,
  );

  const teenClient = await signedIn(teen.email);
  const { data: teenConversations } = await teenClient.from("conversations").select("id");
  const { data: teenMessages } = await teenClient
    .from("messages")
    .select("id")
    .eq("conversation_id", conversation.id);
  check(
    "un alumno no ve las conversaciones de otro",
    (teenConversations ?? []).length === 0 && (teenMessages ?? []).length === 0,
  );

  const { error: foreignInsert } = await teenClient
    .from("messages")
    .insert({ conversation_id: conversation.id, role: "alumno", content: "Intruso" });
  check("un alumno no escribe en la conversación de otro", Boolean(foreignInsert));

  const { error: fakeTutor } = await kidClient
    .from("messages")
    .insert({ conversation_id: conversation.id, role: "tutor", content: "Falso", provider: "demo" });
  check("un alumno no puede inventar respuestas de Lemon", Boolean(fakeTutor));

  const { error: fakeUsage } = await kidClient
    .from("ai_usage")
    .delete()
    .eq("user_id", kid.id)
    .select("id");
  const { count: usageLeft } = await admin
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", kid.id);
  check("un alumno no puede borrar su registro de uso", Boolean(fakeUsage) && usageLeft === 1);

  const { error: summaryByUser } = await kidClient.rpc("ai_usage_summary", { p_user_id: kid.id });
  check("un alumno no puede llamar a ai_usage_summary", Boolean(summaryByUser));

  const { data: adminConversations } = await adminClient
    .from("conversations")
    .select("id")
    .eq("id", conversation.id);
  const { data: adminMessages } = await adminClient
    .from("messages")
    .select("id")
    .eq("conversation_id", conversation.id);
  check(
    "el administrador no lee una conversación sin el aviso de lectura",
    (adminConversations ?? []).length === 0 && (adminMessages ?? []).length === 0,
  );

  const { error: selfNotice } = await adminClient
    .from("conversations")
    .update({ tutor_can_read: true })
    .eq("id", conversation.id);
  check("el administrador no puede quitar esa protección desde el navegador", Boolean(selfNotice));

  await admin.from("conversations").update({ tutor_can_read: true }).eq("id", conversation.id);
  const { data: noticedConversations } = await adminClient
    .from("conversations")
    .select("id")
    .eq("id", conversation.id);
  const { data: noticedMessages } = await adminClient
    .from("messages")
    .select("id")
    .eq("conversation_id", conversation.id);
  check(
    "el administrador, como tutor, lee una conversación con el aviso",
    noticedConversations?.length === 1 && noticedMessages?.length === 2,
  );
  const { data: teenNoticed } = await teenClient.from("messages").select("id").eq("conversation_id", conversation.id);
  check("otro alumno sigue sin verla", (teenNoticed ?? []).length === 0);

  const { error: limitByUser } = await kidClient
    .from("profiles")
    .update({ daily_reply_limit: 200 })
    .eq("id", kid.id);
  check("un alumno no puede subirse el límite diario", Boolean(limitByUser));

  const { error: dailyByUser } = await kidClient.rpc("ai_usage_daily", { p_days: 7 });
  check("un alumno no puede llamar a ai_usage_daily", Boolean(dailyByUser));

  const voiceRow = { user_id: kid.id, provider: "prueba", voice: "prueba", characters: 10 };
  const { error: voiceByServer } = await admin.from("voice_usage").insert(voiceRow);
  check("el servidor registra el uso de la voz", !voiceByServer);
  const { error: voiceByUser } = await kidClient.from("voice_usage").insert(voiceRow);
  check("un alumno no puede escribir en voice_usage", Boolean(voiceByUser));
  const { data: ownVoice } = await kidClient.from("voice_usage").select("id");
  const { data: otherVoice } = await teenClient.from("voice_usage").select("id");
  check("cada alumno ve solo su uso de la voz", ownVoice?.length === 1 && otherVoice?.length === 0);
  const { error: voiceSummaryByUser } = await kidClient.rpc("voice_usage_summary", { p_user_id: kid.id });
  check("un alumno no puede llamar a voice_usage_summary", Boolean(voiceSummaryByUser));

  const testRow = { user_id: kid.id, kind: "corto", correct: 4, answered: 5, total: 5, suggested_level: "a1_a2" };
  const { error: testByServer } = await admin.from("level_tests").insert(testRow);
  check("el servidor guarda el test de nivel", !testByServer);
  const { error: testByUser } = await kidClient.from("level_tests").insert(testRow);
  check("un alumno no puede escribir sus resultados del test", Boolean(testByUser));
  const { data: ownTests } = await kidClient.from("level_tests").select("id");
  const { data: otherTests } = await teenClient.from("level_tests").select("id");
  check("cada alumno ve solo sus tests", ownTests?.length === 1 && otherTests?.length === 0);
  const { error: levelByUser } = await kidClient.from("profiles").update({ english_level: "c1_c2" }).eq("id", kid.id);
  const { data: kidLevel } = await admin.from("profiles").select("english_level").eq("id", kid.id).single();
  check("un alumno no puede cambiarse el nivel sin pasar por el servidor", Boolean(levelByUser) || kidLevel?.english_level !== "c1_c2");

  const roundRow = { user_id: kid.id, source: "tema", topic: "prueba", provider: "demo", total: 4 };
  const { data: round, error: roundByServer } = await admin.from("exercise_sets").insert(roundRow).select("id").single();
  check("el servidor guarda una ronda de retos", !roundByServer);
  const itemRow = {
    set_id: round?.id,
    position: 1,
    kind: "completar",
    context: "",
    prompt: "I ___ a dog.",
    options: ["have", "has", "am"],
    correct_index: 0,
    explanation: "prueba",
    hint: "",
  };
  const { error: itemByServer } = await admin.from("exercise_items").insert(itemRow);
  check("el servidor guarda los retos", !itemByServer);
  const { error: roundByUser } = await kidClient.from("exercise_sets").insert(roundRow);
  check("un alumno no puede crear rondas", Boolean(roundByUser));
  const { error: answerByUser } = await kidClient
    .from("exercise_items")
    .update({ chosen_index: 0, answered_at: new Date().toISOString() })
    .eq("set_id", round?.id);
  const { data: itemAfter } = await admin.from("exercise_items").select("chosen_index").eq("set_id", round?.id).single();
  check("un alumno no puede contestar sin pasar por el servidor", Boolean(answerByUser) || itemAfter?.chosen_index === null);
  const { data: ownItems } = await kidClient.from("exercise_items").select("prompt");
  const { data: otherItems } = await teenClient.from("exercise_items").select("prompt");
  check("cada alumno ve solo sus retos", ownItems?.length === 1 && otherItems?.length === 0);
  const { error: answerKeyByUser } = await kidClient.from("exercise_items").select("correct_index, explanation, option_feedback");
  check("un alumno no puede leer la respuesta correcta con su sesión", Boolean(answerKeyByUser));
  const { data: adminRounds } = await adminClient.from("exercise_sets").select("id").eq("user_id", kid.id);
  check("el administrador ve las rondas del alumno", adminRounds?.length === 1);

  // «Mi progreso» (D-037): el mensaje del alumno ya se ha sumado solo.
  await admin
    .from("exercise_items")
    .update({ chosen_index: 0, answered_at: new Date().toISOString() })
    .eq("set_id", round?.id);
  const { data: ownDays } = await kidClient.from("practice_days").select("messages, topic_correct, points");
  check(
    "los mensajes y los retos suman al progreso",
    ownDays?.length === 1 && ownDays[0].messages === 1 && ownDays[0].topic_correct === 1 && ownDays[0].points === 12,
  );
  // Retos de una escena (D-040): repetirlos el mismo día no vuelve a sumar.
  for (let i = 0; i < 2; i += 1) {
    const sceneRow = { ...roundRow, source: "escena", scene: "prueba", provider: "app" };
    const { data: sceneRound } = await admin.from("exercise_sets").insert(sceneRow).select("id").single();
    await admin.from("exercise_items").insert({ ...itemRow, set_id: sceneRound?.id });
    await admin.from("exercise_items").update({ chosen_index: 0, answered_at: new Date().toISOString() }).eq("set_id", sceneRound?.id);
  }
  const { data: sceneDay } = await admin.from("practice_days").select("scene_answers, scene_correct, points").eq("user_id", kid.id).single();
  check("los retos de una escena suman una vez al día", sceneDay?.scene_answers === 1 && sceneDay.scene_correct === 1 && sceneDay.points === 22);
  // Juegos (D-043): rondas de tres, con sus propias columnas.
  const gameRow = { ...roundRow, source: "juego", scene: "broma-prueba", provider: "app", total: 3 };
  const { data: gameRound } = await admin.from("exercise_sets").insert(gameRow).select("id").single();
  await admin.from("exercise_items").insert({ ...itemRow, set_id: gameRound?.id, kind: "broma" });
  await admin.from("exercise_items").update({ chosen_index: 0, answered_at: new Date().toISOString() }).eq("set_id", gameRound?.id);
  const { data: gameDay } = await admin.from("practice_days").select("game_answers, game_correct, scene_answers, points").eq("user_id", kid.id).single();
  check("una broma suma en los juegos", gameDay?.game_answers === 1 && gameDay.game_correct === 1 && gameDay.scene_answers === 1 && gameDay.points === 32);
  // Ordena la frase y Parejas: la partida entera, y la segunda del día no suma.
  const game = { p_user_id: kid.id, p_game: "parejas-prueba", p_topic: "Prueba", p_total: 6, p_correct: 4 };
  await admin.rpc("record_game", game);
  await admin.rpc("record_game", { ...game, p_correct: 6 });
  const { data: gameDay2 } = await admin.from("practice_days").select("game_answers, game_correct, points").eq("user_id", kid.id).single();
  check("una partida suma una vez al día", gameDay2?.game_answers === 7 && gameDay2.game_correct === 5 && gameDay2.points === 82);
  const { error: gameByUser } = await kidClient.rpc("record_game", game);
  check("un alumno no puede guardar partidas por su cuenta", Boolean(gameByUser));
  // Listening (D-045): también suma una vez al día, en sus columnas.
  const listening = { p_user_id: kid.id, p_listening: "listening-prueba", p_topic: "Prueba", p_total: 4, p_correct: 3 };
  await admin.rpc("record_listening", listening);
  await admin.rpc("record_listening", { ...listening, p_correct: 4 });
  const { data: heardDay } = await admin.from("practice_days").select("listening_answers, listening_correct, points").eq("user_id", kid.id).single();
  check("un audio suma una vez al día", heardDay?.listening_answers === 4 && heardDay.listening_correct === 3 && heardDay.points === 117);
  const { error: listeningByUser } = await kidClient.rpc("record_listening", listening);
  check("un alumno no puede guardar audios por su cuenta", Boolean(listeningByUser));
  // Writing (D-046): el texto lo leen su dueño y el administrador, y solo escribe el servidor.
  const text = { p_user_id: kid.id, p_task: "writing-prueba", p_words: 12, p_body: "My dog", p_correction: {} };
  const { data: textId } = await admin.rpc("record_writing", text);
  await admin.rpc("record_writing", text);
  const { data: textDay } = await admin.from("practice_days").select("writing_texts, points").eq("user_id", kid.id).single();
  check("un texto suma una vez al día", textDay?.writing_texts === 1 && textDay.points === 137);
  const { data: ownTexts } = await kidClient.from("writings").select("body");
  const { data: otherTexts } = await teenClient.from("writings").select("body");
  const { data: adminTexts } = await adminClient.from("writings").select("body").eq("user_id", kid.id);
  const { data: anonTexts } = await anon.from("writings").select("body");
  check(
    "un texto lo leen su dueño y el administrador, y nadie más",
    ownTexts?.length === 2 && adminTexts?.length === 2 && otherTexts?.length === 0 && (anonTexts ?? []).length === 0,
  );
  const { error: textByUser } = await kidClient.rpc("record_writing", text);
  const { error: editByUser } = await kidClient.from("writings").update({ body: "x" }).eq("id", textId);
  const { error: deleteByUser } = await kidClient.from("writings").delete().eq("id", textId);
  check("un alumno no puede guardar ni cambiar textos sin pasar por el servidor", Boolean(textByUser && editByUser && deleteByUser));
  const { error: sceneMismatch } = await admin.from("exercise_sets").insert({ ...roundRow, scene: "prueba" });
  check("una ronda de tema no puede llevar escena", Boolean(sceneMismatch));
  const { error: repeatByUser } = await kidClient.rpc("is_repeated_scene", { p_set_id: round?.id, p_position: 1 });
  check("un alumno no puede usar la función de las escenas", Boolean(repeatByUser));
  const { data: otherDays } = await teenClient.from("practice_days").select("day");
  const { data: adminDays } = await adminClient.from("practice_days").select("day").eq("user_id", kid.id);
  check("el progreso lo ven su dueño y el administrador", otherDays?.length === 0 && adminDays?.length === 1);
  const { error: daysByUser } = await kidClient.from("practice_days").update({ messages: 999 }).eq("user_id", kid.id);
  check("un alumno no puede cambiar su progreso", Boolean(daysByUser));
  const { error: timeByUser } = await kidClient.rpc("record_practice_time", { p_user_id: kid.id, p_seconds: 300 });
  check("un alumno no puede sumarse tiempo con su sesión", Boolean(timeByUser));
  for (let i = 0; i < 4; i += 1) await admin.rpc("record_practice_time", { p_user_id: kid.id, p_seconds: 200 });
  const { data: timed } = await admin.from("practice_days").select("seconds").eq("user_id", kid.id).single();
  check("el tiempo no suma más que el transcurrido", timed?.seconds >= 300 && timed?.seconds < 310);

  const { error: avatarByUser } = await kidClient.from("profiles").update({ avatar: 1 }).eq("id", kid.id);
  check("un alumno no puede cambiar su perfil sin pasar por el servidor", Boolean(avatarByUser));
  const { error: goalByUser } = await kidClient.rpc("set_weekly_goal", { p_user_id: kid.id, p_goal: 1 });
  check("un alumno no puede cambiar el objetivo sin pasar por el servidor", Boolean(goalByUser));
  await admin.rpc("set_weekly_goal", { p_user_id: kid.id, p_goal: 1 });
  const { error: badGoal } = await admin.rpc("set_weekly_goal", { p_user_id: kid.id, p_goal: 8 });
  check("el objetivo semanal va de 1 a 7 días", Boolean(badGoal));
  const { data: ownWeeks } = await kidClient.from("practice_weeks").select("week");
  const { data: otherWeeks } = await teenClient.from("practice_weeks").select("week");
  const { data: adminWeeks } = await adminClient.from("practice_weeks").select("week").eq("user_id", kid.id);
  check(
    "las semanas cumplidas las ven su dueño y el administrador",
    ownWeeks?.length === 1 && otherWeeks?.length === 0 && adminWeeks?.length === 1,
  );
  const { error: weekByUser } = await kidClient
    .from("practice_weeks")
    .insert({ user_id: kid.id, week: "2026-01-05", goal: 1, met_on: "2026-01-05" });
  check("un alumno no puede apuntarse semanas", Boolean(weekByUser));

  const prize = { user_id: kid.id, reward: "copa:b2" };
  const { error: prizeByUser } = await kidClient.from("rewards").insert(prize);
  check("un alumno no puede darse premios", Boolean(prizeByUser));
  const { error: prizeByServer } = await admin.from("rewards").insert(prize);
  const { error: badPrize } = await admin.from("rewards").insert({ user_id: kid.id, reward: "otra cosa" });
  check("el servidor entrega premios, y solo de los que existen", !prizeByServer && Boolean(badPrize));
  const { data: ownPrizes } = await kidClient.from("rewards").select("reward");
  const { data: otherPrizes } = await teenClient.from("rewards").select("reward");
  const { data: adminPrizes } = await adminClient.from("rewards").select("reward").eq("user_id", kid.id);
  check(
    "los premios los ven su dueño y el administrador",
    ownPrizes?.length === 1 && otherPrizes?.length === 0 && adminPrizes?.length === 1,
  );

  const examRow = { user_id: kid.id, level: "a1_a2", version: 1, correct: 8, total: 10, passed: true };
  const { error: examByUser } = await kidClient.from("level_exams").insert(examRow);
  check("un alumno no puede darse por aprobada la prueba de nivel", Boolean(examByUser));
  const { error: examByServer } = await admin.from("level_exams").insert(examRow);
  const { error: secondExam } = await admin.from("level_exams").insert({ ...examRow, version: 2 });
  check("el servidor guarda la prueba de nivel, y solo una al día", !examByServer && Boolean(secondExam));
  const { data: ownExams } = await kidClient.from("level_exams").select("id");
  const { data: otherExams } = await teenClient.from("level_exams").select("id");
  const { data: adminExams } = await adminClient.from("level_exams").select("id").eq("user_id", kid.id);
  check(
    "las pruebas de nivel las ven su dueño y el administrador",
    ownExams?.length === 1 && otherExams?.length === 0 && adminExams?.length === 1,
  );

  // Descifra un texto (D-052): el cajón y los puntos.
  const expressionRow = {
    user_id: kid.id,
    kind: "modismo",
    text: "find your feet",
    meaning: "adaptarse",
    usage: "",
    examples: [{ en: "a", es: "b" }],
    source: "cancion",
  };
  const { error: drawerByUser } = await kidClient.from("saved_expressions").insert(expressionRow);
  check("un alumno no puede escribir en su cajón sin el servidor", Boolean(drawerByUser));
  const { error: drawerByServer } = await admin.from("saved_expressions").insert(expressionRow);
  const { error: drawerTwice } = await admin.from("saved_expressions").insert({ ...expressionRow, text: "Find Your Feet" });
  check("el servidor guarda en el cajón, sin repetir", !drawerByServer && Boolean(drawerTwice));
  const { data: ownDrawer } = await kidClient.from("saved_expressions").select("id");
  const { data: otherDrawer } = await teenClient.from("saved_expressions").select("id");
  const { data: adminDrawer } = await adminClient.from("saved_expressions").select("id").eq("user_id", kid.id);
  const { data: anonDrawer } = await anon.from("saved_expressions").select("id");
  check(
    "el cajón lo ven su dueño y el administrador",
    ownDrawer?.length === 1 && otherDrawer?.length === 0 && adminDrawer?.length === 1 && !anonDrawer?.length,
  );
  const { error: decodedByUser } = await kidClient.rpc("record_decoded", { p_user_id: kid.id });
  check("un alumno no puede sumarse puntos de Descifra", Boolean(decodedByUser));

  // Repaso (D-058): lo escribe solo el servidor; cada uno ve el suyo.
  const { data: savedRow } = await admin.from("saved_expressions").select("id").eq("user_id", kid.id).single();
  const reviewRow = { user_id: kid.id, kind: "expresion", expression_id: savedRow?.id };
  const { error: reviewByUser } = await kidClient.from("review_items").insert(reviewRow);
  const { error: syncByUser } = await kidClient.rpc("sync_failed_reviews", { p_user_id: kid.id });
  check("un alumno no puede escribir en su repaso", Boolean(reviewByUser) && Boolean(syncByUser));
  const { error: reviewByServer } = await admin.from("review_items").insert(reviewRow);
  const { error: reviewTwice } = await admin.from("review_items").insert(reviewRow);
  check("el servidor añade al repaso, sin repetir", !reviewByServer && Boolean(reviewTwice));
  const { error: reviewUpdate } = await kidClient.from("review_items").update({ step: 6 }).eq("user_id", kid.id);
  const { data: stepAfter } = await admin.from("review_items").select("step").eq("user_id", kid.id).single();
  void reviewUpdate;
  check("un alumno no puede darse por aprendido", stepAfter?.step === 0);
  const { data: ownReview } = await kidClient.from("review_items").select("id");
  const { data: otherReview } = await teenClient.from("review_items").select("id");
  const { data: adminReview } = await adminClient.from("review_items").select("id").eq("user_id", kid.id);
  const { data: anonReview } = await anon.from("review_items").select("id");
  check(
    "el repaso lo ven su dueño y el administrador",
    ownReview?.length === 1 && otherReview?.length === 0 && adminReview?.length === 1 && !anonReview?.length,
  );

  // Arcade (D-053): fichas y partidas.
  const { error: tokensByUser } = await kidClient.from("arcade_tokens").insert({ user_id: kid.id, tokens: 3 });
  check("un alumno no puede darse fichas", Boolean(tokensByUser));
  const { error: playByUser } = await kidClient.rpc("start_arcade_play", { p_user_id: kid.id, p_game: "space" });
  const { error: scoreByUser } = await kidClient.from("arcade_plays").insert({ user_id: kid.id, game: "space" });
  check("un alumno no puede empezar partidas ni apuntarse puntos sin el servidor", Boolean(playByUser) && Boolean(scoreByUser));
  await kidClient.from("profiles").update({ arcade_enabled: true }).eq("id", kid.id);
  const { data: stillOff } = await admin.from("profiles").select("arcade_enabled").eq("id", kid.id).single();
  check("un alumno no puede activarse el Arcade", stillOff?.arcade_enabled === false);
  // Con el Arcade apagado no hay partida, aunque tenga fichas.
  await admin.from("arcade_tokens").upsert({ user_id: kid.id, tokens: 1 });
  const { data: closed } = await admin.rpc("start_arcade_play", { p_user_id: kid.id, p_game: "space" });
  const { data: kept } = await admin.from("arcade_tokens").select("tokens").eq("user_id", kid.id).single();
  check("con el Arcade apagado no se juega ni se gasta la ficha", closed === null && kept?.tokens === 1);
  await admin.from("profiles").update({ arcade_enabled: true }).eq("id", kid.id);
  // Las rondas de antes ya le han dado fichas: se empieza sin ninguna.
  await admin.from("arcade_tokens").upsert({ user_id: kid.id, tokens: 0 });
  const { data: noToken } = await admin.rpc("start_arcade_play", { p_user_id: kid.id, p_game: "space" });
  await admin.from("arcade_tokens").upsert({ user_id: kid.id, tokens: 1 });
  const { data: playId } = await admin.rpc("start_arcade_play", { p_user_id: kid.id, p_game: "space" });
  const { data: finished } = await admin.rpc("finish_arcade_play", { p_user_id: kid.id, p_play_id: playId, p_score: 120 });
  const { data: twice } = await admin.rpc("finish_arcade_play", { p_user_id: kid.id, p_play_id: playId, p_score: 900 });
  check("sin ficha no hay partida, y la puntuación se apunta una sola vez", noToken === null && Boolean(playId) && finished === true && twice === false);
  const { data: ownPlays } = await kidClient.from("arcade_plays").select("score");
  const { data: otherPlays } = await teenClient.from("arcade_plays").select("id");
  const { data: adminPlays } = await adminClient.from("arcade_plays").select("id").eq("user_id", kid.id);
  const { data: anonPlays } = await anon.from("arcade_plays").select("id");
  check(
    "las partidas las ven su dueño y el administrador",
    ownPlays?.length === 1 && ownPlays[0].score === 120 && otherPlays?.length === 0 && adminPlays?.length === 1 && !anonPlays?.length,
  );

  const micRow = { user_id: kid.id, provider: "prueba", model: "prueba", seconds: 5 };
  const { error: micByServer } = await admin.from("transcription_usage").insert(micRow);
  check("el servidor registra el uso del micrófono", !micByServer);
  const { error: micByUser } = await kidClient.from("transcription_usage").insert(micRow);
  check("un alumno no puede escribir en transcription_usage", Boolean(micByUser));
  const { data: ownMic } = await kidClient.from("transcription_usage").select("id");
  const { data: otherMic } = await teenClient.from("transcription_usage").select("id");
  check("cada alumno ve solo su uso del micrófono", ownMic?.length === 1 && otherMic?.length === 0);
  const { error: micSummaryByUser } = await kidClient.rpc("transcription_seconds_today", { p_user_id: kid.id });
  check("un alumno no puede llamar a transcription_seconds_today", Boolean(micSummaryByUser));
  const { error: micDailyByUser } = await kidClient.rpc("transcription_usage_daily", { p_days: 7 });
  const { error: micMonthByUser } = await kidClient.rpc("transcription_usage_month");
  check("un alumno no puede leer las cifras de micrófono del panel", Boolean(micDailyByUser && micMonthByUser));

  const { data: adminUsage } = await adminClient.from("ai_usage").select("user_id").eq("user_id", kid.id);
  const { data: teenUsage } = await teenClient.from("ai_usage").select("user_id").eq("user_id", kid.id);
  check(
    "el administrador ve las cifras de uso y otro alumno no",
    adminUsage?.length === 1 && (teenUsage ?? []).length === 0,
  );

  const { data: anonConversations } = await anon.from("conversations").select("id");
  check("sin sesión no se ve ninguna conversación", (anonConversations ?? []).length === 0);

  // Permisos del tutor: solo los escribe el servidor.
  const grant = {
    p_student_id: kid.id,
    p_granted_by: adminAccount.id,
    p_purposes: ["cuenta", "voz_natural"],
    p_consent_text_version: "prueba-2",
  };
  const { error: grantByUser } = await kidClient.rpc("admin_grant_consents", grant);
  const { error: grantByAdmin } = await adminClient.rpc("admin_grant_consents", grant);
  check("con sesión nadie puede darse permisos del tutor", Boolean(grantByUser) && Boolean(grantByAdmin));
  const { error: grantByServer } = await admin.rpc("admin_grant_consents", grant);
  const { data: active } = await admin
    .from("guardian_consents")
    .select("purpose, consent_text_version")
    .eq("student_id", kid.id)
    .is("revoked_at", null);
  check(
    "el servidor los registra y sustituye el texto anterior",
    !grantByServer && active?.length === 2 && active.every((row) => row.consent_text_version === "prueba-2"),
  );
  const { error: duplicated } = await admin
    .from("guardian_consents")
    .insert({ student_id: kid.id, granted_by: adminAccount.id, consent_text_version: "prueba-3" });
  check("no puede haber dos permisos iguales vigentes", Boolean(duplicated));

  // Administrador desactivado: deja de ver a los demás.
  await admin.from("profiles").update({ active: false }).eq("id", adminAccount.id);
  const { data: inactiveRows } = await adminClient.from("profiles").select("id").in("id", testIds);
  check("un administrador desactivado solo ve su perfil", inactiveRows?.length === 1);
} catch (error) {
  console.error("Error inesperado:", error.message ?? error);
  failures += 1;
} finally {
  // Primero los alumnos: el consentimiento impide borrar antes al administrador que lo dio.
  // Al borrar una cuenta su uso queda anónimo: se quita antes para no acumularlo.
  await admin.from("ai_usage").delete().in("user_id", created);
  await admin.from("voice_usage").delete().in("user_id", created);
  await admin.from("transcription_usage").delete().in("user_id", created);
  for (const id of [...created].reverse()) await admin.auth.admin.deleteUser(id);
  console.log(`\nCuentas de prueba borradas: ${created.length}`);
}

if (failures > 0) {
  console.error(`${failures} comprobación(es) fallida(s).`);
  process.exit(1);
}
console.log("Todas las comprobaciones de RLS han pasado.");
