import { expect, test, type Page } from "@playwright/test";

import {
  appAlert,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  fillDailyUsage,
  getConversations,
  login,
  makeReviewDue,
  type TestAccount,
} from "./helpers";

// Todas estas pruebas usan el modo demostración: sin IA y sin coste.

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function loggedInStudent(page: Page) {
  const student = await createTestStudent({ mustChangePassword: false });
  await login(page, student.username, student.password);
  await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${student.username}!` })).toBeVisible();
  return student;
}

/** Empieza una conversación con una de las ideas propuestas. */
async function startWithIdea(page: Page, idea: string) {
  await page.getByRole("link", { name: "Hablar con Lemon" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hablar con Lemon" })).toBeVisible();
  await page.getByRole("button", { name: idea }).click();
  await expect(page.getByRole("heading", { level: 1, name: idea })).toBeVisible();
}

function messages(page: Page) {
  return page.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem");
}

async function send(page: Page, text: string) {
  const before = await messages(page).count();
  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill(text);
  await page.getByRole("button", { name: "Enviar" }).click();
  // Mensaje del alumno + respuesta de Lemon ya guardada.
  await expect(messages(page)).toHaveCount(before + 2);
  await expect(page.getByRole("button", { name: "Enviar" })).toBeEnabled();
}

test("se empieza una conversación con una idea y Lemon saluda en modo demostración", async ({ page }) => {
  await loggedInStudent(page);
  await startWithIdea(page, "Mis aficiones");

  await expect(page.getByRole("note")).toContainText("Modo demostración");
  await expect(messages(page)).toHaveCount(1);
  await expect(messages(page).first()).toContainText("Mis aficiones");
  await expect(messages(page).first()).toContainText("Ejemplo");
});

test("se empieza una conversación con un tema libre y el tema vacío da error", async ({ page }) => {
  await loggedInStudent(page);
  await page.getByRole("link", { name: "Hablar con Lemon" }).click();

  // El campo es obligatorio en el navegador; sin esa ayuda, el servidor también lo comprueba.
  await page.getByLabel("¿De qué quieres hablar?").evaluate((el) => el.removeAttribute("required"));
  await page.getByRole("button", { name: "Empezar a hablar" }).click();
  await expect(appAlert(page)).toHaveText("Escribe de qué quieres hablar o elige una idea.");

  await page.getByLabel("¿De qué quieres hablar?").fill("My favourite football team");
  await page.getByRole("button", { name: "Empezar a hablar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "My favourite football team" })).toBeVisible();
});

test("se conversa, se guarda el historial y se puede continuar desde el inicio", async ({ page }) => {
  await loggedInStudent(page);
  await startWithIdea(page, "Mi comida favorita");

  await send(page, "I like pizza");
  await expect(messages(page).nth(1)).toContainText("I like pizza");
  await expect(page.getByLabel("Tu mensaje (en inglés si puedes)")).toHaveValue("");
  await expect(page.getByLabel("Tu mensaje (en inglés si puedes)")).toBeFocused();

  // Intro también envía.
  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill("And pasta");
  await page.keyboard.press("Enter");
  await expect(messages(page)).toHaveCount(5);

  await page.goto("/");
  await page.getByRole("link", { name: "Continuar: Mi comida favorita" }).click();
  await expect(messages(page)).toHaveCount(5);
  await expect(messages(page).nth(3)).toContainText("And pasta");
});

test("un mensaje vacío no se envía", async ({ page }) => {
  await loggedInStudent(page);
  await startWithIdea(page, "Presentarme");

  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(appAlert(page)).toContainText("Escribe un mensaje antes de enviarlo.");
  await expect(messages(page)).toHaveCount(1);
});

test("«Explícamelo en español» añade una explicación", async ({ page }) => {
  await loggedInStudent(page);
  await startWithIdea(page, "Animales y mascotas");

  await page.getByRole("button", { name: "Explícamelo en español" }).click();
  await expect(messages(page)).toHaveCount(2);
  await expect(messages(page).last()).toContainText("Explicación en español");
  await expect(page.getByRole("button", { name: "Explícamelo en español" })).toHaveCount(0);
});

test("el repaso opcional se puede hacer, posponer o descartar", async ({ page }) => {
  const student = await loggedInStudent(page);
  await startWithIdea(page, "Mi día en el colegio");
  await send(page, "I go to school by bus");

  await makeReviewDue(student.id);
  await page.reload();
  const review = page.getByRole("region", { name: "¿Hacemos un repaso rápido?" });

  await review.getByRole("button", { name: "Sí, repasar" }).click();
  await expect(messages(page).last()).toContainText("Repaso");
  await expect(review).toHaveCount(0);

  await makeReviewDue(student.id);
  await page.reload();
  await review.getByRole("button", { name: "Más tarde" }).click();
  await expect(review).toHaveCount(0);
  await page.reload();
  await expect(review).toHaveCount(0);
  const [postponed] = await getConversations(student.id);
  expect(postponed.next_review_at).toBe(1 + 5);

  await makeReviewDue(student.id);
  await page.reload();
  await review.getByRole("button", { name: "Seguir sin repasar" }).click();
  await expect(review).toHaveCount(0);
  const [dismissed] = await getConversations(student.id);
  expect(dismissed.next_review_at).toBeNull();
});

test("al llegar al límite diario, el mensaje no se pierde y se avisa", async ({ page }) => {
  const student = await loggedInStudent(page);
  await startWithIdea(page, "Presentarme");
  await fillDailyUsage(student.id, 40);

  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill("Hello again");
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(appAlert(page)).toContainText("¡Mañana seguimos!");
  await expect(messages(page)).toHaveCount(1);
  await expect(page.getByLabel("Tu mensaje (en inglés si puedes)")).toHaveValue("Hello again");

  // Tampoco se puede empezar otra conversación.
  await page.goto("/conversaciones");
  await page.getByRole("button", { name: "Mis aficiones" }).click();
  await expect(appAlert(page)).toContainText("¡Mañana seguimos!");
});

test("nadie más puede abrir una conversación ajena", async ({ page, browser }) => {
  const owner = await loggedInStudent(page);
  await startWithIdea(page, "De viaje: en el hotel");
  const [conversation] = await getConversations(owner.id);

  const otherContext = await browser.newContext();
  const otherPage = await otherContext.newPage();
  const other: TestAccount = await createTestStudent({ mustChangePassword: false });
  await login(otherPage, other.username, other.password);
  await expect(otherPage.getByRole("heading", { level: 1, name: `¡Hola, ${other.username}!` })).toBeVisible();

  await otherPage.goto(`/conversaciones/${conversation.id}`);
  await expect(otherPage.getByRole("heading", { level: 1, name: "No encontramos esta página" })).toBeVisible();

  const response = await otherPage.request.post(`/api/conversaciones/${conversation.id}/turno`, {
    data: { kind: "mensaje", content: "Intruso" },
  });
  expect(response.status()).toBe(404);
  await otherContext.close();
});

test("una conversación se puede borrar tras confirmarlo", async ({ page }) => {
  const student = await loggedInStudent(page);
  await startWithIdea(page, "Mis aficiones");

  await page.getByRole("button", { name: "Borrar esta conversación" }).click();
  await expect(page.getByRole("button", { name: "Sí, borrar" })).toBeFocused();
  await page.getByRole("button", { name: "Sí, borrar" }).click();

  await expect(page.getByRole("status").filter({ hasText: "Conversación borrada." })).toBeVisible();
  await expect(page.getByText("Todavía no has empezado ninguna.")).toBeVisible();
  expect(await getConversations(student.id)).toHaveLength(0);
});

test("la conversación se ve sin desplazamiento horizontal a 320 px y en móvil", async ({ page }) => {
  await loggedInStudent(page);
  await startWithIdea(page, "Mis aficiones");
  await send(page, "Supercalifragilisticexpialidocious_without_spaces_at_all_to_test_wrapping");

  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: `test-results/capturas/conversacion-${width}.png`, fullPage: true });
  }
  await page.goto("/conversaciones");
  await expect(page.getByRole("heading", { level: 2, name: "Tus conversaciones" })).toBeVisible();
  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalScroll(page);
  await page.screenshot({ path: "test-results/capturas/conversaciones-320.png", fullPage: true });
});
