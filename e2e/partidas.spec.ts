import { expect, test, type Page } from "@playwright/test";

import { SENTENCES, isRightOrder, newOrderRound, pairsOf, rightFromStart, tilesOf } from "../src/lib/games/arcade";
import {
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getExerciseRounds,
  getPracticeDays,
  getUsageRows,
  login,
} from "./helpers";

// «Ordena la frase» y «Parejas» (D-043).

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}

const gems = (page: Page, won: number, total: number) =>
  page.getByRole("img", { name: `Rombos ganados: ${won} de ${total}` });

test("las frases se pueden ordenar, y cada nivel tiene bastantes", () => {
  for (const level of ["inicial", "a1_a2", "b1", "b2"] as const) {
    expect(SENTENCES[level].length).toBeGreaterThanOrEqual(10);
    const pairs = pairsOf(level);
    expect(pairs.length).toBeGreaterThanOrEqual(8);
    expect(new Set(pairs.map(({ en }) => en)).size).toBe(pairs.length);
    expect(new Set(pairs.map(({ es }) => es)).size).toBe(pairs.length);
    for (const sentence of SENTENCES[level]) {
      expect(isRightOrder(sentence, tilesOf(sentence.en)), sentence.en).toBe(true);
      expect(isRightOrder(sentence, tilesOf(sentence.en).toReversed()), sentence.en).toBe(false);
      // Los otros órdenes usan las mismas palabras.
      for (const other of sentence.also ?? []) {
        const words = (text: string) => tilesOf(text).map((word) => word.toLowerCase()).sort();
        expect(words(other), other).toEqual(words(sentence.en));
      }
    }
    expect(newOrderRound(level).every(({ sentence, tiles }) => !isRightOrder(sentence, tiles))).toBe(true);
  }
  expect(rightFromStart(SENTENCES.inicial[1], ["where", "is", "book", "my"])).toBe(2);
});

/** Coloca las palabras dadas, en orden. */
async function place(page: Page, words: string[]) {
  const bank = page.getByRole("group", { name: "Palabras" });
  for (const word of words) {
    await bank.locator('button[aria-pressed="false"]').filter({ hasText: new RegExp(`^${word.replace(/[?.]/g, "\\$&")}$`) }).first().click();
  }
}

async function currentSentence(page: Page) {
  const spanish = await page.getByRole("heading", { level: 2 }).innerText();
  return SENTENCES.inicial.find(({ es }) => es === spanish)!;
}

test("un niño ordena cinco frases: falla una, ve otra y se guarda una vez al día", async ({ page }) => {
  const admin = await createTestAdmin();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: admin.id });
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/juegos");
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    await expectNoHorizontalScroll(page);
    await capture(page, `72-juegos-${width}`);
  }
  await expect(page.getByRole("region", { name: "Ordena la frase" }).getByRole("listitem").first()).toContainText("Para tu nivel");
  await page.getByRole("link", { name: "Jugar: Ordena la frase, Muy sencilla" }).click();
  await expect(page.getByText("Frase 1 de 5")).toBeVisible();

  // La primera: mal, y después bien. No da rombo.
  let sentence = await currentSentence(page);
  const check = page.getByRole("button", { name: "Comprobar" });
  await expect(check).toBeDisabled();
  await place(page, tilesOf(sentence.en).toReversed());
  await check.click();
  await expect(page.getByText("Todavía no. La frase empieza por otra palabra.")).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `73-ordena-${width}`);
  }
  // Se quita tocándola, y el foco vuelve a su ficha.
  const last = tilesOf(sentence.en).at(-1)!;
  await page.getByRole("button", { name: `Quitar ${last}` }).click();
  await expect(page.getByRole("group", { name: "Palabras" }).getByRole("button", { name: last, exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Quitar todas" }).click();
  await place(page, tilesOf(sentence.en));
  await check.click();
  await expect(page.getByRole("heading", { name: "¡Muy bien!" })).toBeFocused();
  await expect(page.getByText(sentence.en, { exact: true })).toBeVisible();
  await expect(gems(page, 0, 5)).toBeVisible();
  await page.getByRole("button", { name: "Siguiente frase" }).click();

  // La segunda: se rinde y ve la solución.
  await expect(page.getByText("Frase 2 de 5")).toBeVisible();
  sentence = await currentSentence(page);
  await place(page, tilesOf(sentence.en).toReversed());
  await check.click();
  await page.getByRole("button", { name: "Ver la solución" }).click();
  await expect(page.getByRole("heading", { name: "Así se dice" })).toBeFocused();
  await page.getByRole("button", { name: "Siguiente frase" }).click();

  for (let i = 3; i <= 5; i++) {
    await expect(page.getByText(`Frase ${i} de 5`)).toBeVisible();
    sentence = await currentSentence(page);
    await place(page, tilesOf(sentence.en));
    await check.click();
    await expect(gems(page, i - 2, 5)).toBeVisible();
    await page.getByRole("button", { name: i === 5 ? "Ver el resultado" : "Siguiente frase" }).click();
  }
  await expect(page.getByRole("heading", { name: "Partida terminada" })).toBeFocused();
  await expect(page.getByText("Resultado guardado.")).toBeVisible();
  await expect(page.getByRole("list", { name: "Repaso de la partida" }).getByText("Para repasar")).toHaveCount(2);
  await capture(page, "74-ordena-final");
  expect((await getPracticeDays(kid.id))[0]).toMatchObject({ game_answers: 5, game_correct: 3, rounds: 1, points: 40 });

  // Otra partida el mismo día se guarda, pero no suma.
  await page.getByRole("button", { name: "Jugar otra vez" }).click();
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByText(`Frase ${i} de 5`)).toBeVisible();
    sentence = await currentSentence(page);
    await place(page, tilesOf(sentence.en));
    await check.click();
    await page.getByRole("button", { name: i === 5 ? "Ver el resultado" : "Siguiente frase" }).click();
  }
  await expect(page.getByText("Resultado guardado.")).toBeVisible();
  expect((await getPracticeDays(kid.id))[0]).toMatchObject({ game_answers: 5, game_correct: 3, rounds: 1, points: 40 });
  expect(await getExerciseRounds(kid.id)).toHaveLength(2);
  expect(await getUsageRows(kid.id)).toHaveLength(0);
  await page.getByRole("link", { name: "Todos los juegos" }).last().click();
  await expect(page.getByText("Tu mejor resultado: 5 de 5")).toBeVisible();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, admin.username, admin.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto(`/admin/cuentas/${kid.id}`);
  await expect(page.getByText("Juego: Ordena la frase (Muy sencilla)")).toHaveCount(2);
});

test("un adulto hace las parejas, falla una, y un fallo al guardar se puede repetir", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/juegos/parejas-b2");
  const pool = pairsOf("b2");
  const columns = page.getByRole("region", { name: "Parejas" }).getByRole("list");
  const english = columns.nth(0).getByRole("button");
  const spanish = (text: string) => columns.nth(1).getByRole("button", { name: text, exact: true });
  await expect(english).toHaveCount(6);
  const texts = await english.allInnerTexts();
  const meaning = (text: string) => pool.find(({ en }) => en === text)!.es;

  // Un fallo: se avisa y esa pareja ya no da rombo. En el móvil, el aviso queda a la vista sobre la barra.
  await page.setViewportSize({ width: 320, height: 640 });
  await english.nth(0).click();
  await spanish(meaning(texts[1])).click();
  const warning = page.getByText(`No: «${texts[0]}» no es`);
  await expect(warning).toBeInViewport({ ratio: 1 });
  const bar = await page.getByRole("navigation").filter({ visible: true }).last().boundingBox();
  const box = (await warning.boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(bar!.y);
  await page.setViewportSize({ width: 1280, height: 900 });
  // En cualquier orden: primero el español.
  await spanish(meaning(texts[0])).click();
  await english.nth(0).click();
  await expect(page.getByText(`¡Sí! «${texts[0]}» es`)).toBeVisible();
  await expect(gems(page, 0, 6)).toBeVisible();
  await english.nth(1).click();
  await spanish(meaning(texts[1])).click();
  await expect(gems(page, 1, 6)).toBeVisible();
  await english.nth(2).click();
  for (const width of [320, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `75-parejas-${width}`);
  }
  await spanish(meaning(texts[2])).click();
  for (const i of [3, 4, 5]) {
    await english.nth(i).click();
    await spanish(meaning(texts[i])).click();
  }
  await expect(page.getByText("6 de 6 parejas")).toBeVisible();

  await page.route("**/juegos/parejas-b2", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await page.getByRole("button", { name: "Ver el resultado" }).click();
  await expect(page.getByText("No se ha podido guardar el resultado.")).toBeVisible();
  await page.unroute("**/juegos/parejas-b2");
  await page.getByRole("button", { name: "Guardar otra vez" }).click();
  await expect(page.getByText("Resultado guardado.")).toBeVisible();
  expect(await getExerciseRounds(adult.id)).toMatchObject([{ source: "juego", correct: 5 }]);
  expect((await getPracticeDays(adult.id))[0]).toMatchObject({ game_answers: 6, game_correct: 5, points: 55 });

  expect((await page.goto("/juegos/no-existe"))?.status()).toBeLessThan(500);
  await expect(page.getByRole("region", { name: "Parejas" })).toHaveCount(0);
});
