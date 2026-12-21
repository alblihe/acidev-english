import { expect, test, type Page } from "@playwright/test";

import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  fakeVoices,
  getExerciseRounds,
  getRepliesToday,
  getUsageRows,
  grantTestConsent,
  login,
  openaiRequests,
  type TestAccount,
} from "./helpers";

// Retos de la fase 3.3 (D-035), contra el OpenAI falso: la opción «right N» es la correcta.

let adminAccount: TestAccount;

test.beforeAll(async () => {
  adminAccount = await createTestAdmin();
});

test.beforeEach(async () => {
  await clearOpenaiRequests();
});

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function startTopic(page: Page, topic: string) {
  await page.getByLabel("Tema o situación").fill(topic);
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: topic })).toBeVisible();
}

async function write(page: Page, text: string, expectedMessages: number) {
  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill(text);
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(
    page.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem"),
  ).toHaveCount(expectedMessages);
}

async function answer(page: Page, option: string | RegExp) {
  await page.getByRole("radio", { name: option }).check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
}

test("«Escuchar» lee la frase con la opción elegida y, al comprobar, con la correcta", async ({ page }) => {
  await fakeVoices(page, [{ name: "Local", lang: "en-GB", localService: true }]);
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/practicar");
  await page.getByLabel("¿Qué quieres practicar?").fill("Past simple");
  await page.getByRole("button", { name: "Preparar los retos" }).click();
  await expect(page.getByText("Reto 1 de 4")).toBeVisible();

  const listen = async () => {
    await page.getByRole("button", { name: /^Escuchar:/ }).click();
    return page.evaluate(() => (window as unknown as { __spoken: { text: string }[] }).__spoken.at(-1)?.text);
  };

  // Completar: sin elegir, una pausa; después, la opción elegida, también en pantalla.
  expect(await listen()).toBe("Fake sentence 1 with … gap.");
  await page.getByRole("radio", { name: /wrong A 1/ }).check();
  expect(await listen()).toBe("Fake sentence 1 with wrong A 1 gap.");
  await expect(page.getByText("Fake sentence 1 with wrong A 1 gap.")).toBeVisible();
  await page.getByRole("radio", { name: /wrong B 1/ }).check();
  expect(await listen()).toBe("Fake sentence 1 with wrong B 1 gap.");
  // Tras comprobar se sigue pudiendo escuchar, ya con la correcta.
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByText("Casi. ¡Sigue así!")).toBeVisible();
  // La elegida no se queda en verde, como si fuera la correcta.
  const border = (option: RegExp) =>
    page.locator("label").filter({ hasText: option }).evaluate((el) => getComputedStyle(el).borderTopColor);
  expect(await border(/wrong B 1/)).toBe("rgb(255, 138, 149)");
  expect(await border(/right 1/)).toBe("rgb(155, 224, 90)");
  expect(await listen()).toBe("Fake sentence 1 with right 1 gap.");
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/52-escuchar.png`, fullPage: true });
  await page.getByRole("button", { name: "Siguiente reto" }).click();

  // Significado: las opciones están en español y no se leen.
  await answer(page, /right 2/);
  expect(await listen()).toBe("Fake expression 2");
  await page.getByRole("button", { name: "Siguiente reto" }).click();

  // Respuesta: la pregunta y lo que se contesta, visible y en voz alta.
  const answerLine = page.locator("main p[lang=en]").filter({ hasText: /^(Tu respuesta|Respuesta correcta): / });
  await expect(answerLine).toHaveCount(0);
  await page.getByRole("radio", { name: /wrong A 3/ }).check();
  expect(await listen()).toBe("Fake expression 3 … wrong A 3");
  await expect(answerLine).toHaveText("Tu respuesta: wrong A 3");
  // Al fallar, la correcta: se ve y se escucha con la pregunta.
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByText("Casi. ¡Sigue así!")).toBeVisible();
  await expect(answerLine).toHaveText("Respuesta correcta: right 3");
  expect(await listen()).toBe("Fake expression 3 … right 3");
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/52-respuesta.png`, fullPage: true });
});

test("un adulto practica lo de hoy: retos sobre su conversación, corregidos y guardados", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Trains");
  // Desde el principio dice que Lemon es una IA (D-055).
  await expect(page.getByText("Lemon es una inteligencia artificial, no una persona. Puede equivocarse.")).toBeVisible();
  const practice = page.getByRole("button", { name: "Practicar lo de hoy" });

  // Hacen falta 3 mensajes del alumno.
  await write(page, "I like trains", 3);
  await write(page, "I travel to Madrid", 5);
  await practice.click();
  const warning = page.getByRole("alert").filter({ hasText: "al menos 3 mensajes tuyos" });
  await expect(warning).toBeVisible();
  // El aviso no queda pegado al botón.
  const buttonBox = (await practice.boundingBox())!;
  const gap = (await warning.boundingBox())!.y - (buttonBox.y + buttonBox.height);
  expect(gap).toBeGreaterThanOrEqual(12);
  expect(await getExerciseRounds(adult.id)).toEqual([]);

  await write(page, "The train is fast", 7);
  await clearOpenaiRequests();
  await practice.click();
  await expect(page).toHaveURL(/\/practicar\/[0-9a-f-]{36}$/);
  await expect(page.getByText("Reto 1 de 4")).toBeVisible();
  await expect(page.getByText("Preparados por Lemon, una inteligencia artificial.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Completa la frase" })).toBeVisible();

  // Una sola petición, con formato fijo, sin guardar en OpenAI y sin datos de la cuenta.
  const [request] = await openaiRequests();
  const body = request.body as unknown as { store: boolean; text: { format: Record<string, unknown> } };
  expect(body.store).toBe(false);
  expect(body.text.format).toMatchObject({ type: "json_schema", name: "exercises", strict: true });
  expect(request.body.input[0].content).toContain("Learner: The train is fast");
  expect(request.body.instructions).toContain("Create exactly 4");
  expect(JSON.stringify(request.body)).not.toContain(adult.username);

  // Acierto, con su explicación.
  await expect(page.getByRole("button", { name: "Comprobar respuesta" })).toBeDisabled();
  await page.getByRole("button", { name: "Ayuda en español" }).click();
  await expect(page.getByText("Pista de prueba 1.")).toBeVisible();
  await answer(page, /right 1/);
  await expect(page.getByText("¡Muy bien!")).toBeVisible();
  await expect(page.getByText("Explicación de prueba 1.")).toBeVisible();
  await expect(page.getByRole("radio", { name: /right 1/ })).toBeDisabled();
  await page.getByRole("button", { name: "Siguiente reto" }).click();

  // Fallo: dice cuál era la correcta.
  await expect(page.getByRole("heading", { level: 1, name: "¿Qué significa?" })).toBeFocused();
  await answer(page, /wrong A 2/);
  await expect(page.getByText("Casi. ¡Sigue así!")).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "La correcta es" })).toContainText("Has elegido wrong A 2: Por qué falla wrong A 2.");
  await expect(page.getByRole("status").filter({ hasText: "La correcta es" })).toContainText("La correcta es right 2.");

  // Al recargar sigue donde lo dejó, sin poder cambiar lo contestado.
  await page.reload();
  await expect(page.getByText("Reto 3 de 4")).toBeVisible();
  await expect(page.getByText("Situación de prueba 3.")).toBeVisible();
  await answer(page, /right 3/);
  await page.getByRole("button", { name: "Siguiente reto" }).click();
  await answer(page, /wrong B 4/);
  await page.getByRole("button", { name: "Ver el resultado" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Retos completados" })).toBeVisible();
  await expect(page.getByText("2 de 4")).toBeVisible();
  const review = page.getByRole("list").filter({ hasText: "Explicación de prueba 4." });
  await expect(review.getByRole("listitem")).toHaveCount(4);
  await expect(review.getByRole("listitem").nth(1)).toContainText("Para repasar");
  await expect(review.getByRole("listitem").nth(1)).toContainText("Elegiste: wrong A 2");
  await expect(review.getByRole("listitem").nth(1)).toContainText("Por qué falla wrong A 2.");

  const [round] = await getExerciseRounds(adult.id);
  expect(round).toMatchObject({ source: "conversacion", topic: "Trains", provider: "openai", total: 4, answered: 4, correct: 2 });
  expect(round.completed_at).not.toBeNull();
  const usage = await getUsageRows(adult.id);
  expect(usage.filter((row) => row.input_tokens === 2000)).toEqual([
    expect.objectContaining({ provider: "openai", output_tokens: 700 }),
  ]);

  await page.getByRole("link", { name: "Seguir con la conversación" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Trains" })).toBeVisible();
});

test("un menor con el permiso 3 anterior hace retos de ejemplo, sin IA", async ({ page }) => {
  const kid = await createTestStudent({ mustChangePassword: false, guardianId: adminAccount.id });
  await grantTestConsent(kid.id, adminAccount.id, "ia", "2026-12-v5");
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Animals");
  for (const [i, text] of ["I like cats", "My cat is black", "Cats are cute"].entries()) {
    await write(page, text, 3 + i * 2);
  }
  await clearOpenaiRequests();
  await expect(page.getByText("4 retos rápidos de ejemplo.")).toBeVisible();
  await page.getByRole("button", { name: "Practicar lo de hoy" }).click();
  await expect(page.getByText("Retos de ejemplo.")).toBeVisible();
  await expect(page.getByText("Reto 1 de 4")).toBeVisible();
  expect(await openaiRequests()).toEqual([]);
  const [round] = await getExerciseRounds(kid.id);
  expect(round).toMatchObject({ provider: "demo", total: 4 });
});

test("cada ronda cuenta en el límite diario, y al borrar la conversación se borran sus retos", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Food");
  for (const [i, text] of ["I like pizza", "And pasta", "Ice cream too"].entries()) {
    await write(page, text, 3 + i * 2);
  }
  const before = await getRepliesToday(adult.id);
  await page.getByRole("button", { name: "Practicar lo de hoy" }).click();
  await expect(page.getByText("Reto 1 de 4")).toBeVisible();
  expect(await getRepliesToday(adult.id)).toBe(before + 1);

  await page.goBack();
  await expect(page.getByRole("heading", { level: 1, name: "Food" })).toBeVisible();
  await page.getByRole("button", { name: "Borrar esta conversación" }).click();
  await page.getByRole("button", { name: "Sí, borrar" }).click();
  await expect(page).toHaveURL(/\/historial/);
  expect(await getExerciseRounds(adult.id)).toEqual([]);
});

test("practicar un tema: se eligen varios, 8 retos cuentan como dos y la otra ronda no repite", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: /Practicar un tema/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Practicar un tema" })).toBeVisible();

  // Las ideas se suman a lo escrito y se pueden quitar.
  const topic = page.getByLabel("¿Qué quieres practicar?");
  await topic.fill("food vocabulary");
  await page.getByRole("button", { name: "Past simple", exact: true }).click();
  await page.getByRole("button", { name: "Comparatives" }).click();
  await expect(topic).toHaveValue("food vocabulary, Past simple, Comparatives");
  await page.getByRole("button", { name: "Comparatives" }).click();
  await expect(topic).toHaveValue("food vocabulary, Past simple");

  await page.getByRole("radio", { name: /8 retos/ }).check();
  await page.getByRole("button", { name: "Preparar los retos" }).click();
  await expect(page.getByText("Reto 1 de 8")).toBeVisible();
  expect(await getRepliesToday(adult.id)).toBe(2);
  const [first] = await openaiRequests();
  expect(first.body.input[0].content).toBe("Topic to practise (written by the learner): food vocabulary, Past simple");
  expect(first.body.instructions).toContain("Create exactly 8");
  expect(JSON.stringify(first.body)).not.toContain(adult.username);

  for (let i = 1; i <= 8; i++) {
    await answer(page, new RegExp(`right ${i}`));
    await page.getByRole("button", { name: i === 8 ? "Ver el resultado" : "Siguiente reto" }).click();
  }
  await expect(page.getByText("8 de 8")).toBeVisible();

  // Otra ronda: mismo tema y tamaño, con las frases anteriores para no repetirlas.
  const firstUrl = page.url();
  await page.getByRole("button", { name: "Otra ronda del mismo tema" }).click();
  await expect(page).not.toHaveURL(firstUrl);
  // Next conserva oculta la ronda anterior: solo cuenta la visible.
  await expect(page.getByText("Reto 1 de 8").filter({ visible: true })).toBeVisible();
  const requests = await openaiRequests();
  expect(requests[1].body.input[0].content).toMatch(/Already practised, create different ones:[^]*- Fake sentence 1 /);

  await page.goto("/practicar");
  const rounds = page.getByRole("region", { name: "Tus últimas rondas" }).getByRole("listitem");
  await expect(rounds).toHaveCount(2);
  await expect(rounds.first()).toContainText("Sin terminar: 0 de 8 contestados");
  await expect(rounds.nth(1)).toContainText("8 de 8 aciertos");

  // La ficha del tutor lo enseña.
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, adminAccount.username, adminAccount.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/admin/cuentas/${adult.id}`);
  await expect(page.getByRole("region", { name: "Retos" })).toContainText("Tema: food vocabulary, Past simple");
});

test("si falla o Lemon se niega, se avisa, se conserva el tema y no se guarda ninguna ronda", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/practicar");
  const topic = page.getByLabel("¿Qué quieres practicar?");
  for (const [text, message] of [
    ["averia", "Lemon no ha podido preparar los retos."],
    ["negativa", "Lemon no puede preparar retos con esto."],
  ]) {
    await topic.fill(text);
    await page.getByRole("button", { name: "Preparar los retos" }).click();
    await expect(page.locator("main").getByRole("alert").filter({ hasText: message })).toBeVisible();
    await expect(topic).toHaveValue(text);
  }
  expect(await getExerciseRounds(adult.id)).toEqual([]);
});

test("un menor practica un tema solo con el permiso 3 nuevo", async ({ page }) => {
  const teen = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  await login(page, teen.username, teen.password);
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: /Practicar un tema/ }).click();
  await expect(page.getByText("Todavía no puedes pedir un tema.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Preparar los retos" })).toHaveCount(0);

  await grantTestConsent(teen.id, adminAccount.id, "ia", "2026-12-v6");
  await page.reload();
  await expect(page.getByText("Tu tutor puede ver los temas")).toBeVisible();
  await page.getByRole("button", { name: "Present simple" }).click();
  await page.getByRole("button", { name: "Preparar los retos" }).click();
  await expect(page.getByText("Reto 1 de 4")).toBeVisible();
  expect((await openaiRequests())[0].body.instructions).toContain("14 to 17 years old");
});
