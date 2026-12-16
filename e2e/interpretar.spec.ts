import { expect, test, type Page } from "@playwright/test";

import { compareLine } from "../src/lib/scenes/compare";
import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  fakeVoices,
  getTranscriptionUsage,
  getUsageRows,
  login,
  openaiRequests,
  setTranscription,
} from "./helpers";

// «Interpretar un personaje» (D-042), con micrófono simulado y el OpenAI falso.
test.use({
  launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
  permissions: ["microphone"],
});

test.beforeEach(async () => {
  await clearOpenaiRequests();
});

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}

const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { __spoken: { text: string }[] }).__spoken.map(({ text }) => text));
const VOICES = [{ name: "Local A", lang: "en-GB", localService: true }];
const field = (page: Page) => page.getByLabel("Tu frase en inglés");
const reviewed = (page: Page) => page.getByRole("list", { name: "Tus frases" }).getByRole("listitem");

test("la comparación admite formas cortas, cifras y nombres, y marca lo que falta", () => {
  for (const [line, said] of [
    ["I don't know.", "i do not know"],
    ["Where is Toby?", "Where’s Tobi?"],
    ["Two. It says two thousand.", "2. It says 2,000."],
    ["Great. What time is check-out?", "Great, what time is checkout?"],
  ]) {
    expect(compareLine(line, said).perfect, said).toBe(true);
  }
  const wrong = compareLine("Come here, Toby!", "Come big Toby");
  expect(wrong.words.filter(({ ok }) => !ok).map(({ text }) => text)).toEqual(["here,"]);
  expect(wrong.extra).toEqual(["big"]);
  expect(compareLine("Good dog!", "good good dog").perfect).toBe(false);
  expect(compareLine("Where is Toby?", "I like trains").words.every(({ ok }) => !ok)).toBe(true);
});

test("un niño sin micrófono interpreta leyendo: escribe, repite y sigue sin comprobar", async ({ page }) => {
  await fakeVoices(page, VOICES, true);
  const admin = await createTestAdmin();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: admin.id });
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/expresiones/where-is-toby");
  await page.getByRole("link", { name: "Interpretar un personaje" }).click();
  await expect(page.getByRole("heading", { name: "¿Quién quieres ser?" })).toBeVisible();
  await expect(page.getByText("El micrófono no está disponible en esta cuenta.")).toBeVisible();
  await capture(page, "64-interpretar-elegir");

  // El segundo personaje: primero suena la frase del otro.
  await page.getByRole("radio", { name: /2 frases/ }).check();
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect.poll(() => spoken(page)).toEqual(["Where is Toby?"]);
  await expect(page.getByRole("heading", { name: "Te toca" })).toBeFocused();
  await expect(page.getByText("Tu frase 1 de 2")).toBeVisible();
  await expect(page.getByRole("button", { name: "Hablar" })).toHaveCount(0);

  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByText("Escribe tu frase antes de comprobarla.")).toBeVisible();
  await field(page).fill("I know");
  await field(page).press("Enter");
  await expect(page.getByRole("heading", { name: "Casi: mira las palabras marcadas" })).toBeFocused();
  await expect(page.getByText("Faltan o han cambiado: don't")).toBeVisible();
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `65-interpretar-casi-${width}`);
  }
  await page.getByRole("button", { name: "Repetir la frase" }).click();
  await field(page).fill("i do not know");
  await page.getByRole("button", { name: "Comprobar" }).click();
  await expect(page.getByRole("heading", { name: "¡Muy bien! Has dicho toda la frase" })).toBeVisible();
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe("Look! Under the tree!");
  await page.getByRole("button", { name: "Ya la he dicho" }).click();

  // Al terminar suena la última del otro y sale el resumen.
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe("Good dog!");
  await expect(page.getByRole("heading", { name: "¡Escena terminada!" })).toBeFocused();
  await expect(reviewed(page)).toHaveText([/I don't know\..*Bien/, /Come here, Toby!.*Sin comprobar/]);
  await capture(page, "66-interpretar-final");
  expect(await openaiRequests()).toHaveLength(0);
  expect(await getUsageRows(kid.id)).toHaveLength(0);
});

test("un adulto interpreta de memoria, con pistas y con el micrófono", async ({ page }) => {
  await fakeVoices(page, VOICES, true);
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/expresiones/where-is-toby/interpretar");
  await page.getByRole("radio", { name: /De memoria/ }).check();
  await page.getByRole("button", { name: "Empezar" }).click();

  // Empieza él: solo ve la traducción.
  const turn = page.getByRole("region", { name: "Te toca" });
  await expect(turn.getByText("¿Dónde está Toby?")).toBeVisible();
  await expect(turn.getByText("Where is Toby?")).toHaveCount(0);
  await page.getByRole("button", { name: "Dame una pista" }).click();
  await expect(turn.getByText("W… i… T…?")).toBeVisible();
  await capture(page, "67-interpretar-memoria");

  const speak = async () => {
    await page.getByRole("button", { name: "Hablar" }).click();
    await expect(page.getByText(/Escuchando… 0:0\d/)).toBeVisible();
    await page.waitForTimeout(1200);
    await page.getByRole("button", { name: "Terminar" }).click();
  };
  await setTranscription("averia");
  await speak();
  await expect(page.getByText("No se ha podido pasar tu voz a texto.")).toBeVisible();
  await setTranscription("escena");
  await speak();
  await expect(page.getByRole("heading", { name: "¡Muy bien! Has dicho toda la frase" })).toBeVisible();
  await expect(page.getByText("He entendido: «Where's Tobi»")).toBeVisible();

  await page.getByRole("button", { name: "Seguir" }).click();
  await speak();
  await expect(page.getByRole("heading", { name: "Casi: mira las palabras marcadas" })).toBeVisible();
  await expect(page.getByText("El micrófono también se equivoca")).toBeVisible();
  await page.getByRole("button", { name: "Seguir" }).click();
  await page.getByRole("button", { name: "Dame una pista" }).click();
  await page.getByRole("button", { name: "Ver la frase" }).click();
  await expect(page.getByRole("region", { name: "Te toca" }).getByText("Good dog!")).toBeVisible();
  await field(page).fill("Good dog");
  await page.getByRole("button", { name: "Comprobar" }).click();
  await page.getByRole("button", { name: "Seguir" }).click();
  await expect(page.getByText("Hay una frase para repasar.")).toBeVisible();

  // Solo el micrófono ha salido hacia OpenAI, y cuenta en su límite.
  expect((await openaiRequests()).every(({ path }) => path === "/v1/audio/transcriptions")).toBe(true);
  expect(await getTranscriptionUsage(adult.id)).toHaveLength(2);
  expect(await getUsageRows(adult.id)).toHaveLength(0);

  await page.getByRole("button", { name: "Cambiar de personaje o de modo" }).click();
  await expect(page.getByRole("heading", { name: "¿Quién quieres ser?" })).toBeFocused();
  expect((await page.goto("/expresiones/no-existe/interpretar"))?.status()).toBeLessThan(500);
  await expect(page.getByRole("heading", { name: "¿Quién quieres ser?" })).toHaveCount(0);
});
