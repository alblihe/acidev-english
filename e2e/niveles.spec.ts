import { expect, test } from "@playwright/test";

import { PACK_GROUPS } from "../src/lib/levels/packs";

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

const ALL_PACKS = PACK_GROUPS.flatMap(({ packs }) => packs).length;

test("una menor sin permisos hace los avisos del B1, sin gastar respuestas, y salen para repasar", async ({ page }) => {
  await clearOpenaiRequests();
  const admin = await createTestAdmin();
  const teen = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  await login(page, teen.username, teen.password);
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: /Practicar un tema/ }).click();
  await expect(page.getByRole("heading", { name: "Preparar el B1" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Empezar: / })).toHaveCount(ALL_PACKS);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    if (process.env.CAPTURAS) await page.screenshot({ path: capture(`60-niveles-${width}`), fullPage: true });
  }

  // Sin nivel indicado, a los 14-17 les sale primero Secundaria.
  await expect(page.getByRole("heading", { level: 3 })).toHaveText([
    "Inglés de Secundaria",
    "Preparar el B1",
    "Inglés de Primaria",
    "Preparar el B2",
  ]);
  await page.getByRole("navigation", { name: "Niveles" }).getByRole("link", { name: "B2" }).click();
  await expect(page.getByRole("heading", { name: "Preparar el B2" })).toBeInViewport();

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
  await expect(page.locator("#b1-avisos-mensajes")).toHaveAttribute("data-llegada", "");

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, admin.username, admin.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto(`/admin/cuentas/${teen.id}`);
  await expect(page.getByRole("region", { name: "Retos" })).toContainText("B1: Avisos y mensajes");
});

test("todos los grupos se abren con 8 retos", async ({ page }) => {
  test.setTimeout(ALL_PACKS * 8_000);
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  for (let i = 0; i < ALL_PACKS; i++) {
    await page.goto("/practicar");
    await page.getByRole("button", { name: /^(Empezar|Seguir): / }).nth(i).click();
    await expect(page.getByText("Reto 1 de 8")).toBeVisible();
  }
  await page.goto("/practicar");
  await expect(page.getByRole("button", { name: /^Seguir: / })).toHaveCount(ALL_PACKS);
});

test("de 6 a 9 años: Primaria y Secundaria, sin los de examen, y una ronda de Primaria", async ({ page }) => {
  const admin = await createTestAdmin();
  const child = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: admin.id });
  await login(page, child.username, child.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/practicar");
  await expect(page.getByRole("heading", { level: 3 })).toHaveText(["Inglés de Primaria", "Inglés de Secundaria"]);
  await expect(page.getByText("simulacro")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  if (process.env.CAPTURAS) await page.screenshot({ path: capture("62-niveles-primaria"), fullPage: true });
  await page.getByRole("button", { name: "Empezar: Primaria, Presentarse" }).click();
  await expect(page.getByText("Reto 1 de 8 · Primaria: Presentarse")).toBeVisible();
  await page.getByRole("radio", { name: "My name is Leo.", exact: true }).check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByText("¡Muy bien!")).toBeVisible();
  await expectNoHorizontalScroll(page);
  if (process.env.CAPTURAS) await page.screenshot({ path: capture("63-primaria-reto"), fullPage: true });
});

test("la ficha del tema: antes de los retos y durante la ronda (D-056)", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/practicar");
  // Tienen ficha Primaria, Secundaria y los temas nuevos de B1 y B2 (D-059); los 8 de examen de B1 y B2, todavía no.
  const exam = 8 + 8;
  const withFicha = PACK_GROUPS.flatMap(({ packs }) => packs).length - exam;
  await expect(page.getByRole("link", { name: /^Ver la ficha: / })).toHaveCount(withFicha);
  await expect(page.getByRole("link", { name: "Ver la ficha: B1, Elegir la palabra" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ver la ficha: B1, Viajes" })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Ver la ficha: B2, Transformar frases" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ver la ficha: B2, Bienestar" })).toHaveCount(1);

  await page.getByRole("link", { name: "Ver la ficha: Primaria, La familia" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "La familia" })).toBeVisible();
  const ficha = page.getByRole("article", { name: "Ficha: La familia" });
  await expect(ficha.getByText("— tía", { exact: true })).toBeVisible();
  await expect(ficha.getByRole("heading", { level: 2 })).toHaveText(["Palabras clave", "Cómo se usa"]);
  await expectNoHorizontalScroll(page);
  if (process.env.CAPTURAS) await page.screenshot({ path: capture("64-ficha"), fullPage: true });

  // Desde la ficha se empiezan los retos, y dentro se puede volver a consultar.
  await ficha.getByRole("button", { name: "Empezar los retos" }).click();
  await expect(page.getByText("Reto 1 de 8 · Primaria: La familia")).toBeVisible();
  await page.getByRole("button", { name: "Ficha del tema" }).click();
  const dialog = page.getByRole("dialog", { name: "Ficha: La familia" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("cousin", { exact: true })).toBeVisible();
  if (process.env.CAPTURAS) await page.screenshot({ path: capture("65-ficha-retos") });
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Ficha del tema" }).click();
  await dialog.getByRole("button", { name: "Volver a los retos" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Reto 1 de 8 · Primaria: La familia")).toBeVisible();

  // Los temas sin ficha no tienen página.
  await page.goto("/practicar/ficha/b1-modales");
  await expect(page.getByRole("heading", { name: /no existe|no encontr/i })).toBeVisible();
});
