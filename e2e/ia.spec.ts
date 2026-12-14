import { expect, test, type Page } from "@playwright/test";

import {
  addCostToday,
  appAlert,
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  deleteUsage,
  getConsents,
  getUsageRows,
  login,
  openaiRequests,
  type TestAccount,
} from "./helpers";

// Lemon con IA, contra el OpenAI falso (e2e/openai-falso.mjs). Nunca se usa la clave real.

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

function messages(page: Page) {
  return page.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem");
}

async function startTopic(page: Page, topic: string) {
  await page.getByLabel("Tema o situación").fill(topic);
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: topic })).toBeVisible();
}

async function write(page: Page, text: string) {
  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill(text);
  await page.getByRole("button", { name: "Enviar" }).click();
}

test("un adulto habla con la IA: sin datos de la cuenta, sin guardar en OpenAI y con su coste", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await startTopic(page, "Travelling by train");
  await expect(page.getByText("Modo demostración.")).toHaveCount(0);
  await expect(page.getByText("Puedes preguntarle lo que quieras:")).toBeVisible();
  await expect(messages(page).first()).toContainText("AI reply number 1");
  await expect(messages(page).first()).not.toContainText("Ejemplo");

  await write(page, "I like trains");
  await expect(messages(page)).toHaveCount(3);
  await expect(messages(page).nth(2)).toContainText('you said "I like trains"');

  await page.getByRole("button", { name: "Explícamelo en español" }).click();
  await expect(messages(page)).toHaveCount(4);
  await expect(messages(page).nth(3)).toContainText("AI reply number 3");

  const [first, second, third] = await openaiRequests();
  expect(first.body.input).toEqual([{ role: "user", content: "Hi!" }]);
  // La explicación termina con la petición del alumno, que no se guarda como mensaje.
  expect(third.body.instructions).toContain("Write in Spanish");
  expect(third.body.input.at(-2)).toEqual({ role: "assistant", content: expect.stringContaining("AI reply number 2") });
  expect(third.body.input.at(-1)).toEqual({ role: "user", content: "Explícamelo en español, por favor." });
  expect(first.path).toBe("/v1/responses");
  expect(first.authorization).toBe("Bearer clave-de-prueba");
  expect(first.body).toMatchObject({ model: "gpt-6-luna", stream: true, store: false, reasoning: { effort: "none" } });
  expect(first.body.instructions).toContain("«Travelling by train»");
  expect(first.body.instructions).toContain("The learner is an adult.");
  expect(first.body.instructions).toContain("in English, even if they asked in Spanish");
  expect(first.body.instructions).toContain("do not give your own opinion");
  expect(second.body.input).toEqual([
    { role: "assistant", content: expect.stringContaining("AI reply number 1") },
    { role: "user", content: "I like trains" },
  ]);
  for (const request of [first, second, third]) {
    const sent = JSON.stringify(request.body);
    expect(sent).not.toContain(adult.username);
    expect(sent).not.toContain(adult.id);
    expect(request.body.safety_identifier).toMatch(/^[0-9a-f]{64}$/);
  }

  // (1000 − 200) × 0,10 + 200 × 0,01 + 100 × 0,50 = 132 millonésimas de dólar.
  const rows = await getUsageRows(adult.id);
  expect(rows).toHaveLength(3);
  for (const row of rows) {
    expect(row).toMatchObject({ provider: "openai", model: "gpt-6-luna", input_tokens: 1000, output_tokens: 100 });
    expect(Number(row.cost_usd)).toBeCloseTo(0.000132, 9);
  }
});

test("un menor sin el permiso 3 sigue en modo demostración y no envía nada", async ({ page, browser }) => {
  const teen = await createTestStudent({ mustChangePassword: false });
  await login(page, teen.username, teen.password);
  await startTopic(page, "Football");
  await expect(page.getByText("Responderá de verdad cuando tu madre, padre o tutor dé su permiso.")).toBeVisible();
  await expect(messages(page).first()).toContainText("Ejemplo");
  await expect(page.getByText("Puedes preguntarle lo que quieras:")).toHaveCount(0);
  expect(await openaiRequests()).toEqual([]);

  // El tutor da el permiso 3: la siguiente respuesta ya es de la IA.
  const context = await browser.newContext();
  const adminPage = await context.newPage();
  await login(adminPage, adminAccount.username, adminAccount.password);
  await expect(adminPage).toHaveURL(/\/$/);
  await adminPage.goto(`/admin/cuentas/${teen.id}`);
  const panel = adminPage.getByRole("region", { name: "Permisos del tutor" });
  // Permisos 3 y 4, más la declaración del tutor.
  await panel.getByRole("button", { name: "Dar permisos que faltan" }).click();
  await expect(panel.getByRole("checkbox")).toHaveCount(3);
  await panel.getByLabel("3. Respuestas con inteligencia artificial").check();
  await panel.getByRole("button", { name: "Guardar permisos" }).click();
  await expect(panel.getByText(/hace falta|Marca/)).toBeVisible();
  await panel.getByLabel("3. Respuestas con inteligencia artificial").check();
  await panel.getByLabel("Declaro que soy madre, padre o tutor legal de este alumno.").check();
  await panel.getByRole("button", { name: "Guardar permisos" }).click();
  await expect(adminPage.getByRole("status")).toHaveText("Permisos guardados.");
  expect(await getConsents(teen.id)).toEqual(["ia 2026-12-v5 vigente"]);

  await page.reload();
  await expect(page.getByText("Modo demostración.")).toHaveCount(0);
  await write(page, "I play on Saturdays");
  await expect(messages(page)).toHaveCount(3);
  await expect(messages(page).nth(2)).toContainText('you said "I play on Saturdays"');
  expect((await openaiRequests())[0].body.instructions).toContain("14 to 17 years old");

  // Al retirarlo, vuelve el modo demostración en la siguiente respuesta.
  await panel.getByLabel("Seleccionar 3. Respuestas con inteligencia artificial").check();
  await panel.getByRole("button", { name: "Retirar seleccionados (1)" }).click();
  await expect(adminPage.getByRole("status")).toContainText("Lemon solo dará respuestas de ejemplo");
  await write(page, "And you?");
  await expect(messages(page)).toHaveCount(5);
  await expect(messages(page).nth(4)).toContainText("Ejemplo");
  expect(await openaiRequests()).toHaveLength(1);
  await context.close();
});

test("si la IA falla o se corta, no se guarda nada y se puede reintentar", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await startTopic(page, "Music");

  for (const text of ["averia", "cortada"]) {
    await write(page, text);
    await expect(appAlert(page)).toContainText("Lemon no ha podido responder.");
    await expect(page.getByRole("button", { name: "Reintentar la respuesta de Lemon" })).toBeVisible();
  }
  // Si el filtro de OpenAI rechaza la petición, el aviso es otro: repetir no sirve.
  await write(page, "rechazada");
  await expect(appAlert(page)).toContainText("Lemon no puede responder a esto.");
  await page.reload();
  // El saludo y los tres mensajes del alumno; ninguna respuesta a medias.
  await expect(messages(page)).toHaveCount(4);
  expect((await getUsageRows(adult.id)).length).toBe(1);

  // Si el modelo se niega, su respuesta se muestra y se guarda como cualquier otra.
  await write(page, "negativa");
  await expect(messages(page)).toHaveCount(6);
  await expect(messages(page).nth(5)).toContainText("Sorry, I can't help with that.");
  expect((await getUsageRows(adult.id)).length).toBe(2);
});

test("al llegar al presupuesto del mes, Lemon no responde y no se llama a OpenAI", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await startTopic(page, "Cooking");
  await clearOpenaiRequests();
  await addCostToday(adult.id, 5);
  try {
    await write(page, "I like soup");
    await expect(appAlert(page)).toContainText("Lemon ha llegado al límite de uso de este mes.");
    expect(await openaiRequests()).toEqual([]);
  } finally {
    await deleteUsage(adult.id);
  }
});

test("crear una cuenta de 14 a 17 con los permisos 3 y 4 opcionales", async ({ page }) => {
  await login(page, adminAccount.username, adminAccount.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/admin/cuentas/nueva");
  await page.getByLabel("14 a 17 años").check();
  const consent = page.getByRole("group", { name: "Consentimiento de madre, padre o tutor legal" });
  await expect(consent.getByRole("checkbox")).toHaveCount(3);
  await expect(consent).toContainText("Con 14 años o más, el alumno puede usar su cuenta sin tu permiso.");
});
