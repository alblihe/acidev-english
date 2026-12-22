import { expect, test, type Page } from "@playwright/test";

import { correctListening, findListening, LISTENINGS, listeningView } from "../src/lib/listening/content";
import { voiceOf } from "../src/lib/scenes/content";
import {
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
} from "./helpers";

// Listening (D-045).

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}

const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { __spoken: { text: string }[] }).__spoken.map(({ text }) => text));

const question = (page: Page, text: string) => page.getByRole("group", { name: text });

test("cada audio cuadra, y las soluciones no llegan al navegador", () => {
  expect(new Set(LISTENINGS.map(({ slug }) => slug)).size).toBe(LISTENINGS.length);
  // Radio Acidev (D-066): dos por nivel.
  for (const level of ["inicial", "a1_a2", "b1", "b2"]) {
    expect(LISTENINGS.filter((item) => item.level === level && item.kind.startsWith("Radio")).length).toBe(2);
  }
  for (const listening of LISTENINGS) {
    expect(listening.slug).toMatch(/^listening-/);
    for (const { options, line, en } of listening.questions) {
      expect(new Set(options).size, en).toBe(3);
      expect(listening.lines[line], en).toBeDefined();
    }
    // La correcta no está siempre en el mismo sitio.
    expect(new Set(listening.questions.map(({ answer }) => answer)).size).toBeGreaterThan(1);
    const sent = JSON.stringify(listeningView(listening));
    for (const { why } of listening.questions) expect(sent).not.toContain(why);
    for (const [, , es] of listening.lines) expect(sent).not.toContain(es);
    expect(sent).not.toMatch(/"(answer|line|why)"/);
    const good = listening.questions.map(({ answer }) => answer);
    expect(correctListening(listening, good)!.questions.every(({ ok }) => ok)).toBe(true);
    for (const bad of [null, [], [0, 0, 0], [0, 0, 0, 3], [0, 0, 0, "1"]]) expect(correctListening(listening, bad)).toBeNull();
  }
});

test("un niño practica: escucha, contesta y ve el texto; los puntos, una vez al día", async ({ page }) => {
  await fakeVoices(page, [{ name: "Local A", lang: "en-GB", localService: true }], true);
  const admin = await createTestAdmin();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: admin.id });
  const listening = findListening("listening-new-cat")!;
  await login(page, kid.username, kid.password);
  await page.getByRole("link", { name: /Listening.*Escucha y responde/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Listening" })).toBeVisible();
  const first = page.getByRole("list", { name: "Audios" }).getByRole("listitem").first();
  await expect(first).toContainText(listening.title);
  await expect(first).toContainText("Para tu nivel");
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `82-listening-${width}`);
  }
  await first.getByRole("link").click();
  await expect(page.getByText("Tu tutor puede ver tus aciertos.")).toBeVisible();
  await capture(page, "83-modos-1280");
  await page.getByRole("button", { name: "Practicar" }).click();
  await expect(page.getByRole("heading", { name: "Lee las preguntas y escucha" })).toBeFocused();
  // El texto no se enseña antes de corregir; la pregunta, en los dos idiomas.
  await expect(page.getByText("¿De qué color es la gata?")).toBeVisible();
  await expect(page.getByRole("main").getByText(listening.lines[4][1])).toHaveCount(0);
  await page.getByRole("button", { name: "Escuchar" }).click();
  await expect.poll(() => spoken(page)).toEqual(listening.lines.map(([, en]) => en));

  const send = page.getByRole("button", { name: "Corregir" });
  for (const [i, { en, options, answer }] of listening.questions.entries()) {
    await expect(send).toBeDisabled();
    // La segunda, mal.
    await question(page, en).getByRole("radio", { name: options[i === 1 ? 0 : answer] }).check();
  }
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `84-preguntas-${width}`);
  }
  await send.click();
  await expect(page.getByRole("heading", { name: "Tu resultado" })).toBeFocused();
  await expect(page.getByRole("img", { name: "Rombos ganados: 3 de 4" })).toBeVisible();
  await expect(page.getByText("Resultado guardado.")).toBeVisible();
  await expect(page.getByText("Has elegido: Black")).toBeVisible();
  await expect(page.getByText(listening.questions[1].why)).toBeVisible();
  await expect(page.getByRole("list", { name: "Diálogo" }).getByRole("listitem")).toHaveCount(listening.lines.length);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `85-resultado-${width}`);
  }
  const day = { listening_answers: 4, listening_correct: 3, rounds: 1, points: 35 };
  expect((await getPracticeDays(kid.id))[0]).toMatchObject(day);

  // Otra vez, todo bien: se guarda, pero no suma.
  await page.getByRole("button", { name: "Hacerlo otra vez" }).click();
  await page.getByRole("button", { name: "Practicar" }).click();
  for (const { en, options, answer } of listening.questions) {
    await question(page, en).getByRole("radio", { name: options[answer] }).check();
  }
  await send.click();
  await expect(page.getByRole("img", { name: "Rombos ganados: 4 de 4" })).toBeVisible();
  expect(await getExerciseRounds(kid.id)).toHaveLength(2);
  expect((await getPracticeDays(kid.id))[0]).toMatchObject(day);
  expect(await getUsageRows(kid.id)).toHaveLength(0);
  await page.getByRole("main").getByRole("link", { name: "Todos los audios" }).last().click();
  await expect(page.getByText("Aciertos: 4 de 4")).toBeVisible();
  await page.goto("/progreso");
  await expect(page.getByRole("listitem").filter({ hasText: "En listening" })).toContainText("75 %");

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, admin.username, admin.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto(`/admin/cuentas/${kid.id}`);
  await expect(page.getByText(`Listening: ${listening.title}`).first()).toBeVisible();
  await expect(page.getByText("Listening: 75 %")).toBeVisible();
});

test("modo examen: suena dos veces, sin ir despacio, y si falla al corregir no se pierde nada", async ({ page }) => {
  await fakeVoices(page, [{ name: "Local A", lang: "en-GB", localService: true }], true);
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  const listening = findListening("listening-without-a-map")!;
  // La voz natural falla: suena la del dispositivo, y la escucha cuenta igual.
  await page.route("**/api/voz/listening/**", (route) => route.fulfill({ status: 502, body: "{}" }));
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/listening/${listening.slug}`);
  await page.getByRole("button", { name: "Modo examen" }).click();
  await expect(page.getByRole("button", { name: "Más despacio" })).toHaveCount(0);
  await expect(page.getByText(listening.questions[0].es)).toHaveCount(0);
  await page.getByRole("button", { name: "Escuchar" }).click();
  await expect(page.getByText("Ha sonado 1 de 2 veces.")).toBeVisible();
  await page.getByRole("button", { name: "Segunda vez" }).click();
  await expect(page.getByText("Ya ha sonado dos veces.")).toBeVisible();
  await page.getByRole("button", { name: "Escuchar" }).click({ force: true });
  expect(await spoken(page)).toHaveLength(listening.lines.length * 2);
  for (const { en, options, answer } of listening.questions) {
    await question(page, en).getByRole("radio", { name: options[answer] }).check();
  }
  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalScroll(page);
  await capture(page, "86-examen-320");
  await page.context().setOffline(true);
  await page.getByRole("button", { name: "Corregir" }).click();
  await expect(page.getByText("Tus respuestas siguen aquí")).toBeVisible();
  await page.context().setOffline(false);
  await page.getByRole("button", { name: "Corregir" }).click();
  await expect(page.getByText("¡Perfecto!")).toBeVisible();
  await expectNoHorizontalScroll(page);
  await capture(page, "87-examen-final-320");
  expect((await getExerciseRounds(adult.id))[0]).toMatchObject({ source: "listening", topic: `${listening.title} (modo examen)` });
});

test("todos los audios se abren, se corrigen y caben en el móvil", async ({ page }) => {
  test.setTimeout(180_000);
  for (const level of ["inicial", "a1_a2", "b1", "b2"])
    expect(LISTENINGS.filter((item) => item.level === level).length).toBeGreaterThanOrEqual(3);
  // Quienes hablan en un diálogo tienen voces distintas.
  for (const { cast, slug } of LISTENINGS) if (cast[0] !== cast[1]) expect(voiceOf(cast[0]), slug).not.toBe(voiceOf(cast[1]));
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/listening");
  await expect(page.getByRole("list", { name: "Audios" }).getByRole("listitem")).toHaveCount(LISTENINGS.length);
  await capture(page, "88-doce-320");
  for (const listening of LISTENINGS) {
    await page.goto(`/listening/${listening.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: listening.title })).toBeVisible();
    await page.getByRole("button", { name: "Practicar" }).click();
    for (const { en, options, answer } of listening.questions) {
      await question(page, en).getByRole("radio", { name: options[answer], exact: true }).check();
    }
    await expectNoHorizontalScroll(page);
    await page.getByRole("button", { name: "Corregir" }).click();
    await expect(page.getByText("¡Perfecto!")).toBeVisible();
    await expectNoHorizontalScroll(page);
  }
});

test("la voz natural solo lee audios de la app, y un menor necesita el permiso", async ({ page }) => {
  const admin = await createTestAdmin();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "10_13", guardianId: admin.id });
  await login(page, kid.username, kid.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  const status = (path: string) => page.evaluate(async (url) => (await fetch(url)).status, `/api/voz/listening/${path}`);
  expect(await status("listening-school-garden/f10")).toBe(403);
  await grantTestConsent(kid.id, admin.id, "voz_natural");
  expect(await status("listening-school-garden/f10")).toBe(200);
  expect(await status("listening-school-garden/f11")).toBe(404);
  expect(await status("no-existe/f0")).toBe(404);
});
