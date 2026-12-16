import { expect, test } from "@playwright/test";

import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getPracticeDays,
  getUsageRows,
  login,
  openaiRequests,
} from "./helpers";

// «Retos por nivel» (D-041): escritos en la app, sin IA.

test.afterAll(async () => {
  await deleteTestAccounts();
});

const capture = (name: string) => (process.env.CAPTURAS ? `${process.env.CAPTURAS}/${name}.png` : undefined);

const RIGHT = [
  "A ten-year-old can't swim here alone.",
  "Emma will be there at 7.45.",
  "You need the receipt to get your money back.",
  "Tomorrow the class will be in its usual room.",
  "You must return the book by Friday.",
  "The lift isn't working.",
  "She wants",
  "The bike is almost new.",
];

test("una menor sin permisos hace los avisos del B1, sin gastar respuestas, y salen para repasar", async ({ page }) => {
  await clearOpenaiRequests();
  const admin = await createTestAdmin();
  const teen = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  await login(page, teen.username, teen.password);
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: /Practicar un tema/ }).click();
  await expect(page.getByRole("heading", { name: "Preparar el B1" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Empezar: B[12], / })).toHaveCount(16);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    if (process.env.CAPTURAS) await page.screenshot({ path: capture(`60-niveles-${width}`), fullPage: true });
  }

  await page.getByRole("button", { name: "Empezar: B1, Avisos y mensajes" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "¿Qué frase significa lo mismo?" })).toBeVisible();
  for (let i = 0; i < 8; i++) {
    await expect(page.getByText(`Reto ${i + 1} de 8 · B1: Avisos y mensajes`)).toBeVisible();
    // Acierta los cuatro primeros y falla los demás.
    const right = page.getByRole("radio", { name: RIGHT[i], exact: true });
    if (i < 4) await right.check();
    else {
      const texts = await page.locator("main label:visible").allInnerTexts();
      const wrong = texts.findIndex((text) => !text.includes(RIGHT[i]) && !text.includes("give the cat"));
      await page.locator("main label:visible").nth(wrong).click();
    }
    await page.getByRole("button", { name: "Comprobar respuesta" }).click();
    if (i === 0) {
      await expect(page.getByText("¡Muy bien!")).toBeVisible();
      if (process.env.CAPTURAS) await page.screenshot({ path: capture("61-nivel-reto"), fullPage: true });
    }
    await page.getByRole("button", { name: i === 7 ? "Ver el resultado" : "Siguiente reto" }).click();
  }
  await expect(page.getByText("4 de 8")).toBeVisible();
  expect((await getPracticeDays(teen.id))[0]).toMatchObject({ topic_answers: 8, topic_correct: 4, rounds: 1, points: 60 });
  expect(await getUsageRows(teen.id)).toHaveLength(0);
  expect(await openaiRequests()).toHaveLength(0);

  await page.getByRole("link", { name: "Elegir otros retos" }).click();
  await expect(page.getByText("Tu mejor resultado: 4 de 8")).toBeVisible();

  await page.goto("/progreso");
  await page.getByRole("link", { name: "Repasar B1: Avisos y mensajes" }).click();
  await expect(page).toHaveURL(/\/practicar#b1-avisos-mensajes$/);
  await expect(page.getByRole("button", { name: "Repetir: B1, Avisos y mensajes" })).toBeInViewport();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, admin.username, admin.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto(`/admin/cuentas/${teen.id}`);
  await expect(page.getByRole("region", { name: "Retos" })).toContainText("B1: Avisos y mensajes");
});

test("los 16 grupos se abren con 8 retos", async ({ page }) => {
  test.setTimeout(120_000);
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  for (let i = 0; i < 16; i++) {
    await page.goto("/practicar");
    await page.getByRole("button", { name: /^(Empezar|Seguir): B[12], / }).nth(i).click();
    await expect(page.getByText("Reto 1 de 8")).toBeVisible();
  }
  await page.goto("/practicar");
  await expect(page.getByRole("button", { name: /^Seguir: B[12], / })).toHaveCount(16);
});
