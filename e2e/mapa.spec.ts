import { expect, test, type Page } from "@playwright/test";

import { GAMES } from "../src/lib/games/arcade";
import { JOKE_ROUNDS } from "../src/lib/games/rounds";
import { activityOf, isPassed, PATHS, ZONES, zoneGoal } from "../src/lib/journey/content";
import { PACK_GROUPS } from "../src/lib/levels/packs";
import { LISTENINGS } from "../src/lib/listening/content";
import { MEDALS_EN, SPEAKERS, TREASURES, treasureOf } from "../src/lib/rewards/content";
import { SCENES, type SceneLevel } from "../src/lib/scenes/content";
import { SONGS } from "../src/lib/songs/content";
import { WRITING_TASKS } from "../src/lib/writing/content";
import {
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  login,
  setPracticeDay,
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
  // Los mapas tienen 60 paradas (D-061): Radio Acidev (D-066) solo está en Listening.
  const listenings = LISTENINGS.filter(({ kind }) => !kind.startsWith("Radio"));
  // El mapa «C1 o más» lleva los temas de C1 y también los de C2 (D-069).
  const packs: Record<SceneLevel, string[]> = {
    inicial: ["primaria"],
    a1_a2: ["secundaria"],
    b1: ["b1"],
    b2: ["b2"],
    c1: ["c1", "c2"],
  };
  for (const level of Object.keys(PATHS) as SceneLevel[]) {
    const all = [...SCENES, ...listenings, ...SONGS, ...WRITING_TASKS, ...JOKE_ROUNDS, ...GAMES]
      .filter((item) => item.level === level)
      .map((item) => item.slug)
      .concat(PACK_GROUPS.filter((group) => packs[level].includes(group.id)).flatMap((group) => group.packs.map((pack) => pack.slug)));
    expect(PATHS[level].flat().sort()).toEqual(all.sort());
    expect(PATHS[level]).toHaveLength(ZONES[level].length);
    expect(ZONES[level].at(-1)!.id).toBe("castillo");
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
  // Para abrir la zona siguiente: 3 de 4, 4 de 5, 4 de 6.
  for (const [stops, needed] of [[4, 3], [5, 4], [6, 4]]) expect(zoneGoal(stops)).toBe(needed);
  // Ninguna zona exige un Writing: un menor sin permiso de IA puede seguir.
  for (const zones of Object.values(PATHS))
    for (const zone of zones)
      expect(zone.filter((slug) => !slug.startsWith("writing-")).length).toBeGreaterThanOrEqual(zoneGoal(zone.length));
});

test("el primer día invita a empezar, y una ronda a medias es lo primero al volver", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(card(page).getByRole("heading", { level: 2 })).toHaveText("Tu primera parada: Presente");
  await expect(card(page)).toContainText("Empieza al cumplir tu objetivo");
  await expect(card(page)).toContainText(`0 de ${PATHS.a1_a2.flat().length}`);

  await page.getByRole("link", { name: "Ver el mapa" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Mapa · A1–A2" })).toBeVisible();
  await expect(page.getByRole("heading", { name: `Llevas 0 de ${PATHS.a1_a2.flat().length} paradas` })).toBeVisible();
  // Las zonas siguientes están cerradas, y en la primera se puede ir en cualquier orden.
  await expect(stop(page, /Salud/)).toContainText("cerrada");
  await expect(stop(page, /Salud/).getByRole("button")).toHaveCount(0);
  await stop(page, /Cantidades/).getByRole("button").click();
  await expect(page).toHaveURL(/\/practicar\/.+/);
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Comprobar respuesta" }).click();
  await expect(page.getByRole("button", { name: "Siguiente reto" })).toBeVisible();

  // Desde la ronda se puede volver al mapa, y en el móvil arriba queda el logo.
  const exits = page.getByRole("navigation", { name: "Salir de los retos" });
  await expect(exits.getByRole("link", { name: "Todos los temas" })).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.getByRole("link", { name: "Acidev English, ir al inicio" }).filter({ visible: true })).toHaveCount(1);
  // El menú también se abre en el móvil: la barra inferior no lleva todas las secciones.
  const menuButton = page.getByRole("button", { name: "Menú" }).filter({ visible: true });
  await menuButton.click();
  await expect(page.locator("#menu-lateral").getByRole("link", { name: "Canciones" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menuButton).toHaveAttribute("aria-expanded", "false");
  await expect(menuButton).toBeFocused();
  await exits.getByRole("link", { name: "Mapa" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Mapa · A1–A2" })).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });

  await page.goto("/");
  await expect(card(page).getByRole("heading", { level: 2 })).toHaveText("Siguiente parada: Cantidades");
  await expect(card(page)).toContainText("La última vez, hoy: retos «Secundaria: Cantidades», sin terminar.");
  await card(page).getByRole("button", { name: "Seguir la aventura" }).click();
  await expect(page).toHaveURL(/\/practicar\/.+/);
});

test("el mapa marca lo superado, la racha se pausa y el castillo se conquista zona a zona", async ({ page }) => {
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
  // La medalla de la primera zona se entrega al entrar, una sola vez.
  await expect(page.getByRole("dialog", { name: "The Hello Town medal" })).toContainText("You finished every stop");
  // Hay que leerlo: ni Escape ni el botón lo cierran al principio.
  await expect(page.getByRole("button", { name: "Read it first…" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(page.getByText("Medalla del Pueblo Hola.")).toBeHidden();
  await page.getByRole("dialog").getByText("Ver la traducción").click();
  await expect(page.getByText("Medalla del Pueblo Hola.")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(card(page)).toContainText("2 semanas");
  await expect(card(page)).toContainText("En pausa: no la pierdes");
  await expect(card(page)).toContainText(`6 de ${PATHS.a1_a2.flat().length}`);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `100-inicio-${width}`);
  }

  await page.goto("/mapa");
  await expect(page.getByText("¡Zona superada!")).toHaveCount(1);
  await expect(stop(page, /Presente/)).toContainText("superada");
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

  await page.getByRole("link", { name: "B2", exact: true }).click();
  await expect(page.getByRole("heading", { name: `Llevas 0 de ${PATHS.b2.flat().length} paradas` })).toBeVisible();

  // Las de las demás zonas, salvo los textos, que se guardan aparte.
  const done = PATHS.a1_a2
    .slice(1)
    .flat()
    .filter((slug) => !slug.startsWith("writing-"));
  await setStopResults(
    student.id,
    done.map((scene) => ({ source: scene.startsWith("sec-") ? "nivel" : "escena", scene, total: 8, correct: 8 })),
  );
  await setPracticeWeek(student.id, 0);
  await page.goto("/mapa");
  const prizes = page.getByRole("dialog");
  await expect(prizes).toContainText("The Silver Cup");
  // La copa y una medalla por cada zona que se acaba de superar: se enseñan 3 y el resto (si no se ganó antes) queda en la vitrina.
  const medals = ZONES.a1_a2.slice(2, -1).map(({ id }) => MEDALS_EN[id].name);
  await expect(prizes).toContainText("1 of 4");
  await page.waitForTimeout(500);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await capture(page, `103-copa-${width}`);
  }
  for (const medal of medals.slice(0, 2)) {
    await page.getByRole("button", { name: "Next prize" }).click();
    await expect(prizes).toContainText(medal);
  }
  await page.getByRole("button", { name: "Next prize" }).click();
  await expect(prizes).toContainText(/And \d+ more prizes!/);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(prizes).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "¡Has conquistado el castillo!" })).toBeVisible();
  await page.goto("/");
  await expect(card(page)).toContainText("3 semanas");
  await expect(card(page)).not.toContainText("En pausa");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("una zona en la que ya se ha superado algo no se cierra, aunque se añadan paradas (D-061)", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  // Solo una parada de la tercera zona: las dos primeras no llegan a lo que piden.
  const [third] = PATHS.inicial[2];
  await setStopResults(student.id, [{ source: "escena", scene: third, total: 4, correct: 4 }]);
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/mapa?nivel=inicial");
  await expect(page.getByText(/^Cerrada: /)).toHaveCount(ZONES.inicial.length - 3);
  await expect(stop(page, new RegExp(activityOf(third).title))).toContainText("superada");
});

test("las frases y los tesoros están completos", () => {
  for (const { avatar, hello, prize } of SPEAKERS) {
    expect(avatar).toBeGreaterThan(0);
    expect(avatar).toBeLessThanOrEqual(42);
    expect(hello.length).toBeGreaterThan(1);
    for (const [en, es] of [...hello, prize]) expect(en && es && en !== es).toBeTruthy();
  }
  expect(new Set(SPEAKERS.map(({ avatar }) => avatar)).size).toBe(SPEAKERS.length);
  // «Otra frase» avanza de 7 en 7: tiene que pasar por todas.
  expect(SPEAKERS.flatMap(({ hello }) => hello).length % 7).not.toBe(0);
  expect(treasureOf(1).id).toBe("llave");
  expect(treasureOf(TREASURES.length + 1).id).toBe("llave");
});

test("la tercera actividad del día abre el cofre, y el tesoro queda en la vitrina", async ({ page }) => {
  const admin = await createTestAdmin();
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  await setPracticeDay(student.id, today, { rounds: 1, messages: 5 });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(card(page)).toContainText("Te falta 1 actividad");
  await expect(page.getByRole("img", { name: "2 de 3 actividades de hoy" })).toBeVisible();
  const said = card(page).locator("[aria-live]");
  const before = await said.innerText();
  await page.getByRole("button", { name: "Otra frase" }).click();
  await expect(said).not.toHaveText(before);

  // La tercera: una ronda de bromas.
  await page.goto("/juegos");
  await page.getByRole("button", { name: "Jugar: A comer" }).click();
  await expect(page).toHaveURL(/\/practicar\/.+/);
  for (let i = 1; i <= 3; i += 1) {
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Comprobar respuesta" }).click();
    await page.getByRole("button", { name: i === 3 ? "Ver el resultado" : /Siguiente/ }).click();
  }
  // Tras unos retos el premio no tapa el repaso: espera a que se pida.
  const dialog = page.getByRole("dialog");
  await expect(page.getByRole("heading", { name: "Repasa las bromas" })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "Ver tu premio" }).click();
  await expect(dialog).toContainText("You found a treasure chest!");
  await capture(page, "104-cofre");
  await page.getByRole("button", { name: "Open the chest" }).click();
  await expect(dialog).toContainText("the key to success");
  await page.waitForTimeout(500);
  await capture(page, "105-tesoro");
  await page.getByRole("dialog").getByText("Ver la traducción").click();
  await expect(dialog).toContainText("«the key to success» significa «la clave del éxito».");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.waitForTimeout(3000);
  await capture(page, "108-traduccion");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(dialog).toHaveCount(0);
  // El foco no se pierde: pasa a la vitrina, donde estaba el botón.
  await expect(page.getByRole("link", { name: "Ver mi vitrina" })).toBeFocused();

  await page.goto("/");
  await expect(card(page)).toContainText("¡Cofre de hoy abierto!");
  await expect(dialog).toHaveCount(0);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `106-inicio-${width}`);
  }
  await page.getByRole("link", { name: "Mi vitrina" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Mi vitrina" })).toBeVisible();
  await expect(page.getByText("Tienes 0 copas, 0 medallas y 1 cofre abierto.")).toBeVisible();
  await expect(page.getByText("Por descubrir")).toHaveCount(TREASURES.length - 1);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `107-vitrina-${width}`);
  }

  await page.context().clearCookies();
  await login(page, admin.username, admin.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/admin/cuentas/${student.id}`);
  await expect(page.getByText("0 copas · 0 medallas · 1 cofre")).toBeVisible();
});

test("si hay muchos premios, se leen tres y el resto queda en la vitrina", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  for (const day of ["01", "02", "03", "04", "05"]) await setPracticeDay(student.id, `2026-11-${day}`, { rounds: 3 });
  await login(page, student.username, student.password);
  const dialog = page.getByRole("dialog");
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole("button", { name: "Open the chest" }).click();
    await page.getByRole("button", { name: "Next prize" }).click();
  }
  await expect(dialog).toContainText("And 2 more prizes!");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(dialog).toHaveCount(0);
  await page.goto("/vitrina");
  await expect(page.getByText("5 cofres abiertos")).toBeVisible();
});

test("al entrar saluda un avatar en inglés, antes de los premios y una sola vez", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await setPracticeDay(student.id, "2026-11-02", { rounds: 3 });
  await login(page, student.username, student.password, { greeting: true });
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: "Read it first…" })).toBeDisabled();
  const text = await dialog.locator("p[lang=en]").innerText();
  const [, es] = SPEAKERS.flatMap(({ hello }) => hello).find(([en]) => en === text)!;
  await expect(dialog.getByText(es)).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeVisible();
  // El foco empieza en el título y el fondo no se desplaza.
  await expect(dialog.getByRole("heading")).toBeFocused();
  await page.mouse.move(20, 400);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 700 });
    await capture(page, `109-saludo-${width}`);
  }
  await dialog.getByText("Ver la traducción").click();
  await expect(dialog.getByText(es)).toBeVisible();
  // Se llega al botón con el tabulador y, una vez leído, Escape sirve para seguir.
  await page.keyboard.press("Tab");
  await expect(dialog.locator("button")).toBeFocused();
  await expect(dialog.getByRole("button", { name: "Let's go!" })).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toContainText("You found a treasure chest!");
  await page.getByRole("button", { name: "Open the chest" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(dialog).toHaveCount(0);

  // La frase sigue en Inicio y el saludo no se repite hasta otro día u otra sesión.
  await page.reload();
  await expect(card(page).locator("[aria-live]")).toContainText(text);
  await page.waitForTimeout(1000);
  await expect(dialog).toHaveCount(0);
  await page.context().clearCookies();
  await login(page, student.username, student.password, { greeting: true });
  await expect(dialog.getByText(text)).toBeVisible();
});
