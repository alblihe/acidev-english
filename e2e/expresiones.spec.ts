import { expect, test, type Page } from "@playwright/test";

import { SCENES } from "../src/lib/scenes/content";

import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  fakeVoices,
  getExerciseRounds,
  getPracticeDays,
  getUsageRows,
  grantTestConsent,
  login,
  openaiRequests,
  type TestAccount,
} from "./helpers";

// «Expresiones» (D-040), contra el Azure y el OpenAI falsos.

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

test("cada expresión se resalta en alguna frase de su escena", () => {
  // Como hace Highlighted: en cada frase se marca la primera expresión que aparece, con mayúsculas y minúsculas.
  for (const { slug, lines, expressions } of SCENES) {
    const texts = expressions.map(({ text }) => text);
    const marked = new Set(lines.map(([, en]) => texts.find((text) => en.includes(text))));
    for (const text of texts) expect(marked.has(text), `${slug}: «${text}»`).toBe(true);
  }
});

type Spoken = { text: string; voice: string; rate: number; pitch: number };
const spoken = (page: Page) => page.evaluate(() => (window as unknown as { __spoken: Spoken[] }).__spoken);

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}

async function azureRequests(): Promise<{ body: string }[]> {
  return (await fetch(process.env.AZURE_SPEECH_TEST_URL!)).json();
}

/** Contesta los cuatro retos con las opciones dadas. */
async function answerAll(page: Page, options: string[]) {
  for (const [i, option] of options.entries()) {
    // Next conserva ocultas las páginas visitadas.
    await expect(page.getByText(`Reto ${i + 1} de 4`).filter({ visible: true })).toBeVisible();
    await page.getByRole("radio", { name: option, exact: true }).check();
    await page.getByRole("button", { name: "Comprobar respuesta" }).click();
    await page.getByRole("button", { name: i === 3 ? "Ver el resultado" : "Siguiente reto" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Retos completados" })).toBeVisible();
}

const RIGHT = ["don't", "¡Ven aquí!", "I don't know.", "Under"];

test("un niño sin permisos escucha una escena, hace los retos y no gasta respuestas de Lemon", async ({ page }) => {
  await fakeVoices(
    page,
    [
      { name: "Local A", lang: "en-GB", localService: true },
      { name: "Local B", lang: "en-GB", localService: true },
    ],
    true,
  );
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: adminAccount.id });
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/$/);
  await capture(page, "53-inicio");
  await page.getByRole("link", { name: /Expresiones.*Inglés de verdad/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Expresiones" })).toBeVisible();
  const mine = page.getByRole("region", { name: "Para tu nivel" });
  const own = SCENES.filter((scene) => scene.level === "inicial").length;
  await expect(mine.getByRole("link")).toHaveCount(own);
  await expect(page.getByRole("region", { name: "Más escenas" }).getByRole("link")).toHaveCount(SCENES.length - own);
  await capture(page, "54-expresiones");
  await mine.getByRole("link", { name: /Where is Toby/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Where is Toby?" })).toBeVisible();

  // La traducción, solo si se pide.
  const dialogue = page.getByRole("list", { name: "Diálogo" });
  await expect(dialogue.getByText("¿Dónde está Toby?")).toHaveCount(0);
  await page.getByRole("button", { name: "Ver la traducción" }).click();
  await expect(dialogue.getByText("¿Dónde está Toby?")).toBeVisible();

  // La escena entera, en orden y con una voz por personaje.
  const before = (await azureRequests()).length;
  await page.getByRole("button", { name: "Escuchar la escena" }).click();
  await expect.poll(async () => (await spoken(page)).length).toBe(5);
  expect((await spoken(page)).map(({ text, voice }) => [text, voice])).toEqual([
    ["Where is Toby?", "Local A"],
    ["I don't know.", "Local B"],
    ["Look! Under the tree!", "Local A"],
    ["Come here, Toby!", "Local B"],
    ["Good dog!", "Local A"],
  ]);
  await expect(page.getByRole("button", { name: "Escuchar la escena" })).toBeVisible();
  // Una sola frase, más despacio.
  await page.getByRole("button", { name: "Más despacio", exact: true }).click();
  await dialogue.getByRole("button", { name: "Escuchar: Good dog!" }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toMatchObject({ text: "Good dog!", rate: 0.65 });
  // Sin el permiso 2, nada sale hacia Microsoft.
  expect((await azureRequests()).length).toBe(before);
  expect(await page.evaluate(async () => (await fetch("/api/voz/escena/where-is-toby/f0")).status)).toBe(403);
  await capture(page, "55-escena");

  await page.getByRole("button", { name: "Empezar los retos" }).click();
  await expect(page.getByText("Reto 1 de 4 · Where is Toby?")).toBeVisible();
  // A medias: se puede volver y seguir la misma ronda.
  await page.getByRole("radio", { name: "don't", exact: true }).check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByText("¡Muy bien!")).toBeVisible();
  await page.goto("/expresiones/where-is-toby");
  await page.getByRole("button", { name: "Seguir con los retos" }).click();
  await expect(page.getByText("Reto 2 de 4")).toBeVisible();
  for (const [i, option] of RIGHT.slice(1).entries()) {
    await page.getByRole("radio", { name: option, exact: true }).check();
    await page.getByRole("button", { name: "Comprobar respuesta" }).click();
    await page.getByRole("button", { name: i === 2 ? "Ver el resultado" : "Siguiente reto" }).click();
  }
  await expect(page.getByText("¡Perfecto! Lo tienes dominado.")).toBeVisible();
  await capture(page, "56-resultado");

  const [today] = await getPracticeDays(kid.id);
  expect(today).toMatchObject({ scene_answers: 4, scene_correct: 4, rounds: 1, perfect_rounds: 1, points: 40 });

  // Repetir el mismo día deja otra ronda, pero no suma más.
  await page.getByRole("button", { name: "Repetir los retos" }).click();
  await answerAll(page, ["not", ...RIGHT.slice(1)]);
  // Al volver atrás, la primera ronda sigue terminada.
  await page.goBack();
  await expect(page.getByText("¡Perfecto! Lo tienes dominado.")).toBeVisible();
  await page.goForward();
  await expect(page.getByText("¡Buen trabajo! Repasa los que has fallado.")).toBeVisible();
  const [after] = await getPracticeDays(kid.id);
  expect(after).toMatchObject({ scene_answers: 4, scene_correct: 4, rounds: 1, points: 40 });
  expect(await getExerciseRounds(kid.id)).toMatchObject([
    { source: "escena", provider: "app", correct: 4 },
    { source: "escena", provider: "app", correct: 3 },
  ]);
  expect(await getUsageRows(kid.id)).toHaveLength(0);
  expect(await openaiRequests()).toHaveLength(0);

  // Se guarda el mejor resultado.
  await page.getByRole("link", { name: "Elegir otra escena" }).click();
  await expect(page.getByRole("link", { name: /Where is Toby/ })).toContainText("Retos: 4 de 4");
  await page.goto("/progreso");
  await expect(page.getByRole("listitem").filter({ hasText: "Sobre escenas" })).toContainText("100 %");

  // El tutor ve la escena y el resultado.
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, adminAccount.username, adminAccount.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto(`/admin/cuentas/${kid.id}`);
  await expect(page.getByText("Escena: Where is Toby?")).toHaveCount(2);
  await expect(page.getByText("Escenas: 100 %")).toBeVisible();
});

test("con voz natural, cada personaje tiene la suya, y se puede hablar de la escena con Lemon", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await grantTestConsent(adult.id, adminAccount.id, "voz_natural");
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/expresiones/the-last-train");

  const before = (await azureRequests()).length;
  await page.getByRole("button", { name: "Escuchar la escena" }).click();
  await expect(page.getByRole("button", { name: "Parar" }).first()).toBeVisible();
  const total = await page.getByRole("list", { name: "Diálogo" }).getByRole("listitem").count();
  await expect.poll(async () => (await azureRequests()).length, { timeout: 15_000 }).toBe(before + total);
  await expect(page.getByRole("button", { name: "Escuchar la escena" })).toBeVisible({ timeout: 15_000 });
  const voices = new Set((await azureRequests()).slice(before).map(({ body }) => /voice name="(.*?)"/.exec(body)?.[1]));
  expect([...voices].sort()).toEqual(["en-GB-RyanNeural", "en-GB-SoniaNeural"]);

  // La expresión, con sus ejemplos y la voz elegida por la persona.
  await page.getByRole("button", { name: /^Escuchar: Look on the bright side\./ }).click();
  await expect.poll(async () => (await azureRequests()).at(-1)?.body).toContain("Look on the bright side.");

  // Solo se leen textos de la app.
  const status = (path: string) => page.evaluate(async (url) => (await fetch(url)).status, path);
  for (const path of ["no-existe/f0", "the-last-train/f9", "the-last-train/x0", "the-last-train/e7"]) {
    expect(await status(`/api/voz/escena/${path}`)).toBe(404);
  }

  await page.getByRole("button", { name: "Hablar de esto con Lemon" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /«The last train» \(El último tren\)/ })).toBeVisible();
});

test("si la voz natural falla, sigue con la del dispositivo", async ({ page }) => {
  await fakeVoices(page, [{ name: "Local A", lang: "en-GB", localService: true }], true);
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.route("**/api/voz/escena/**", (route) => route.fulfill({ status: 502, body: "{}" }));
  await page.goto("/expresiones/snack-time");
  await page.getByRole("button", { name: "Escuchar la escena" }).click();
  await expect(page.getByText("Suena la de tu dispositivo.")).toBeVisible();
  await expect.poll(async () => (await spoken(page)).length).toBe(6);
  // Con una sola voz, el segundo personaje suena más agudo.
  expect((await spoken(page)).map(({ pitch }) => pitch)).toEqual([1, 1.4, 1, 1.4, 1, 1.4]);
});

test("la lista y una escena caben en todos los tamaños, en claro y en oscuro", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  for (const [path, heading] of [
    ["expresiones", "Expresiones"],
    ["expresiones/the-job-interview", "The job interview"],
  ]) {
    await page.goto(`/${path}`);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expectNoHorizontalScroll(page);
      await capture(page, `57-${path.replace("/", "-")}-${width}`);
    }
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    await capture(page, `58-${path.replace("/", "-")}-claro`);
  }
  await expect(page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name: "Expresiones" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect((await page.goto("/expresiones/no-existe"))?.status()).toBeLessThan(500);
  await expect(page.getByRole("heading", { name: "The job interview" })).toHaveCount(0);
});
