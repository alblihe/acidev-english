import { expect, test, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

import {
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  grantTestConsent,
  login,
  type TestAccount,
} from "./helpers";

// Pronunciación (D-064), con el micrófono simulado de Chromium y el Azure falso.
test.use({
  launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
  permissions: ["microphone"],
});

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

let guardian: TestAccount;

test.beforeAll(async () => {
  guardian = await createTestAdmin();
});

test.afterAll(async () => {
  await deleteTestAccounts();
});

type AzureRequest = {
  path?: string;
  assessment?: { ReferenceText?: string };
  contentType?: string;
  bytes?: number;
  riff?: string;
};

async function assessmentRequests(): Promise<AzureRequest[]> {
  const all = (await (await fetch(process.env.AZURE_SPEECH_TEST_URL!)).json()) as AzureRequest[];
  return all.filter((request) => request.path?.startsWith("/speech/recognition"));
}

async function attempts(userId: string) {
  const { data } = await admin.from("pronunciation_attempts").select("phrase, seconds, score").eq("user_id", userId);
  return data ?? [];
}

async function record(page: Page, number: number) {
  await page.getByRole("button", { name: `Grabar la frase ${number}` }).click();
  const stop = page.getByRole("button", { name: /^Terminar/ });
  await expect(stop).toBeVisible();
  await page.waitForTimeout(1500);
  await stop.click();
}

test("un adulto se graba: nota por palabra, sin su nombre y sin guardar la grabación", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${adult.username}!` })).toBeVisible();

  await page.getByRole("link", { name: "Pronunciación" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pronunciación" })).toBeVisible();
  // Primero, los de su nivel.
  await expect(page.getByRole("list", { name: "Grupos de frases" }).getByRole("listitem").first()).toContainText(
    "La th",
  );
  await page.getByRole("link", { name: /^La th Thank/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "La th" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "El truco" })).toBeVisible();

  const before = (await assessmentRequests()).length;
  await record(page, 2);
  const phrase = page.getByRole("list", { name: "Frases" }).getByRole("listitem").filter({ hasText: "Frase 2" });
  await expect(phrase.getByText("¡Muy bien! Nota: 84 de 100")).toBeFocused();
  const words = phrase.getByRole("list", { name: "Nota de cada palabra" }).getByRole("listitem");
  await expect(words).toHaveText(["i 95, bien", "think 42, repítela", "it's 70, casi", "thursday 95, bien"]);
  await expect(phrase.getByText("Tu mejor nota: 84")).toBeVisible();
  await expectNoHorizontalScroll(page);

  // A Azure solo le llegan la frase y el audio en WAV de 16 kHz.
  const sent = (await assessmentRequests()).slice(before);
  expect(sent).toHaveLength(1);
  expect(sent[0].assessment?.ReferenceText).toBe("I think it's Thursday.");
  expect(sent[0].contentType).toContain("samplerate=16000");
  expect(sent[0].riff).toBe("RIFF");
  expect(JSON.stringify(sent)).not.toContain(adult.username);
  // Se guardan la frase, los segundos y las notas; nunca la grabación.
  expect(await attempts(adult.id)).toEqual([{ phrase: "la-th:1", seconds: expect.any(Number), score: 84 }]);

  // Si Azure falla, se avisa y no se guarda nada.
  await record(page, 1);
  await expect(page.getByRole("list", { name: "Frases" }).getByRole("alert")).toHaveText(
    "No se ha podido evaluar la grabación. Inténtalo otra vez.",
  );
  expect(await attempts(adult.id)).toHaveLength(1);

  await page.getByRole("link", { name: "Todos los grupos" }).click();
  await expect(page.getByRole("link", { name: /^La th Thank/ })).toContainText("Bien: 1 de 5");
});

test("sin voz se pide repetir, y un menor de 14 necesita el permiso 5", async ({ page }) => {
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: guardian.id });
  await login(page, kid.username, kid.password);
  await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${kid.username}!` })).toBeVisible();

  await page.goto("/pronunciacion");
  await expect(page.getByText("Pide a tu madre, padre o tutor que active el permiso 5")).toBeVisible();
  await expect(page.getByRole("list", { name: "Grupos de frases" })).toHaveCount(0);
  await page.goto("/pronunciacion/s-al-empezar");
  await expect(page).toHaveURL(/\/pronunciacion$/);
  // El servidor tampoco lo acepta.
  const response = await page.request.post("/api/pronunciacion", {
    multipart: { frase: "s-al-empezar:0", audio: { name: "a.wav", mimeType: "audio/wav", buffer: Buffer.alloc(100) } },
  });
  expect(response.status()).toBe(403);

  await grantTestConsent(kid.id, guardian.id, "pronunciacion");
  await page.goto("/pronunciacion/s-al-empezar");
  await expect(page.getByRole("heading", { level: 1, name: "Empezar con s" })).toBeVisible();
  await record(page, 2);
  await expect(page.getByText("No se ha oído ninguna frase.")).toBeFocused();
  expect(await attempts(kid.id)).toEqual([{ phrase: "s-al-empezar:1", seconds: expect.any(Number), score: null }]);
});
