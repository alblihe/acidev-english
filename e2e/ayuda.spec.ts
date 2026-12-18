import { expect, test, type Page } from "@playwright/test";

import { STUDENT_HELP, TUTOR_HELP } from "../src/lib/help/content";
import { createTestAdmin, createTestStudent, deleteTestAccounts, expectNoHorizontalScroll, login } from "./helpers";

// Ayuda con capturas (/ayuda).

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}

/** Todas las imágenes de la página han cargado. */
async function imagesLoaded(page: Page) {
  for (const image of await page.locator("main article figure img").all()) await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .locator("main img")
        .evaluateAll((list) => list.filter((img) => !(img as HTMLImageElement).naturalWidth).length),
    )
    .toBe(0);
}

test("el alumno ve su parte, con ejemplos y capturas; la del tutor, no", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await login(page, student.username, student.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto("/ajustes");
  await page.getByRole("link", { name: "Ver la ayuda" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ayuda" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Para alumnos y familias" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Para el tutor" })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 3, name: "La inteligencia artificial en la app" })).toBeVisible();
  await expect(page.locator("main article figure img")).toHaveCount(STUDENT_HELP.filter(({ image }) => image).length);
  // El índice lleva a cada sección.
  await page.getByRole("navigation", { name: "Índice" }).getByRole("link", { name: "Descifra un texto" }).click();
  await expect(page).toHaveURL(/#descifra$/);
  await expect(page.getByRole("heading", { level: 3, name: "Descifra un texto" })).toBeInViewport();
  await imagesLoaded(page);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `137-ayuda-${width}`);
  }
});

test("el tutor ve también su parte, y el menú lleva a la ayuda", async ({ page }) => {
  const tutor = await createTestAdmin();
  await login(page, tutor.username, tutor.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.getByRole("navigation", { name: "Tu cuenta" }).getByRole("link", { name: "Ayuda" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Para el tutor" })).toBeVisible();
  await expect(page.locator("main article figure img")).toHaveCount(
    [...STUDENT_HELP, ...TUTOR_HELP].filter(({ image }) => image).length,
  );
  await imagesLoaded(page);
});
