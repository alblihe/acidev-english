import { expect, test, type Page } from "@playwright/test";

import { JOKE_ROUNDS } from "../src/lib/games/rounds";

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
  login,
  openaiRequests,
} from "./helpers";

// «Entiende la broma» (D-043): escritas en la app, sin IA.

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}

const RIGHT = [
  "«Mouse» es un ratón, el animal y también el del ordenador.",
  "«Bat» es un murciélago y también un bate.",
  "«Hot dog» es un perrito caliente, y aquí es un perro con calor.",
];
const gems = (page: Page, won: number) => page.getByRole("img", { name: `Rombos ganados: ${won} de 3` });

async function play(page: Page, options: string[]) {
  for (const [i, option] of options.entries()) {
    await expect(page.getByText(`Broma ${i + 1} de 3 · Animales`).filter({ visible: true })).toBeVisible();
    await page.getByRole("radio", { name: option, exact: true }).check();
    await page.getByRole("button", { name: "Comprobar respuesta" }).click();
    await page.getByRole("button", { name: i === 2 ? "Ver el resultado" : "Siguiente broma" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: "Ronda terminada" })).toBeVisible();
}

test("un niño sin permisos juega una ronda, gana rombos y solo suma puntos una vez al día", async ({ page }) => {
  await clearOpenaiRequests();
  await fakeVoices(page, [{ name: "Local A", lang: "en-GB", localService: true }], true);
  const admin = await createTestAdmin();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: admin.id });
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole("link", { name: /Juegos.*Retos de 5 minutos/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Juegos" })).toBeVisible();
  const own = JOKE_ROUNDS.filter((round) => round.level === "inicial").length;
  await expect(page.getByRole("region", { name: "Para tu nivel" }).getByRole("listitem")).toHaveCount(own);
  await expect(page.getByRole("region", { name: "Más bromas" }).getByRole("listitem")).toHaveCount(JOKE_ROUNDS.length - own);
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    await expectNoHorizontalScroll(page);
    await capture(page, `68-juegos-${width}`);
  }

  await page.getByRole("button", { name: "Jugar: Animales" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "¿Por qué tiene gracia?" })).toBeVisible();
  await expect(gems(page, 0)).toBeVisible();
  // Se lee entera y sin los asteriscos que marcan la clave.
  await page.getByRole("button", { name: /^Escuchar/ }).click();
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __spoken: { text: string }[] }).__spoken.at(-1)?.text))
    .toBe("Why does the cat love the computer?\nBecause it has got a mouse!");

  // La primera, fallada: no se pierde nada y se sigue.
  await page.getByRole("radio", { name: "«Mouse» es una comida para gatos." }).check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByText("Comida para gatos es «cat food».")).toBeVisible();
  await expect(gems(page, 0)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expectNoHorizontalScroll(page);
  await capture(page, "69-broma");
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.getByRole("button", { name: "Siguiente broma" }).click();
  await page.getByRole("radio", { name: RIGHT[1] }).check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(gems(page, 1)).toBeVisible();
  await capture(page, "70-broma-acertada");

  // A medias: se puede dejar y seguir.
  await page.goto("/juegos");
  await page.getByRole("button", { name: "Seguir: Animales" }).click();
  await expect(page.getByText("Broma 3 de 3")).toBeVisible();
  await page.getByRole("radio", { name: RIGHT[2] }).check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await page.getByRole("button", { name: "Ver el resultado" }).click();
  await expect(gems(page, 2)).toBeVisible();
  await capture(page, "71-broma-resultado");
  expect((await getPracticeDays(kid.id))[0]).toMatchObject({ game_answers: 3, game_correct: 2, rounds: 1, points: 25 });

  await page.getByRole("button", { name: "Repetir la ronda" }).click();
  await play(page, RIGHT);
  await expect(gems(page, 3).filter({ visible: true })).toBeVisible();
  expect((await getPracticeDays(kid.id))[0]).toMatchObject({ game_answers: 3, game_correct: 2, rounds: 1, points: 25 });
  expect(await getExerciseRounds(kid.id)).toHaveLength(2);
  expect(await getUsageRows(kid.id)).toHaveLength(0);
  expect(await openaiRequests()).toHaveLength(0);

  await page.getByRole("link", { name: "Elegir otra ronda" }).click();
  await expect(page.getByText("Tu mejor resultado: 3 de 3")).toBeVisible();
  await page.goto("/progreso");
  await expect(page.getByRole("listitem").filter({ hasText: "En juegos y canciones" })).toContainText("67 %");

  // El tutor ve la ronda y el resultado.
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, admin.username, admin.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto(`/admin/cuentas/${kid.id}`);
  await expect(page.getByText("Juego: Animales")).toHaveCount(2);
  await expect(page.getByText("Juegos y canciones: 67 %")).toBeVisible();
});

test("las ocho rondas se abren con tres bromas", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  for (let i = 0; i < 8; i++) {
    await page.goto("/juegos");
    await page.getByRole("button", { name: /^(Jugar|Seguir): / }).nth(i).click();
    await expect(page.getByText("Broma 1 de 3")).toBeVisible();
    await expect(page.locator("main")).not.toContainText("*");
  }
  await page.goto("/juegos");
  await expect(page.getByRole("button", { name: /^Seguir: / })).toHaveCount(8);
});
