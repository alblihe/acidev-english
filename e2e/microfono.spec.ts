import { expect, test, type Page } from "@playwright/test";

import {
  appAlert,
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  getTranscriptionUsage,
  grantTestConsent,
  login,
  openaiRequests,
  setTranscription,
  type TestAccount,
} from "./helpers";

// Micrófono (D-031), con un micrófono simulado de Chromium y el OpenAI falso.
test.use({
  launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
  permissions: ["microphone"],
});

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

/** Solo las peticiones del micrófono: el saludo de Lemon también pasa por el OpenAI falso. */
async function transcriptionRequests() {
  return (await openaiRequests()).filter((request) => request.path === "/v1/audio/transcriptions");
}

function messages(page: Page) {
  return page.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem");
}

function draft(page: Page) {
  return page.getByLabel("Tu mensaje (en inglés si puedes)");
}

async function startTopic(page: Page, topic: string) {
  await page.getByLabel("Tema o situación").fill(topic);
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: topic })).toBeVisible();
}

async function record(page: Page) {
  await page.getByRole("button", { name: "Hablar" }).click();
  await expect(page.getByText(/Escuchando… 0:0\d de 1:00/)).toBeVisible();
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Terminar" }).click();
}

test("un adulto habla: el texto aparece en el cuadro para revisarlo y no se envía solo", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Trains");
  await expect(messages(page)).toHaveCount(1);

  await draft(page).fill("Hello!");
  await record(page);
  await expect(draft(page)).toHaveValue("Hello! I like trains");
  await expect(draft(page)).toBeFocused();
  await expect(messages(page)).toHaveCount(1);

  const [request] = await transcriptionRequests();
  expect(request.authorization).toBe("Bearer clave-de-prueba");
  const { fields, filename } = (request as unknown as { multipart: { fields: Record<string, unknown>; filename: string } }).multipart;
  expect(fields.model).toBe("gpt-transcribe");
  expect(fields["languages[]"]).toEqual(["en", "es"]);
  expect(filename).toMatch(/^voz\.(webm|ogg|mp4)$/);
  expect(JSON.stringify(request)).not.toContain(adult.username);

  // Se cobran los segundos grabados; el audio y el texto no se guardan.
  const [usage] = await getTranscriptionUsage(adult.id);
  expect(usage.model).toBe("gpt-transcribe");
  expect(usage.seconds).toBeGreaterThanOrEqual(1);
  expect(usage.seconds).toBeLessThanOrEqual(5);
  expect(Number(usage.cost_usd)).toBeCloseTo((usage.seconds / 60) * 0.0045, 6);

  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(messages(page)).toHaveCount(3);
  await expect(messages(page).nth(1)).toContainText("Hello! I like trains");
});

test("cancelar no envía nada, y los fallos se explican sin perder lo escrito", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Weather");

  await page.getByRole("button", { name: "Hablar" }).click();
  await expect(page.getByText(/Escuchando…/)).toBeVisible();
  await page.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("button", { name: "Hablar" })).toBeEnabled();
  expect(await transcriptionRequests()).toEqual([]);

  await draft(page).fill("It is sunny");
  await setTranscription("averia");
  await record(page);
  await expect(appAlert(page)).toContainText("No se ha podido pasar tu voz a texto.");
  await expect(draft(page)).toHaveValue("It is sunny");
  expect(await getTranscriptionUsage(adult.id)).toEqual([]);

  await setTranscription("vacia");
  await record(page);
  await expect(appAlert(page)).toContainText("No te he oído bien.");
  await expect(draft(page)).toHaveValue("It is sunny");
});

test("un menor sin el permiso 4 no ve el micrófono ni puede usarlo; con él, sí", async ({ page }) => {
  const kid = await createTestStudent({ mustChangePassword: false, guardianId: adminAccount.id });
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Pets");
  await expect(page.getByRole("button", { name: "Hablar" })).toHaveCount(0);

  // Tampoco llamando directamente a la ruta.
  const response = await page.request.post("/api/transcripcion", {
    multipart: { audio: { name: "voz.webm", mimeType: "audio/webm", buffer: Buffer.from("audio") }, segundos: "1" },
  });
  expect(response.status()).toBe(403);
  expect(await openaiRequests()).toEqual([]);

  await grantTestConsent(kid.id, adminAccount.id, "microfono");
  await page.reload();
  await record(page);
  await expect(draft(page)).toHaveValue("I like trains");
});

test("el tutor ve el permiso 4 en la ficha y puede retirarlo", async ({ page }) => {
  const teen = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  await grantTestConsent(teen.id, adminAccount.id, "microfono");
  await login(page, adminAccount.username, adminAccount.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/admin/cuentas/${teen.id}`);

  const permissions = page.getByRole("region", { name: "Permisos del tutor" });
  await expect(permissions.getByLabel("Seleccionar 4. Micrófono")).toBeVisible();
  await permissions.getByLabel("Seleccionar 4. Micrófono").check();
  await permissions.getByRole("button", { name: "Retirar seleccionados (1)" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Ya no puede usar el micrófono" })).toBeVisible();
  await expect(permissions.getByLabel("Seleccionar 4. Micrófono")).toHaveCount(0);
});
