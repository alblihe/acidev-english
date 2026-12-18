import { expect, test, type Page } from "@playwright/test";

import { buildExam, correctExam, examView, type Exam } from "../src/lib/exam/content";
import { EXAMS } from "../src/lib/exam/questions";
import { castleGoal, PATHS } from "../src/lib/journey/content";
import type { SceneLevel } from "../src/lib/scenes/content";
import {
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  fakeVoices,
  getExams,
  login,
  moveExamsBack,
  setLevel,
  setStopResults,
} from "./helpers";

// Prueba de nivel (D-051).

test.afterAll(async () => {
  await deleteTestAccounts();
});

const capture = (page: Page, name: string) =>
  process.env.CAPTURAS ? page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true }) : undefined;

/** Con todas las paradas superadas, salvo las de Writing, que no son rondas. */
async function conquer(userId: string, level: SceneLevel) {
  const slugs = PATHS[level].flat().filter((slug) => !slug.startsWith("writing-"));
  expect(slugs.length).toBeGreaterThanOrEqual(castleGoal(PATHS[level].flat().length));
  await setStopResults(
    userId,
    slugs.map((scene) => ({ source: "juego", scene, total: 6, correct: 6 })),
  );
}

/** La voz natural falla: suena la del dispositivo, que aquí es de mentira. */
async function useDeviceVoice(page: Page) {
  await fakeVoices(page, [{ name: "Local A", lang: "en-GB", localService: true }], true);
  await page.route("**/api/voz/listening/**", (route) => route.fulfill({ status: 502, body: "{}" }));
}

/** Cierra los premios que salgan al entrar. */
async function closePrizes(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  while (await dialog.count()) {
    await page.getByRole("button", { name: /^(Next prize|Continue)$/ }).click();
    await page.waitForTimeout(200);
  }
}

/** Contesta las cuatro partes, con los fallos que se pidan al principio. */
async function answer(page: Page, exam: Exam, wrong: number) {
  for (const part of ["Gramática", "Vocabulario", "Lectura", "Audio"]) {
    await expect(page.getByRole("heading", { level: 2, name: part })).toBeFocused();
    const id = { Gramática: "gramatica", Vocabulario: "vocabulario", Lectura: "lectura", Audio: "audio" }[part];
    for (const [i, item] of exam.items.entries()) {
      if (item.part !== id) continue;
      const value = i < wrong ? (item.answer + 1) % 3 : item.answer;
      await page.locator(`[name="pregunta-${i}"]`).nth(value).check();
    }
    await page.getByRole("button", { name: part === "Audio" ? "Entregar la prueba" : "Siguiente parte" }).click();
  }
}

test("cada versión cuadra, y las soluciones no llegan al navegador", () => {
  const sentences: string[] = [];
  const audios: string[] = [];
  for (const level of Object.keys(EXAMS) as SceneLevel[]) {
    for (const version of [1, 2] as const) {
      for (const short of [false, true]) {
        const exam = buildExam(level, version, short);
        expect(exam.items).toHaveLength(short ? 10 : 20);
        // Marcar siempre la misma opción no aprueba, ni se acerca.
        for (const place of [0, 1, 2])
          expect(exam.items.filter(({ answer: right }) => right === place).length).toBeLessThanOrEqual(short ? 4 : 7);
        const sent = JSON.stringify(examView(exam));
        expect(sent).not.toMatch(/"(answer|why|stop)"/);
        for (const { why } of exam.items) expect(sent).not.toContain(why);
        for (const [, , es] of exam.audio.lines) expect(sent).not.toContain(es);
        const good = exam.items.map(({ answer: right }) => right);
        expect(correctExam(exam, good)!.items.every(({ ok }) => ok)).toBe(true);
        for (const bad of [null, [], good.slice(1), good.with(0, 3)]) expect(correctExam(exam, bad)).toBeNull();
        if (short) continue;
        audios.push(exam.audio.slug);
        for (const { part, en, es, options, stop } of exam.items) {
          expect(new Set(options).size, en).toBe(3);
          if (stop) {
            sentences.push(en);
            expect(en.split("___"), en).toHaveLength(2);
            // Lo fallado se repasa en una parada de su mismo mapa.
            expect(PATHS[level].flat(), en).toContain(stop);
          }
          // En el primer nivel, las preguntas de los textos van también en español.
          if (part === "lectura" || part === "audio") expect(Boolean(es), en).toBe(level === "inicial");
        }
      }
    }
  }
  expect(new Set(sentences).size).toBe(sentences.length);
  expect(new Set(audios).size).toBe(8);
});

test("se abre con el castillo; si no sale, repaso y otra al día siguiente; al superarla, sube de nivel", async ({
  page,
}) => {
  test.slow();
  await useDeviceVoice(page);
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/prueba");
  await expect(page.getByRole("heading", { name: "Primero, conquista el castillo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Empezar la prueba" })).toHaveCount(0);

  await conquer(student.id, "a1_a2");
  await page.goto("/");
  await closePrizes(page);
  await expect(page.getByRole("link", { name: "Prueba de nivel" })).toBeVisible();
  await page.goto("/mapa");
  await capture(page, "110-mapa-con-prueba");
  await page.getByRole("link", { name: "Hacer la prueba de nivel" }).click();
  await expect(page.getByText("Son 20 preguntas")).toContainText("Se aprueba con 14.");
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `111-presentacion-${width}`);
  }
  await page.getByRole("button", { name: "Empezar la prueba" }).click();

  // Sin contestar no se pasa: el foco va a la primera que falta.
  await page.getByRole("button", { name: "Siguiente parte" }).click();
  await expect(page.locator(`[name="pregunta-0"]`).first()).toBeFocused();
  await expect(page.getByText("Elige una respuesta.")).toHaveCount(8);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `112-gramatica-${width}`);
  }
  const first = buildExam("a1_a2", 1, false);
  for (const [i, item] of first.items.entries()) {
    if (item.part === "gramatica")
      await page
        .locator(`[name="pregunta-${i}"]`)
        .nth((item.answer + 1) % 3)
        .check();
  }
  await page.getByRole("button", { name: "Siguiente parte" }).click();
  await page.getByRole("button", { name: "Parte anterior" }).click();
  await answer(page, first, 8);
  await expect(page.getByRole("heading", { name: "Esta vez no ha salido" })).toBeFocused();
  await expect(page.getByText("12 de 20 aciertos")).toBeVisible();
  // Cinco temas fallados en gramática: los cinco se proponen.
  const stops = page.getByRole("list", { name: "Actividades para repasar" }).getByRole("listitem");
  await expect(stops).toHaveCount(5);
  await expect(page.getByText(first.items[0].why)).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `113-no-superada-${width}`);
  }
  expect(await getExams(student.id)).toMatchObject([
    { level: "a1_a2", version: 1, correct: 12, total: 20, passed: false },
  ]);

  // Hoy ya no se puede.
  await page.goto("/prueba");
  await expect(page.getByRole("heading", { name: "Mañana puedes volver a intentarlo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Empezar la prueba" })).toHaveCount(0);
  await expect(stops.filter({ visible: true })).toHaveCount(5);
  await capture(page, "114-manana");

  // Al día siguiente, con la otra versión.
  await moveExamsBack(student.id);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Vamos otra vez" })).toBeVisible();
  await page.getByRole("button", { name: "Empezar la prueba" }).click();
  const second = buildExam("a1_a2", 2, false);
  for (const part of ["gramatica", "vocabulario", "lectura"]) {
    for (const [i, item] of second.items.entries())
      if (item.part === part) await page.locator(`[name="pregunta-${i}"]`).nth(item.answer).check();
    if (part === "lectura") {
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        await expectNoHorizontalScroll(page);
        await capture(page, `115-lectura-${width}`);
      }
    }
    await page.getByRole("button", { name: "Siguiente parte" }).click();
  }
  // El audio suena dos veces y no enseña su texto.
  await expect(page.getByRole("main").getByText(second.audio.lines[3][1])).toHaveCount(0);
  await page.getByRole("button", { name: "Escuchar" }).click();
  await expect(page.getByText("Ha sonado 1 de 2 veces.")).toBeVisible();
  await page.getByRole("button", { name: "Segunda vez" }).click();
  await expect(page.getByText("Ya ha sonado dos veces.")).toBeVisible();
  await capture(page, "116-audio");
  for (const [i, item] of second.items.entries())
    if (item.part === "audio") await page.locator(`[name="pregunta-${i}"]`).nth(item.answer).check();
  await page.getByRole("button", { name: "Entregar la prueba" }).click();
  await expect(page.getByRole("heading", { name: "¡Prueba superada!" })).toBeFocused();
  await expect(page.getByText("20 de 20 aciertos")).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `117-superada-${width}`);
  }
  await page.getByRole("button", { name: "Subir de nivel" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Mapa · B1" })).toBeVisible();
  // El nivel nuevo empieza con su castillo por conquistar.
  await page.goto("/prueba");
  await expect(page.getByRole("heading", { name: "Primero, conquista el castillo" })).toBeVisible();
});

test("de 6 a 9 años son 10 preguntas, y si el nivel lo fijó el tutor, decide el tutor", async ({ page }) => {
  test.slow();
  await useDeviceVoice(page);
  const admin = await createTestAdmin();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: admin.id });
  await setLevel(kid.id, "inicial", "admin");
  await conquer(kid.id, "inicial");
  await login(page, kid.username, kid.password);
  await closePrizes(page);
  await page.goto("/prueba");
  await expect(page.getByText("Son 10 preguntas")).toContainText("Se aprueba con 7.");
  await page.getByRole("button", { name: "Empezar la prueba" }).click();
  // Sin conexión no se pierde nada.
  await page.route("**/prueba", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await answer(page, buildExam("inicial", 1, true), 3);
  await expect(page.getByText("No se ha podido entregar.")).toBeVisible();
  await capture(page, "118-audio-nino");
  await page.unroute("**/prueba");
  await page.getByRole("button", { name: "Entregar la prueba" }).click();
  await expect(page.getByRole("heading", { name: "¡Prueba superada!" })).toBeVisible();
  await expect(page.getByText("Tu tutor eligió tu nivel")).toBeVisible();
  await expect(page.getByRole("button", { name: "Subir de nivel" })).toHaveCount(0);

  await page.context().clearCookies();
  await login(page, admin.username, admin.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/admin/cuentas/${kid.id}`);
  await expect(page.getByText(/superada el .*, 7 de 10\. Como su nivel lo fijaste tú/)).toBeVisible();
  await capture(page, "119-ficha");
});

test("en el nivel más alto no hay adónde subir: propone seguir practicando", async ({ page }) => {
  test.slow();
  await useDeviceVoice(page);
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await setLevel(student.id, "c1_c2", "alumno");
  await conquer(student.id, "b2");
  await login(page, student.username, student.password);
  await closePrizes(page);
  await page.goto("/prueba");
  await page.getByRole("button", { name: "Empezar la prueba" }).click();
  await answer(page, buildExam("b2", 1, false), 0);
  await expect(page.getByText("Has llegado al nivel más alto")).toBeVisible();
  await expect(page.getByRole("link", { name: "Hablar con Lemon" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Prueba superada" })).toBeVisible();
  await capture(page, "120-nivel-mas-alto");
});
