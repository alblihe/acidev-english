import { expect, test, type Page } from "@playwright/test";

import { findWritingTask, freeWriting, WRITING_TASKS } from "../src/lib/writing/content";
import { correctionInstructions, correctionJsonSchema, parseCorrection } from "../src/lib/writing/correction";
import { countWords, wordsError } from "../src/lib/writing/words";
import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getPracticeDays,
  getRepliesToday,
  getUsageRows,
  grantTestConsent,
  login,
  openaiRequests,
} from "./helpers";

// Writing (D-046).

test.beforeEach(async () => {
  await clearOpenaiRequests();
});
test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}
const editor = (page: Page) => page.getByRole("textbox", { name: "Tu texto, en inglés" });

test("cada tarea cuadra y su ejemplo cumple la longitud que pide", () => {
  expect(new Set(WRITING_TASKS.map(({ slug }) => slug)).size).toBe(WRITING_TASKS.length);
  for (const level of ["inicial", "a1_a2", "b1", "b2"])
    expect(WRITING_TASKS.filter((task) => task.level === level).length).toBeGreaterThanOrEqual(2);
  for (const { slug, model, words } of WRITING_TASKS) {
    expect(slug).toMatch(/^writing-/);
    expect(countWords(model), slug).toBeGreaterThanOrEqual(words[0]);
    expect(countWords(model), slug).toBeLessThanOrEqual(words[1]);
  }
  expect(countWords("  I'm  10 - years old… ¡ok! ")).toBe(5);
  expect(wordsError([10, 30], 4)).toContain("al menos 5");
  expect(wordsError([10, 30], 46)).toContain("45");
  expect(wordsError([10, 30], 45)).toBeNull();
});

test("una mejora solo vale si cita el texto del alumno", () => {
  const task = findWritingTask("writing-my-monster")!;
  const item = (original: string, better = "x") => ({ original, better, why: "y" });
  const data = {
    worry: false,
    good: ["Bien", "Muy bien «Two eyes».", "Muy bien «big and green»."],
    covered: [true, true, false],
    improvements: [item("not there"), item("it’s  big", "It is big"), item("green", "green"), item("eyes"), item("big")],
    rewrite: "It is big and green. It has got two eyes.",
    note: "",
  };
  const { improvements } = parseCorrection(data, task, "It's big and green. Two eyes.");
  // Un elogio no puede citar algo que después se corrige.
  expect(parseCorrection({ ...data, good: ["Bien «It's big».", "Bien «two eyes»!"] }, task, "It's big. Two eyes.").good).toEqual(["Bien «two eyes»!"]);
  // Si cuenta algo que preocupa, no se corrige nada y siempre hay respuesta.
  expect(parseCorrection({ ...data, worry: true }, task, "It's big")).toMatchObject({ good: [], improvements: [], rewrite: "", note: expect.stringContaining("112") });
  expect(improvements.map(({ original }) => original)).toEqual(["it’s  big", "eyes"]);
  expect(() => parseCorrection({ ...data, covered: [true] }, task, "x")).toThrow();
});

// Para dictar: el navegador simula el micrófono.
test.use({
  launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
  permissions: ["microphone"],
});

test("un texto libre no tiene puntos, y lo dictado no se corrige por la ortografía", () => {
  const free = freeWriting("b2");
  expect(JSON.stringify(correctionJsonSchema(free))).not.toContain("covered");
  const data = { worry: false, good: [], improvements: [], rewrite: "Hi", note: "" };
  expect(parseCorrection(data, free, "Hi").covered).toEqual([]);
  expect(correctionInstructions(free, null, false)).not.toContain("It must include");
  expect(correctionInstructions(free, null, false)).not.toContain("dictated");
  expect(correctionInstructions(WRITING_TASKS[0], null, true)).toContain("dictated");
});

test("un texto libre, hablando y escribiendo", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/writing");
  await page.getByRole("link", { name: /Texto libre/ }).click();
  await page.getByLabel("¿De qué va? (opcional)").fill("My holidays");
  await editor(page).fill("Last summer we went to a small village by train.");
  await page.getByRole("button", { name: "Hablar" }).click();
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "Terminar" }).click();
  await expect(editor(page)).toHaveValue("Last summer we went to a small village by train. I like trains");
  await expect(page.getByText("Lee lo que ha entendido la app")).toBeVisible();
  await editor(page).press("End");
  await editor(page).pressSequentially(" because they are quiet and fast.");
  await page.getByText("Ideas para empezar").click();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `99-libre-${width}`);
  }
  await page.getByRole("button", { name: "Pedir a Lemon que lo corrija" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "My holidays" })).toBeVisible();
  await expect(page.getByText("Lo que pedía la tarea")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Un ejemplo resuelto" })).toHaveCount(0);
  const sent = (await openaiRequests()).at(-1)!;
  expect(sent.body.input[0].content).toContain("Topic chosen by the learner: My holidays");
  expect(sent.body.instructions).toContain("dictated");
  await page.getByRole("link", { name: "Mejorar mi texto" }).click();
  await expect(page.getByLabel("¿De qué va? (opcional)")).toHaveValue("My holidays");
  await expect(editor(page)).toHaveValue(/I like trains because/);
});

test("un adulto escribe, Lemon corrige, mejora el texto y lo borra", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  const task = findWritingTask("writing-invitation")!;
  const text = "Hello Tom, are you free on Saturday?\n\nWe are going to play football in the park at five. Can you bring water?";
  await login(page, adult.username, adult.password);
  await page.getByRole("link", { name: /Writing.*Escribe y mejora/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Writing" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Tareas" }).getByRole("listitem")).toHaveCount(WRITING_TASKS.length + 1);
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `90-writing-${width}`);
  }
  await page.getByRole("link", { name: new RegExp(task.title) }).click();
  await expect(page.getByText("Tu tutor podrá leer los textos que corrija Lemon")).toBeVisible();
  // El ejemplo no está en la página antes de terminar.
  expect(await page.content()).not.toContain("near the lake");

  const send = page.getByRole("button", { name: "Pedir a Lemon que lo corrija" });
  await editor(page).fill("Too short");
  await expect(page.getByText("2 palabras")).toBeVisible();
  await send.click();
  await expect(page.getByText("hacen falta al menos 15 palabras")).toBeVisible();
  await expect(editor(page)).toBeFocused();

  // Si falla, el texto no se pierde. Con formato no válido se paga, pero no gasta respuesta.
  for (const [word, message] of [
    ["averia", "Lemon no ha podido corregir el texto."],
    ["negativa", "Lemon no puede corregir este texto."],
    ["formato", "Lemon no ha podido corregirlo bien."],
  ]) {
    await editor(page).fill(`${text} ${word}`);
    await send.click();
    await expect(page.getByText(message)).toBeVisible();
    await expect(editor(page)).toHaveValue(`${text} ${word}`);
  }
  expect(await getRepliesToday(adult.id)).toBe(0);
  expect(await getUsageRows(adult.id)).toHaveLength(1);
  await page.getByText("Expresiones útiles", { exact: true }).click();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `91-tarea-${width}`);
  }

  await clearOpenaiRequests();
  await editor(page).fill(text);
  await send.click();
  await expect(page).toHaveURL(/\/writing\/texto\//);
  await expect(page.getByText("Regla de prueba.")).toBeVisible();
  await expect(page.getByText("Esto no debe verse.")).toHaveCount(0);
  await expect(page.getByText("Falta o no se entiende")).toHaveCount(1);
  await expect(page.getByText("Corrected: Hello Tom")).toBeVisible();
  await expect(page.getByText("near the lake")).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `92-corregido-${width}`);
  }
  // Lo que se envía: el texto y la tarea, nunca el nombre de usuario.
  const [request] = await openaiRequests();
  expect(request.body.input[0].content).toContain(text);
  expect(request.body.store).toBe(false);
  expect(request.body.instructions).toContain(task.prompt);
  expect(JSON.stringify(request.body)).not.toContain(adult.username);
  expect(await getRepliesToday(adult.id)).toBe(1);
  expect((await getPracticeDays(adult.id))[0]).toMatchObject({ writing_texts: 1, points: 20 });

  // Mejorarlo parte del mismo texto. La segunda vez del día no suma.
  await page.getByRole("link", { name: "Mejorar mi texto" }).click();
  await expect(editor(page)).toHaveValue(text);
  await editor(page).fill(`${text} It will be fun!`);
  await send.click();
  await expect(page.getByText("It will be fun!").first()).toBeVisible();
  expect((await getPracticeDays(adult.id))[0]).toMatchObject({ writing_texts: 1, points: 20 });

  await page.getByRole("button", { name: "Borrar este texto" }).click();
  await page.getByRole("button", { name: "Sí, borrar" }).click();
  await expect(page.getByText("Texto borrado.")).toBeVisible();
  const texts = page.getByRole("region", { name: "Tus textos" });
  await expect(texts.getByRole("listitem")).toHaveCount(1);
  await expect(page.getByRole("link", { name: new RegExp(`${task.title}.*Hecha`) })).toBeVisible();

  const url = await texts.getByRole("link").getAttribute("href");

  // Si cuenta algo que preocupa, Lemon no corrige.
  await page.goto(`/writing/${task.slug}`);
  await editor(page).fill("Yesterday I was at school and some boys hit me again. I am scared and I do not want to go tomorrow.");
  await send.click();
  await expect(page.getByText("persona adulta de confianza")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Para mejorar" }).filter({ visible: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Mejorar mi texto" }).filter({ visible: true })).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalScroll(page);
  await capture(page, "95-preocupa-320");

  // Otra persona no puede abrirlo.
  await page.context().clearCookies();
  const other = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, other.username, other.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto(url!);
  await expect(page.getByText("Corrected: Hello Tom")).toHaveCount(0);
});

test("un niño sin el permiso nuevo escribe sin enviar nada; con él, Lemon corrige y el tutor lo lee", async ({ page }) => {
  const admin = await createTestAdmin();
  const kid = await createTestStudent({ mustChangePassword: false, ageBand: "6_9", guardianId: admin.id, consentVersion: "2026-12-v6" });
  await grantTestConsent(kid.id, admin.id, "ia", "2026-12-v6");
  const text = "Monster is green. It has got two eyes. It likes fish.";
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/writing/writing-my-monster");
  await expect(page.getByText("tiene que dar el permiso 3 con el texto nuevo")).toBeVisible();
  // Sin el permiso 4 no hay micrófono.
  await expect(page.getByRole("button", { name: "Hablar" })).toHaveCount(0);
  await editor(page).fill(text);
  let sent = "";
  page.on("request", (request) => (sent += request.postData() ?? ""));
  await page.getByRole("button", { name: "He terminado" }).click();
  await expect(page.getByRole("heading", { name: "¡Tarea hecha! Compara tu texto" })).toBeFocused();
  await expect(page.getByText("My monster is big and green.")).toBeVisible();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `93-sin-lemon-${width}`);
  }
  expect(sent).not.toContain("Monster is green");
  expect(await openaiRequests()).toHaveLength(0);
  expect((await getPracticeDays(kid.id))[0]).toMatchObject({ writing_texts: 1, points: 20 });

  // El tutor ve qué falta y lo da con el texto nuevo.
  const tutor = await page.context().browser()!.newPage();
  await login(tutor, admin.username, admin.password);
  await expect(tutor.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await tutor.goto(`/admin/cuentas/${kid.id}`);
  await expect(tutor.getByText("Lemon no puede corregir sus textos de Writing")).toBeVisible();
  const panel = tutor.getByRole("region", { name: "Permisos del tutor" });
  await panel.getByRole("button", { name: "Dar permisos que faltan" }).click();
  await expect(panel.getByText("También los textos que el alumno escriba en Writing").first()).toBeVisible();
  await panel.getByLabel("3. Respuestas con inteligencia artificial", { exact: true }).check();
  await panel.getByLabel("Declaro que soy madre, padre o tutor legal de este alumno.").check();
  await panel.getByRole("button", { name: "Guardar permisos" }).click();
  await expect(tutor.getByText("Permisos guardados.")).toBeVisible();

  await page.reload();
  await editor(page).fill(`${text} It lives in Calle Mayor.`);
  await page.getByRole("button", { name: "Pedir a Lemon que lo corrija" }).click();
  await expect(page.getByText("Mejor quita la dirección.")).toBeVisible();
  expect((await openaiRequests())[0].body.instructions).toContain("6 to 9 years old");

  await tutor.getByRole("link", { name: "Ver textos" }).click();
  await tutor.getByText(/My Monster.*palabras/).click();
  await expect(tutor.getByText("Regla de prueba.")).toBeVisible();
  for (const width of [320, 1280]) {
    await tutor.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(tutor);
    await capture(tutor, `94-tutor-${width}`);
  }
  // Un texto que preocupa: el niño lo sabe y el tutor ve el aviso hasta que lo marca.
  const worrying = "Yesterday a big boy hit me in the park. I am scared now.";
  for (const step of ["borrar", "leer"]) {
    await page.goto("/writing/writing-my-monster");
    await editor(page).fill(worrying);
    await page.getByRole("button", { name: "Pedir a Lemon que lo corrija" }).click();
    await expect(page.getByText("116 111")).toBeVisible();
    await page.setViewportSize({ width: 320, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, "96-ayuda-320");
    await tutor.goto("/");
    const alert = tutor.getByRole("link", { name: `Leer los textos de ${kid.username}` }).filter({ visible: true });
    await expect(alert).toBeVisible();
    if (step === "borrar") {
      await page.getByRole("button", { name: "Borrar este texto" }).click();
      await page.getByRole("button", { name: "Sí, borrar" }).click();
      await expect(page.getByText("Texto borrado.")).toBeVisible();
      await tutor.reload();
      await expect(tutor.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
      await expect(alert).toHaveCount(0);
      continue;
    }
    await tutor.goto("/admin");
    await expect(alert).toBeVisible();
    await expectNoHorizontalScroll(tutor);
    await capture(tutor, "97-aviso-panel");
    await alert.click();
    await expect(tutor.getByText(worrying)).toBeVisible();
    await capture(tutor, "98-aviso-texto");
    await tutor.getByRole("button", { name: "Ya lo he leído: quitar el aviso" }).click();
    await expect(tutor.getByRole("button", { name: "Ya lo he leído: quitar el aviso" })).toHaveCount(0);
    await tutor.goto("/admin");
    await expect(tutor.getByRole("heading", { name: "Panel de administración" })).toBeVisible();
    await expect(alert).toHaveCount(0);
  }
  await tutor.close();
});
