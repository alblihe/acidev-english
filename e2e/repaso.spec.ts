import { expect, test, type Page } from "@playwright/test";

import {
  addFailedItem,
  addSavedExpression,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getReviewItems,
  login,
  setReviewItems,
  setStopResults,
} from "./helpers";

// Repaso diario con repetición espaciada (D-058).

test.afterAll(async () => {
  await deleteTestAccounts();
});

const capture = (name: string) => (process.env.CAPTURAS ? `${process.env.CAPTURAS}/${name}.png` : undefined);

const madrid = (days = 0) => {
  const date = new Date(Date.now() + days * 86_400_000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(date);
};

/** Contesta uno: las tarjetas del cajón con «La sabía» y los demás con la primera opción. */
async function answerOne(page: Page) {
  const reveal = page.getByRole("button", { name: "Ver el significado" });
  if (await reveal.isVisible()) {
    await reveal.click();
    await expect(page.getByText("Significa:")).toBeVisible();
    await page.getByRole("button", { name: "La sabía", exact: true }).click();
  } else {
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  }
  await expect(page.getByText("Vuelve mañana.")).toBeVisible();
}

test("las palabras de las fichas y el cajón vuelven al día siguiente, y se cuentan las aprendidas", async ({ page }) => {
  const admin = await createTestAdmin();
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await setStopResults(student.id, [{ source: "nivel", scene: "pri-familia", total: 8, correct: 8 }]);
  await addSavedExpression(student.id, "a piece of cake", "Pan comido: algo muy fácil.");
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);

  // En Inicio, lo que toca hoy: las 9 palabras de la ficha y la expresión.
  const card = page.getByRole("link", { name: /Repaso de hoy/ });
  await expect(card).toContainText("Tienes 10 para repasar");
  await card.click();
  await expect(page.getByRole("heading", { level: 1, name: "Repaso de hoy" })).toBeVisible();
  await expect(page.getByText("Repaso 1 de 10")).toBeVisible();
  await expectNoHorizontalScroll(page);
  if (process.env.CAPTURAS) await page.screenshot({ path: capture("70-repaso"), fullPage: true });

  for (let i = 1; i <= 10; i++) {
    await answerOne(page);
    await page.getByRole("button", { name: i === 10 ? "Terminar" : "Siguiente" }).click();
  }
  await expect(page.getByRole("heading", { name: "¡Repaso hecho!" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Seguir repasando/ })).toHaveCount(0);

  const items = await getReviewItems(student.id);
  expect(items).toHaveLength(10);
  expect(items.filter(({ kind }) => kind === "palabra").map(({ word }) => word)).toContain("aunt");
  expect(items.every(({ due_on }) => due_on === madrid(1))).toBe(true);
  expect(items.find(({ kind }) => kind === "expresion")).toMatchObject({ step: 1, lapses: 0 });

  // Hoy ya no toca nada.
  await page.goto("/repaso");
  await expect(page.getByRole("heading", { name: "¡Lo tienes al día!" })).toBeVisible();

  // Las que superan el repaso de 7 días cuentan como aprendidas.
  await setReviewItems(student.id, { step: 4 }, "palabra");
  await page.goto("/progreso");
  await expect(page.getByRole("definition").filter({ hasText: "palabras y expresiones aprendidas" })).toContainText("9");
  await page.goto("/");
  await expect(card).toContainText("¡Lo tienes al día!");
  await expect(card).toContainText("Llevas 9 aprendidas.");

  // El tutor lo ve en la ficha.
  await page.context().clearCookies();
  await login(page, admin.username, admin.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/admin/cuentas/${student.id}`);
  await expect(page.getByText("9 palabras y expresiones aprendidas · 0 para repasar hoy · 10 en el repaso")).toBeVisible();
});

test("un reto fallado vuelve mañana, y al acertarlo cada vez tarda más", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await addFailedItem(student.id);
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/repaso");
  await expect(page.getByText("Repaso 1 de 1")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Completa la frase" })).toBeVisible();
  await expect(page.getByText("Ayer.")).toBeVisible();

  // Al fallar otra vez, mañana y sin subir.
  await page.getByRole("radio", { name: "go", exact: true }).check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByText("Casi. Lo repasamos mañana.")).toBeVisible();
  await expect(page.getByText("«Go» es irregular: en pasado es «went».")).toBeVisible();
  expect(await getReviewItems(student.id)).toMatchObject([{ kind: "reto", step: 0, lapses: 1, due_on: madrid(1) }]);

  // Acertado por tercera vez seguida, vuelve a la semana.
  await setReviewItems(student.id, { step: 2, due_on: madrid() });
  await page.goto("/repaso");
  await page.getByRole("radio", { name: "went", exact: true }).check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByText("¡Lo recuerdas!")).toBeVisible();
  await expect(page.getByText("Vuelve dentro de 7 días.")).toBeVisible();
  expect(await getReviewItems(student.id)).toMatchObject([{ step: 3, due_on: madrid(7) }]);
});
