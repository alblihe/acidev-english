import { expect, test, type Page } from "@playwright/test";

import {
  checkAnswer,
  correctStory,
  findStory,
  STORIES,
  storyView,
} from "../src/lib/stories/content";
import {
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  fakeVoices,
  getExerciseRounds,
  getPracticeDays,
  login,
} from "./helpers";

// Historias (D-065).

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS)
    await page.screenshot({
      path: `${process.env.CAPTURAS}/${name}.png`,
      fullPage: true,
    });
}

const spoken = (page: Page) =>
  page.evaluate(() =>
    (window as unknown as { __spoken: { text: string }[] }).__spoken.map(
      ({ text }) => text,
    ),
  );

test("cada historia cuadra, y las soluciones no llegan al navegador", () => {
  expect(new Set(STORIES.map(({ slug }) => slug)).size).toBe(STORIES.length);
  for (const level of ["inicial", "a1_a2", "b1", "b2"]) {
    expect(
      STORIES.filter((story) => story.level === level).length,
    ).toBeGreaterThanOrEqual(2);
  }
  for (const story of STORIES) {
    expect(story.slug).toMatch(/^historia-/);
    expect(story.checks).toHaveLength(4);
    // Las preguntas van en orden, después de una frase y antes de la última.
    const afters = story.checks.map(({ after }) => after);
    expect(afters).toEqual(afters.toSorted((a, b) => a - b));
    expect(new Set(afters).size).toBe(afters.length);
    expect(Math.max(...afters)).toBeLessThan(story.lines.length);
    for (const { options, en } of story.checks)
      expect(new Set(options).size, en).toBe(3);
    expect(
      new Set(story.checks.map(({ answer }) => answer)).size,
    ).toBeGreaterThan(1);
    const sent = JSON.stringify(storyView(story));
    for (const { why } of story.checks) expect(sent).not.toContain(why);
    expect(sent).not.toMatch(/"(answer|why)"/);
    const good = story.checks.map(({ answer }) => answer);
    expect(correctStory(story, good)).toBe(4);
    for (const bad of [null, [], [0, 0, 0], [0, 0, 0, 3], [0, 0, 0, "1"]])
      expect(correctStory(story, bad)).toBeNull();
    expect(checkAnswer(story, 4, 0)).toBeNull();
    expect(checkAnswer(story, "0", 0)).toBeNull();
  }
});

test("un niño lee una historia frase a frase, contesta por el camino y se guarda", async ({
  page,
}) => {
  await fakeVoices(
    page,
    [{ name: "Local A", lang: "en-GB", localService: true }],
    true,
  );
  const admin = await createTestAdmin();
  const kid = await createTestStudent({
    mustChangePassword: false,
    ageBand: "6_9",
    guardianId: admin.id,
  });
  const story = findStory("historia-lost-teddy")!;
  await login(page, kid.username, kid.password);
  await expect(
    page.getByRole("heading", { level: 1, name: `¡Hola, ${kid.username}!` }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: /Historias.*Cuentos con preguntas/ })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Historias" }),
  ).toBeVisible();
  const first = page
    .getByRole("list", { name: "Historias" })
    .getByRole("listitem")
    .first();
  await expect(first).toContainText("Para tu nivel");
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `historias-${width}`);
  }
  await page.getByRole("link", { name: new RegExp(story.title) }).click();
  await expect(
    page.getByText("Tu tutor puede ver tus aciertos."),
  ).toBeVisible();
  await page.getByRole("button", { name: "Empezar la historia" }).click();
  const list = page.getByRole("list", { name: "Historia" });
  await expect(list.getByText(story.lines[0][1])).toBeVisible();
  // Solo la primera frase, y se lee en voz alta.
  await expect(list.getByText(story.lines[1][1])).toHaveCount(0);
  await expect.poll(() => spoken(page)).toEqual([story.lines[0][1]]);

  const next = page.getByRole("button", { name: "Continuar" });
  for (const [
    q,
    { after, en, es, options, answer },
  ] of story.checks.entries()) {
    while (
      (await list.getByText(story.lines[after][1], { exact: true }).count()) ===
      0
    )
      await next.click();
    await expect(
      page.getByRole("heading", { name: `Pregunta ${q + 1} de 4` }),
    ).toBeFocused();
    await expect(next).toHaveCount(0);
    const group = page.getByRole("group", { name: en });
    await expect(group).toContainText(es);
    // La segunda, mal.
    await group
      .getByRole("radio", {
        name: options[q === 1 ? (answer + 1) % 3 : answer],
        exact: true,
      })
      .check();
    if (q === 1) {
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await expectNoHorizontalScroll(page);
        await capture(page, `historia-pregunta-${width}`);
      }
    }
    await page.getByRole("button", { name: "Comprobar" }).click();
    await expect(page.getByText(story.checks[q].why)).toBeVisible();
    await expect(
      page.getByText(q === 1 ? "Casi" : "¡Bien!").last(),
    ).toBeVisible();
  }
  await page.getByRole("button", { name: "Ver la traducción" }).click();
  await expect(list.getByText(story.lines[0][2])).toBeVisible();
  while (
    (await page
      .getByRole("button", { name: "Terminar la historia" })
      .count()) === 0
  )
    await next.click();
  await expect(list.getByRole("listitem")).toHaveCount(story.lines.length + 4);
  await page.getByRole("button", { name: "Terminar la historia" }).click();
  await expect(page.getByRole("heading", { name: "¡Fin!" })).toBeFocused();
  await expect(
    page.getByRole("img", { name: "Rombos ganados: 3 de 4" }),
  ).toBeVisible();
  await expect(page.getByText("Resultado guardado.")).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `historia-fin-${width}`);
  }
  const rounds = await getExerciseRounds(kid.id);
  expect(rounds).toHaveLength(1);
  expect(rounds[0]).toMatchObject({
    source: "listening",
    topic: `Historia: ${story.title}`,
    total: 4,
    correct: 3,
  });
  expect((await getPracticeDays(kid.id))[0]).toMatchObject({
    listening_answers: 4,
    listening_correct: 3,
    rounds: 1,
  });

  await page.getByRole("button", { name: "Leerla otra vez" }).click();
  await expect(
    page.getByRole("button", { name: "Empezar la historia" }),
  ).toBeVisible();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Todas las historias" })
    .first()
    .click();
  await expect(page.getByText("Aciertos: 3 de 4")).toBeVisible();
});

test("sin voz en voz alta no se lee nada, y una historia que no existe no tiene página", async ({
  page,
}) => {
  await fakeVoices(
    page,
    [{ name: "Local A", lang: "en-GB", localService: true }],
    true,
  );
  const student = await createTestStudent({ mustChangePassword: false });
  const story = findStory("historia-last-train")!;
  await login(page, student.username, student.password);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: `¡Hola, ${student.username}!`,
    }),
  ).toBeVisible();
  await page.goto(`/historias/${story.slug}`);
  await page.getByRole("button", { name: "Leer en voz alta" }).click();
  await expect(
    page.getByRole("button", { name: "Leer en voz alta" }),
  ).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Empezar la historia" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(
    page.getByRole("list", { name: "Historia" }).getByText(story.lines[1][1]),
  ).toBeVisible();
  expect(await spoken(page)).toEqual([]);
  // En B2 la pregunta va solo en inglés.
  await expect(
    page.getByRole("group", { name: story.checks[0].en }),
  ).not.toContainText(story.checks[0].es);
  // La voz de cada frase sale de la ruta de Listening; una frase que no existe da 404.
  const status = (path: string) =>
    page.evaluate(async (url) => (await fetch(url)).status, path);
  expect(
    await status(`/api/voz/listening/${story.slug}/f${story.lines.length}`),
  ).toBe(404);
  expect((await page.goto("/historias/no-existe"))?.status()).toBeLessThan(500);
  await expect(
    page.getByRole("button", { name: "Empezar la historia" }),
  ).toHaveCount(0);
});
