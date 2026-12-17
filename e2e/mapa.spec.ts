import { expect, test, type Page } from "@playwright/test";

import { GAMES } from "../src/lib/games/arcade";
import { JOKE_ROUNDS } from "../src/lib/games/rounds";
import { activityOf, castleGoal, isPassed, PATHS, ZONES } from "../src/lib/journey/content";
import { PACK_GROUPS } from "../src/lib/levels/packs";
import { LISTENINGS } from "../src/lib/listening/content";
import { SCENES, type SceneLevel } from "../src/lib/scenes/content";
import { SONGS } from "../src/lib/songs/content";
import { WRITING_TASKS } from "../src/lib/writing/content";
import {
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  login,
  setPracticeWeek,
  setStopResults,
} from "./helpers";

// El mapa y la bienvenida (D-049).

test.afterAll(async () => {
  await deleteTestAccounts();
});

const capture = (page: Page, name: string) =>
  process.env.CAPTURAS ? page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true }) : undefined;

const stop = (page: Page, name: RegExp) => page.locator("main li").filter({ visible: true, hasText: name });
const card = (page: Page) => page.getByRole("region", { name: /parada|mapa de tu nivel/ });

test("cada actividad está una sola vez en el mapa de su nivel", () => {
  const packs: Record<SceneLevel, string> = { inicial: "primaria", a1_a2: "secundaria", b1: "b1", b2: "b2" };
  for (const level of Object.keys(PATHS) as SceneLevel[]) {
    const all = [...SCENES, ...LISTENINGS, ...SONGS, ...WRITING_TASKS, ...JOKE_ROUNDS, ...GAMES]
      .filter((item) => item.level === level)
      .map((item) => item.slug)
      .concat(PACK_GROUPS.find((group) => group.id === packs[level])!.packs.map((pack) => pack.slug));
    expect(PATHS[level].flat().sort()).toEqual(all.sort());
    expect(PATHS[level]).toHaveLength(ZONES.length);
    // El dibujo del camino admite seis paradas por zona.
    for (const zone of PATHS[level]) expect(zone.length).toBeLessThanOrEqual(6);
    for (const slug of PATHS[level].flat()) expect(activityOf(slug).title).not.toBe("");
  }
});

test("se supera con un 70 % aproximado", () => {
  for (const [total, needed] of [[3, 2], [4, 3], [5, 4], [6, 4], [8, 6]]) {
    expect(isPassed(needed, total)).toBe(true);
    expect(isPassed(needed - 1, total)).toBe(false);
  }
  expect(castleGoal(27)).toBe(22);
});

test("el primer día invita a empezar, y una ronda a medias es lo primero al volver", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(card(page).getByRole("heading", { level: 2 })).toHaveText("Tu primera parada: Presente");
  await expect(card(page)).toContainText("Empieza al cumplir tu objetivo");
  await expect(card(page)).toContainText("0 de 27");

  await page.getByRole("link", { name: "Ver el mapa" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Mapa · A1–A2" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Llevas 0 de 27 paradas" })).toBeVisible();
  // Se puede saltar a cualquiera, también de otra zona.
  await stop(page, /Salud/).getByRole("button").click();
  await expect(page).toHaveURL(/\/practicar\/.+/);
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByRole("button", { name: "Siguiente reto" })).toBeVisible();

  await page.goto("/");
  await expect(card(page).getByRole("heading", { level: 2 })).toHaveText("Siguiente parada: Salud");
  await expect(card(page)).toContainText("La última vez, hoy: retos «Secundaria: Salud», sin terminar.");
  await card(page).getByRole("button", { name: "Seguir la aventura" }).click();
  await expect(page).toHaveURL(/\/practicar\/.+/);
});

test("el mapa marca lo superado, la racha se pausa y el castillo se conquista con el 80 %", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await setPracticeWeek(student.id, 3);
  await setPracticeWeek(student.id, 2);
  await setStopResults(student.id, [
    { source: "nivel", scene: "sec-presente", total: 8, correct: 8 },
    { source: "escena", scene: "hot-chocolate", total: 4, correct: 3 },
    { source: "juego", scene: "parejas-a1-a2", total: 6, correct: 5 },
    { source: "nivel", scene: "sec-cantidades", total: 8, correct: 7 },
    { source: "juego", scene: "broma-comida", total: 3, correct: 2 },
    { source: "listening", scene: "listening-saturday-plans", total: 4, correct: 4 },
    { source: "nivel", scene: "sec-futuro", total: 8, correct: 4 },
  ]);
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(card(page)).toContainText("2 semanas");
  await expect(card(page)).toContainText("En pausa: no la pierdes");
  await expect(card(page)).toContainText("6 de 27");
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `100-inicio-${width}`);
  }

  await page.goto("/mapa");
  await expect(page.getByText("¡Zona superada!")).toHaveCount(1);
  await expect(stop(page, /Presente/)).toContainText("★ 8 de 8");
  await expect(stop(page, /Futuro/)).toContainText("Siguiente parada · 4 de 8");
  await expect(page.getByRole("progressbar", { name: "Paradas superadas" })).toHaveAttribute("aria-valuenow", "6");
  for (const width of [320, 700, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `101-mapa-${width}`);
  }
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  await capture(page, "102-mapa-claro");

  await page.getByRole("link", { name: "B2 o más" }).click();
  await expect(page.getByRole("heading", { name: "Llevas 0 de 24 paradas" })).toBeVisible();

  // Las que faltan para el 80 %, salvo los textos, que se guardan aparte.
  const done = PATHS.a1_a2.flat().slice(6).filter((slug) => !slug.startsWith("writing-")).slice(0, 16);
  await setStopResults(
    student.id,
    done.map((scene) => ({ source: scene.startsWith("sec-") ? "nivel" : "escena", scene, total: 8, correct: 8 })),
  );
  await setPracticeWeek(student.id, 0);
  await page.goto("/mapa");
  await expect(page.getByRole("heading", { name: "¡Has conquistado el castillo!" })).toBeVisible();
  await page.goto("/");
  await expect(card(page)).toContainText("3 semanas");
  await expect(card(page)).not.toContainText("En pausa");
});
