import { expect, test, type Page } from "@playwright/test";

import { ARCADE_GAMES, CHEERS } from "../src/lib/arcade/content";
import { AVATARS } from "../src/lib/avatars";
import {
  addPracticeToday,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getArcadePlays,
  getArcadeTokens,
  login,
  setArcadeTokens,
} from "./helpers";

// Arcade (D-053).

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}

test("cada juego tiene su avatar, y las felicitaciones son de avatares que existen", () => {
  const ids = new Set(AVATARS.map(({ id }) => id));
  for (const game of ARCADE_GAMES) expect(ids.has(game.host), game.slug).toBe(true);
  for (const cheer of CHEERS) expect(ids.has(cheer.avatar)).toBe(true);
  expect(new Set(ARCADE_GAMES.map(({ slug }) => slug)).size).toBe(ARCADE_GAMES.length);
});

test("las actividades dan fichas, como mucho tres", async () => {
  const student = await createTestStudent({ mustChangePassword: false });
  expect(await getArcadeTokens(student.id)).toBe(0);
  await addPracticeToday(student.id, { rounds: 1 });
  expect(await getArcadeTokens(student.id)).toBe(1);
  // Hablar con Lemon cuenta al llegar a cinco mensajes, una vez.
  await addPracticeToday(student.id, { messages: 4 });
  expect(await getArcadeTokens(student.id)).toBe(1);
  await addPracticeToday(student.id, { messages: 1 });
  expect(await getArcadeTokens(student.id)).toBe(2);
  await addPracticeToday(student.id, { messages: 3 });
  expect(await getArcadeTokens(student.id)).toBe(2);
  await addPracticeToday(student.id, { rounds: 4 });
  expect(await getArcadeTokens(student.id)).toBe(3);
});

test("sin fichas no se juega; con una, una tanda de penaltis entera", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "14_17", arcade: true });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await page
    .getByRole("link", { name: /Arcade/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Arcade" })).toBeVisible();
  await expect(page.getByText("0 tokens")).toBeVisible();
  await page.getByRole("link", { name: /Penalty Shootout/ }).click();
  await expect(page.getByText("Hi! I'm Beep, your goalkeeper.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Start/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Finish an activity to get a token" })).toBeVisible();

  await setArcadeTokens(student.id, 1);
  await page.reload();
  await page.getByText("Ayuda en español").click();
  await expect(page.getByText("Elige a qué parte de la portería tiras.")).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `126-arcade-intro-${width}`);
  }
  await page.getByRole("button", { name: "Start · uses 1 token" }).click();
  await expect(page.getByText("Shot 1 of 5")).toBeVisible();
  expect(await getArcadeTokens(student.id)).toBe(0);

  for (let shot = 1; shot <= 5; shot++) {
    await expect(page.getByText(`Shot ${shot} of 5`)).toBeVisible();
    await page.getByRole("button", { name: shot % 2 ? "Top left, top corner: 150 points" : "Bottom middle" }).click();
    await expect(page.getByRole("button", { name: "Shoot!" })).toBeFocused();
    if (shot === 1) {
      await page.setViewportSize({ width: 320, height: 900 });
      await expectNoHorizontalScroll(page);
      await capture(page, "127-penaltis-320");
      await page.setViewportSize({ width: 1280, height: 900 });
    }
    await page.waitForTimeout(150 + shot * 90);
    await page.keyboard.press("Enter");
    await expect(page.getByText(/GOAL|Saved|Over the bar/)).toBeVisible();
    await page.getByRole("button", { name: shot === 5 ? "See your score" : "Next shot" }).click();
  }

  await expect(page.getByRole("heading", { name: /New record!|Well played!/ })).toBeFocused();
  await expect(page.getByText("No tokens left. Finish an activity to play again!")).toBeVisible();
  await capture(page, "128-arcade-final-1280");
  const [played] = await getArcadePlays(student.id);
  expect(played).toMatchObject({ game: "penalties" });
  expect(played.score).toBeGreaterThanOrEqual(0);
  await expect(page.getByText(String(played.score), { exact: true })).toBeVisible();

  // El récord sale en el Arcade. Otra vez sin fichas.
  await page.getByRole("link", { name: "Back to the arcade" }).click();
  await expect(page.getByRole("link", { name: new RegExp(`Penalty Shootout.*Best: ${played.score}`) })).toBeVisible();
});

test("canasta y marcianitos", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas", arcade: true });
  await setArcadeTokens(student.id, 2);
  await login(page, student.username, student.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();

  await page.goto("/arcade/basketball");
  await page.getByLabel(/Calm mode/).check();
  await page.getByRole("button", { name: "Start · uses 1 token" }).click();
  for (let shot = 1; shot <= 8; shot++) {
    await expect(page.getByText(`Shot ${shot} of 8`)).toBeVisible();
    await page.getByRole("button", { name: /Free-throw line/ }).click();
    await page.waitForTimeout(200 + shot * 70);
    await page.getByRole("button", { name: "Shoot!" }).click();
    await expect(page.getByText(/Swish|Basket|rim|Too short|Too long/)).toBeVisible();
    if (shot === 1) await capture(page, "129-canasta-1280");
    await page.getByRole("button", { name: shot === 8 ? "See your score" : "Next shot" }).click();
  }
  await expect(page.getByRole("heading", { name: /New record!|Well played!/ })).toBeFocused();
  await expect(page.getByText("You have 1 token left.")).toBeVisible();

  // Cada partida empieza desde el Arcade.
  await expect(page.getByRole("button", { name: "Play again" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Back to the arcade" })).toBeVisible();
  // Algunos navegadores dan al primer fotograma una hora anterior a performance.now().
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    const original = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (callback) => original((time) => callback(time - 200));
  });
  await page.goto("/arcade/space");
  await page.getByRole("button", { name: "Start · uses 1 token" }).click();
  const canvas = page.getByRole("img", { name: /Star Defenders/ });
  await expect(canvas).toBeVisible();
  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(400);
  await page.keyboard.up("ArrowLeft");
  await page.getByRole("button", { name: "Fire" }).dispatchEvent("pointerdown");
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Fire" }).dispatchEvent("pointerup");
  await page.keyboard.press("p");
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `130-marcianitos-${width}`);
  }
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);

  const plays = await getArcadePlays(student.id);
  expect(plays.map(({ game }) => game)).toEqual(["basketball", "space"]);
  expect(plays[0].score).toBeLessThanOrEqual(31);
  expect(await getArcadeTokens(student.id)).toBe(0);
});

test("el Arcade empieza apagado, lo activa el tutor y las actividades no invitan a jugar", async ({
  page,
  browser,
}) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  // Apagado: ni en el menú ni en Inicio, y los juegos no se abren.
  await expect(page.getByRole("link", { name: /Arcade/ })).toHaveCount(0);
  await page.goto("/arcade/penalties");
  await expect(page).toHaveURL(/\/arcade$/);
  await expect(page.getByText("El Arcade no está activado en tu cuenta.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Penalty Shootout/ })).toHaveCount(0);

  // Las fichas se ganan igual, y terminar una actividad no lleva a jugar.
  await page.goto("/writing/writing-my-monster");
  await page
    .getByRole("textbox", { name: "Tu texto, en inglés" })
    .fill("My monster is big and green. It has got two eyes and it likes fish.");
  await page.getByRole("button", { name: "Pedir a Lemon que lo corrija" }).click();
  await expect(page).toHaveURL(/\/writing\/texto\//);
  await page.waitForTimeout(800);
  while (await page.getByRole("dialog").count()) {
    await page
      .getByRole("button", { name: /^(Next prize|Continue)$/ })
      .first()
      .click();
    await page.waitForTimeout(300);
  }
  await expect(page.getByRole("link", { name: /Play a game/ })).toHaveCount(0);
  expect(await getArcadeTokens(adult.id)).toBe(1);

  // El tutor lo activa desde la ficha.
  const tutorContext = await browser.newContext();
  const tutor = await tutorContext.newPage();
  const account = await createTestAdmin();
  await login(tutor, account.username, account.password);
  await expect(tutor.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await tutor.goto(`/admin/cuentas/${adult.id}`);
  await expect(tutor.getByText(/Apagado · 1 ficha/)).toBeVisible();
  await tutor.getByRole("button", { name: "Activar el Arcade" }).click();
  await tutor.getByRole("button", { name: "Sí, activar el Arcade" }).click();
  await expect(tutor.locator(".alert-success")).toHaveText("Arcade activado. Ya le aparece en el menú y en Inicio.");
  await expect(tutor.getByText(/Activado · 1 ficha/)).toBeVisible();
  await tutorContext.close();

  await page.goto("/");
  await page
    .getByRole("link", { name: /Arcade/ })
    .first()
    .click();
  await expect(page.getByText("1 token", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Penalty Shootout/ })).toBeVisible();
});

test("béisbol, coches, parque y esquí", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "14_17", arcade: true });
  await setArcadeTokens(student.id, 3);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await login(page, student.username, student.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();

  // Béisbol: unas veces se batea y otras se deja pasar la bola.
  await page.goto("/arcade/baseball");
  await expect(page.getByText("Hi! I'm Zuri, your pitcher.")).toBeVisible();
  await page.getByRole("button", { name: "Start · uses 1 token" }).click();
  for (let pitch = 1; pitch <= 10; pitch++) {
    await expect(page.getByText(`Pitch ${pitch} of 10`)).toBeVisible();
    await page.getByRole("button", { name: pitch % 2 ? "Contact swing" : "Power swing" }).click();
    await expect(page.getByText(/Here comes a (fastball|curveball|changeup)!/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Swing!" })).toBeFocused();
    if (pitch === 1) {
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await expectNoHorizontalScroll(page);
        await capture(page, `133-beisbol-${width}`);
      }
    }
    if (pitch % 3) {
      await page.waitForTimeout(700 + pitch * 90);
      await page.getByRole("button", { name: "Swing!" }).click();
    }
    await expect(page.getByText(/HOME RUN|Triple|Double|Single|Foul ball|Strike/)).toBeVisible();
    await page.getByRole("button", { name: pitch === 10 ? "See your score" : "Next pitch" }).click();
  }
  await expect(page.getByRole("heading", { name: /New record!|Well played!/ })).toBeFocused();

  // Coches: cambiar de carril y pausar.
  await page.goto("/arcade/racing");
  await page.getByRole("button", { name: "Start · uses 1 token" }).click();
  await expect(page.getByRole("img", { name: /Rally Rush/ })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.getByRole("button", { name: "Right lane" }).click();
  await page.waitForTimeout(1500);
  await page.keyboard.press("p");
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `134-coches-${width}`);
  }

  // Parque: saltar y agacharse.
  await page.goto("/arcade/runner");
  await page.getByRole("button", { name: "Start · uses 1 token" }).click();
  await expect(page.getByRole("img", { name: /Park Dash/ })).toBeVisible();
  await page.keyboard.press("Space");
  await page.waitForTimeout(500);
  await page.keyboard.down("ArrowDown");
  await page.waitForTimeout(400);
  await page.keyboard.up("ArrowDown");
  await page.getByRole("button", { name: "Jump" }).dispatchEvent("pointerdown");
  await page.getByRole("button", { name: "Jump" }).dispatchEvent("pointerup");
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Pause" }).click();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `135-parque-${width}`);
  }

  // Esquí: saltar y mantener pulsado en el aire. Se llega con el tope de fichas: se recarga una.
  await setArcadeTokens(student.id, 1);
  await page.goto("/arcade/ski");
  await expect(page.getByText("Hi! I'm Finn, your ski coach.")).toBeVisible();
  await page.getByRole("button", { name: "Start · uses 1 token" }).click();
  await expect(page.getByRole("img", { name: /Snow Flip/ })).toBeVisible();
  await page.waitForTimeout(2200);
  await page.keyboard.down("Space");
  await page.waitForTimeout(600);
  await page.keyboard.up("Space");
  await page.getByRole("button", { name: "Jump and flip" }).dispatchEvent("pointerdown");
  await page.getByRole("button", { name: "Jump and flip" }).dispatchEvent("pointerup");
  await page.keyboard.press("p");
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `136-esqui-${width}`);
  }
  expect(errors).toEqual([]);

  const plays = await getArcadePlays(student.id);
  expect(plays.map(({ game }) => game)).toEqual(["baseball", "racing", "runner", "ski"]);
  expect(plays[0].score).toBeLessThanOrEqual(1000);
  expect(await getArcadeTokens(student.id)).toBe(0);
});
