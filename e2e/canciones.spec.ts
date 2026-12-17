import { expect, test, type Page } from "@playwright/test";

import { findSong, isSongOrder, SONGS, splitGap, timeline } from "../src/lib/songs/content";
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

// Canciones (D-044).

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}

const gems = (page: Page, won: number) => page.getByRole("img", { name: `Rombos ganados: ${won} de 6` });
const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { __spoken: { text: string }[] }).__spoken.map(({ text }) => text));

test("cada canción cuadra: notas, palabras, huecos y compases", () => {
  expect(new Set(SONGS.map(({ slug }) => slug)).size).toBe(SONGS.length);
  for (const song of SONGS) {
    expect(song.slug).toMatch(/^cancion-/);
    expect(song.lines.length).toBeLessThanOrEqual(10);
    for (const line of song.lines) {
      expect(line.sing.length, line.en).toBe(line.en.split(" ").length);
      expect(line.sing.reduce((sum, n) => sum + n), line.en).toBe(line.notes.length);
    }
    expect(song.gaps).toHaveLength(5);
    for (const { line, word, wrong } of song.gaps) {
      expect(song.lines[line].en.match(new RegExp(`\\b${word}\\b`, "gi")), word).toHaveLength(1);
      expect(splitGap(song.lines[line].en, word)).toHaveLength(2);
      expect(new Set([word, ...wrong]).size).toBe(3);
    }
    expect(isSongOrder(song, song.order)).toBe(true);
    expect(isSongOrder(song, song.order.toReversed())).toBe(false);
  }
  // Compases enteros. Algunas empiezan con una nota antes del primero (1 + …).
  const beats = Object.fromEntries(
    SONGS.map(({ slug, lines }) => [slug, lines.flatMap(({ notes }) => notes).reduce((sum, [, n]) => sum + n, 0)]),
  );
  expect(beats).toEqual({
    "cancion-twinkle": 12 * 4,
    "cancion-row": 8 * 6,
    "cancion-my-bonnie": 1 + 32 * 3,
    "cancion-jingle-bells": 16 * 4,
    "cancion-johnny": 1 + 16 * 6,
    "cancion-grandfathers-clock": 16 * 4,
    "cancion-home-on-the-range": 1 + 32 * 3,
    "cancion-auld-lang-syne": 16 * 4,
  });
  for (const level of ["inicial", "a1_a2", "b1", "b2"]) expect(SONGS.filter((song) => song.level === level)).toHaveLength(2);
  expect(timeline(SONGS[0].lines)[7]).toMatchObject({ start: 8, line: 1, word: 0 });
  // Los dos versos «ocean» de My Bonnie se pueden intercambiar.
  expect(isSongOrder(findSong("cancion-my-bonnie")!, [2, 1, 0, 3])).toBe(true);
});

test("un niño canta, repite y practica Twinkle; los puntos, una vez al día", async ({ page }) => {
  await fakeVoices(page, [{ name: "Local A", lang: "en-GB", localService: true }], true);
  const admin = await createTestAdmin();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: admin.id });
  const song = SONGS[0];
  await login(page, kid.username, kid.password);
  await page.getByRole("link", { name: /Canciones.*Aprende con ritmo/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Canciones" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Canciones" }).getByRole("listitem").first()).toContainText(song.title);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `76-canciones-${width}`);
  }
  await page.getByRole("link", { name: /Twinkle/ }).click();

  // La melodía ilumina la palabra que toca, y se puede parar.
  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole("button", { name: "Tocar la melodía" }).click();
  const now = page.locator("[data-now]");
  // En el móvil, el verso queda por encima de la barra.
  const bar = (await page.getByRole("navigation").filter({ visible: true }).last().boundingBox())!;
  await expect.poll(async () => { const box = await now.boundingBox(); return box !== null && box.y + box.height <= bar.y; }).toBe(true);
  await expect(now).toHaveText("little", { timeout: 10_000 });
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `77-cancion-${width}`);
  }
  // Leer un verso calla la melodía.
  await page.getByRole("button", { name: `Escuchar leído: ${song.lines[2].en}` }).click();
  await expect(now).toHaveCount(0);
  await expect.poll(() => spoken(page)).toEqual([song.lines[2].en]);

  // Repetir: sin micrófono, solo se escucha y se pasa al siguiente.
  const repeat = page.getByRole("region", { name: "3. Repite un verso despacio" });
  await expect(repeat.getByText("Verso 1 de 4")).toBeVisible();
  await expect(repeat.getByText("El micrófono no está disponible en esta cuenta.")).toBeVisible();
  await repeat.getByRole("button", { name: "Siguiente verso" }).click();
  await expect(repeat.getByText(song.lines[1].en)).toBeVisible();

  await page.getByRole("link", { name: "Practicar la canción" }).click();
  await page.getByRole("button", { name: "Empezar" }).click();
  for (const [i, gap] of song.gaps.entries()) {
    await expect(page.getByText(`Reto ${i + 1} de 6`)).toBeVisible();
    await expect(page.getByRole("heading", { name: "¿Qué palabra falta?" })).toBeFocused();
    const options = page.getByRole("group", { name: "Opciones" });
    if (i === 0) {
      // La respuesta no se adelanta en ningún nombre accesible.
      expect(await page.getByRole("region", { name: "¿Qué palabra falta?" }).getByText(song.lines[0].en).count()).toBe(0);
      await options.getByRole("button", { name: gap.wrong[0], exact: true }).click();
      await expect(page.getByText("La palabra es «star»: estrella.")).toBeVisible();
      await expect(gems(page, 0)).toBeVisible();
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await expectNoHorizontalScroll(page);
        await capture(page, `78-hueco-${width}`);
      }
    } else {
      await options.getByRole("button", { name: gap.word, exact: true }).click();
      await expect(gems(page, i)).toBeVisible();
    }
    await page.getByRole("button", { name: "Siguiente" }).click();
  }

  // Ordenar: mal y después bien. Sin rombo.
  const verses = page.getByRole("list", { name: "Versos" });
  const check = page.getByRole("button", { name: "Comprobar" });
  await expect(check).toBeDisabled();
  for (const line of song.order.toReversed()) await verses.getByRole("button", { name: song.lines[line].en }).click();
  await check.click();
  await expect(page.getByText("Todavía no: quita los versos")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalScroll(page);
  await capture(page, "79-versos-320");
  for (const line of song.order) await verses.getByRole("button", { name: song.lines[line].en }).click();
  for (const line of song.order) await verses.getByRole("button", { name: song.lines[line].en }).click();
  await check.click();
  await expect(page.getByRole("heading", { name: "Este es el orden" })).toBeFocused();
  await page.getByRole("button", { name: "Ver el resultado" }).click();
  await expect(page.getByText("Resultado guardado.")).toBeVisible();
  await capture(page, "80-cancion-final");
  const day = { game_answers: 6, game_correct: 4, rounds: 1 };
  expect((await getPracticeDays(kid.id))[0]).toMatchObject(day);

  await page.getByRole("link", { name: "Todas las canciones" }).click();
  await expect(page.getByText("Práctica: 4 de 6")).toBeVisible();
  expect(await getUsageRows(kid.id)).toHaveLength(0);

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, admin.username, admin.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto(`/admin/cuentas/${kid.id}`);
  await expect(page.getByText(`Canción: ${song.title}`)).toBeVisible();
});

test("las ocho canciones se abren, se tocan y caben en el móvil", async ({ page }) => {
  await fakeVoices(page, [{ name: "Local A", lang: "en-GB", localService: true }], true);
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.setViewportSize({ width: 320, height: 900 });
  for (const song of SONGS) {
    await page.goto(`/canciones/${song.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: song.title })).toBeVisible();
    await page.getByRole("button", { name: "Tocar la melodía" }).click();
    await expect(page.locator("[data-now]")).toHaveCount(1);
    await page.getByRole("button", { name: "Parar" }).click();
    await expectNoHorizontalScroll(page);
    await page.getByRole("link", { name: "Practicar la canción" }).click();
    await page.getByRole("button", { name: "Empezar" }).click();
    for (const gap of song.gaps) {
      await page.getByRole("group", { name: "Opciones" }).getByRole("button", { name: gap.word, exact: true }).click();
      await page.getByRole("button", { name: "Siguiente" }).click();
    }
    const verses = page.getByRole("list", { name: "Versos" }).getByRole("button");
    await expect(verses).toHaveCount(song.order.length);
    await expectNoHorizontalScroll(page);
  }
});

test("la voz natural solo lee versos de la app, y un menor necesita el permiso", async ({ page }) => {
  const admin = await createTestAdmin();
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/canciones/cancion-my-bonnie");
  const reply = page.waitForResponse(/api\/voz\/cancion\/cancion-my-bonnie\/f3/);
  await page.getByRole("button", { name: "Escuchar leído: Oh, bring back my Bonnie to me." }).click();
  expect((await reply).status()).toBe(200);
  const status = (path: string) => page.evaluate(async (url) => (await fetch(url)).status, `/api/voz/cancion/${path}`);
  expect(await status("cancion-my-bonnie/f9")).toBe(404);
  expect(await status("no-existe/f0")).toBe(404);
  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalScroll(page);
  await capture(page, "81-bonnie-320");
  expect(await getExerciseRounds(adult.id)).toHaveLength(0);

  // Un menor de 14 sin el permiso 2 no usa la voz natural.
  await page.context().clearCookies();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "10_13", guardianId: admin.id });
  await login(page, kid.username, kid.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  expect(await status("cancion-twinkle/f0")).toBe(403);
  await grantTestConsent(kid.id, admin.id, "voz_natural");
  expect(await status("cancion-twinkle/f0")).toBe(200);
});
