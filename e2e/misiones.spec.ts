import { expect, test, type Page } from "@playwright/test";

import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getUsageRows,
  login,
  openaiRequests,
} from "./helpers";

// Misiones de conversación (D-062): en modo demostración y con el OpenAI falso.

test.beforeEach(async () => {
  await clearOpenaiRequests();
});

test.afterAll(async () => {
  await deleteTestAccounts();
});

function messages(page: Page) {
  return page.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem");
}

async function send(page: Page, text: string) {
  const before = await messages(page).count();
  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill(text);
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(messages(page)).toHaveCount(before + 2);
  await expect(page.getByRole("button", { name: "Enviar" })).toBeEnabled();
}

async function startMission(page: Page, title: string) {
  await page.goto("/conversaciones");
  await expect(page.getByRole("heading", { level: 2, name: "Practica una situación real" })).toBeVisible();
  await page.getByRole("button", { name: `Empezar la misión «${title}»` }).click();
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
}

const goals = (page: Page) => page.getByRole("list", { name: "Objetivos", exact: true }).getByRole("listitem");

test("una misión en modo demostración: objetivos, pistas de Lemon y resultado", async ({ page }) => {
  const guardian = await createTestAdmin();
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: guardian.id });
  await login(page, student.username, student.password);
  await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${student.username}!` })).toBeVisible();

  // Se ofrecen las de su nivel; las demás, plegadas.
  await page.goto("/conversaciones");
  await expect(page.getByRole("button", { name: "Empezar la misión «Un helado, por favor»" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Empezar la misión «En la cafetería»" })).toBeHidden();
  await page.getByText("Misiones de otros niveles").click();
  await expect(page.getByRole("button", { name: "Empezar la misión «En la cafetería»" })).toBeVisible();
  await expectNoHorizontalScroll(page);

  await startMission(page, "Un helado, por favor");
  await expect(messages(page).first()).toContainText("Welcome to my ice cream stand");
  await expect(goals(page)).toHaveText(["Pide un helado de un sabor", "Pregunta cuánto cuesta", "Da las gracias"]);
  // Sin mensajes del alumno no se puede terminar.
  await expect(page.getByRole("button", { name: "Terminar la misión" })).toBeDisabled();

  await send(page, "A chocolate ice cream, please");
  await expect(messages(page).last()).toContainText("ask how much it is");
  await send(page, "How much is it?");
  await expect(messages(page).last()).toContainText("say thank you");

  await page.getByRole("button", { name: "Terminar la misión" }).click();
  await expect(page.getByRole("heading", { level: 3, name: "Has cumplido 2 de 3 objetivos" })).toBeFocused();
  await expect(goals(page)).toHaveText([
    "Hecho: Pide un helado de un sabor",
    "Hecho: Pregunta cuánto cuesta",
    "Pendiente: Da las gracias",
  ]);
  await expect(messages(page).last()).toContainText("Resultado de la misión");
  await expect(messages(page).last()).toContainText("Resultado de ejemplo");
  // Terminada, ya no se escribe: se repite o se elige otra.
  await expect(page.getByLabel("Tu mensaje (en inglés si puedes)")).toHaveCount(0);
  await expectNoHorizontalScroll(page);

  // Sigue terminada al volver, y el servidor no acepta más mensajes.
  const url = page.url();
  await page.reload();
  await expect(page.getByRole("heading", { level: 3, name: "Has cumplido 2 de 3 objetivos" })).toBeVisible();
  const id = url.split("/").at(-1);
  const response = await page.request.post(`/api/conversaciones/${id}/turno`, {
    data: { kind: "mensaje", content: "Thank you!" },
  });
  expect(response.status()).toBe(409);

  await page.getByRole("button", { name: "Repetir la misión" }).click();
  await expect(page).not.toHaveURL(url);
  await expect(page.getByRole("heading", { level: 1, name: "Un helado, por favor" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Terminar la misión" })).toBeDisabled();
});

test("una misión con IA: Lemon recibe el papel y los objetivos, y el resultado solo corrige lo que escribió", async ({
  page,
}) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${adult.username}!` })).toBeVisible();

  await startMission(page, "En la cafetería");
  const [start] = await openaiRequests();
  expect(start.body.instructions).toContain("role-play mission");
  expect(start.body.instructions).toContain("a waiter in a small café");
  expect(start.body.instructions).toContain("Ask for the bill");
  expect(JSON.stringify(start.body)).not.toContain(adult.username);

  await send(page, "I want coffee and cake");
  await page.getByRole("button", { name: "Terminar la misión" }).click();
  await expect(page.getByRole("heading", { level: 3, name: "Has cumplido 2 de 3 objetivos" })).toBeFocused();

  const check = (await openaiRequests()).at(-1)!;
  expect((check.body.text as { format: { name: string } }).format.name).toBe("mission_result");
  expect(check.body.input[0].content).toContain("Learner: I want coffee and cake");
  expect(JSON.stringify(check.body)).not.toContain(adult.username);

  const result = messages(page).last();
  await expect(result).toContainText("«I want» → «Better version». Regla de prueba.");
  await expect(result).toContainText("Resumen de prueba de la misión.");
  await expect(result).not.toContainText("palabras que no están");
  await expect(goals(page).nth(1)).toHaveText("Pendiente: Pregunta si tienen algo sin un ingrediente");

  // Cuenta como una respuesta más de Lemon: inicio, mensaje y resultado.
  expect(await getUsageRows(adult.id)).toHaveLength(3);
});
