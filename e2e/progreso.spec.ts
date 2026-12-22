import { expect, test, type Page } from "@playwright/test";

import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getPracticeDays,
  login,
  seedWeeklyReport,
  setPracticeDay,
} from "./helpers";

// «Mi progreso» (D-037), contra el OpenAI falso: la opción «right N» es la correcta.

test.beforeEach(async () => {
  await clearOpenaiRequests();
});

test.afterAll(async () => {
  await deleteTestAccounts();
});

const stat = (page: Page, name: string) =>
  page.locator("dl > div").filter({ has: page.locator("dt", { hasText: name }) });

async function practiseTopic(page: Page, topic: string, rights: number) {
  await page.goto("/practicar");
  await page.getByLabel("¿Qué quieres practicar?").fill(topic);
  await page.getByRole("button", { name: "Preparar los retos" }).click();
  await expect(page).toHaveURL(/\/practicar\/.+/);
  for (let i = 1; i <= 4; i += 1) {
    await page.getByRole("radio", { name: i <= rights ? /right/ : /wrong A/ }).check();
    await page.getByRole("button", { name: "Comprobar respuesta" }).click();
    await page.getByRole("button", { name: i === 4 ? "Ver el resultado" : "Siguiente reto" }).click();
  }
  await expect(page.getByRole("heading", { name: "Retos completados" })).toBeVisible();
}

test("el progreso suma mensajes, retos y tiempo, y no baja al borrar la conversación", async ({ page }) => {
  const admin = await createTestAdmin();
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await page.clock.install();
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);

  await page.getByRole("link", { name: "Mi progreso" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Mi progreso" })).toBeVisible();
  await expect(stat(page, "Días practicados")).toContainText("0esta semana");
  await expect(page.getByText("Tu tutor también puede ver tu progreso.")).toBeVisible();

  // Un mensaje y 4 minutos de reloj.
  await page.getByRole("link", { name: "Inicio", exact: true }).click();
  await page.getByLabel("Tema o situación").fill("Dogs");
  await page.getByRole("button", { name: "Empezar" }).click();
  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill("I like dogs");
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(page.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem")).toHaveCount(3);
  await page.clock.runFor(4 * 60_000);
  await page.getByRole("button", { name: "Pausar el reloj" }).click();
  await expect.poll(async () => (await getPracticeDays(student.id))[0]?.seconds).toBeGreaterThanOrEqual(235);

  // Por mucho que corra el reloj del navegador, no suma más que el tiempo real.
  await page.getByRole("button", { name: "Seguir con el reloj" }).click();
  await page.clock.runFor(10 * 60_000);
  await page.getByRole("button", { name: "Pausar el reloj" }).click();
  await page.waitForTimeout(500);
  expect((await getPracticeDays(student.id))[0].seconds).toBeLessThan(400);

  // Borrar la conversación no cambia el progreso.
  await page.getByRole("button", { name: "Borrar esta conversación" }).click();
  await page.getByRole("button", { name: "Sí, borrar" }).click();
  await expect(page.getByText("Conversación borrada.")).toBeVisible();

  // Una ronda floja: 1 de 4.
  await practiseTopic(page, "Past simple", 1);
  const [today] = await getPracticeDays(student.id);
  expect(today).toMatchObject({ messages: 1, topic_answers: 4, topic_correct: 1, rounds: 1, points: 2 + 20 + 5 });

  await page.goto("/progreso");
  await expect(stat(page, "Días practicados")).toContainText("1esta semana");
  await expect(stat(page, "Puntos")).toContainText("27");
  await expect(page.getByText("25 %")).toBeVisible();

  // Desde «Repasar», el tema llega escrito. Al mejorar, deja de salir.
  await page.getByRole("link", { name: "Repasar Past simple" }).click();
  await expect(page.getByLabel("¿Qué quieres practicar?")).toHaveValue("Past simple");
  await practiseTopic(page, "Past simple", 4);
  await practiseTopic(page, "Past simple", 4);
  await page.goto("/progreso");
  await expect(page.getByText("No tienes ninguno pendiente. ¡Buen trabajo!")).toBeVisible();

  // El tutor lo ve en la ficha.
  await page.context().clearCookies();
  await login(page, admin.username, admin.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/admin/cuentas/${student.id}`);
  const panel = page.getByRole("region", { name: "Progreso" });
  await expect(panel).toContainText("1 este mes · 1 en total");
  await expect(panel).toContainText("3 rondas completadas");
  await expect(panel).toContainText("Temas: 75 %");
  await expect(panel).toContainText("1 de 3 días esta semana · 0 semanas cumplidas en total");
  // Borrar la conversación tampoco ha quitado su logro.
  await expect(panel).toContainText("3 de 9: Primera conversación · Primera ronda · Ronda perfecta");
});

test("el objetivo semanal se cambia y las semanas cumplidas y los logros no se pierden", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7;
  const daysAgo = (ago: number) =>
    new Date(Date.parse(`${today}T00:00:00Z`) - ago * 86_400_000).toISOString().slice(0, 10);
  // La semana pasada, 2 días y uno con solo 30 segundos, que no cuenta. Hoy, uno.
  await setPracticeDay(student.id, daysAgo(weekday + 7), { messages: 60 });
  await setPracticeDay(student.id, daysAgo(weekday + 6), { messages: 45 });
  await setPracticeDay(student.id, daysAgo(weekday + 5), { seconds: 30 });
  await setPracticeDay(student.id, today, { topic_answers: 12 });

  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/progreso");
  const goal = page.getByRole("region", { name: "Tu objetivo semanal" });
  const badges = page.getByRole("region", { name: "Tus logros" });
  await expect(goal).toContainText("Esta semana: 1 de 3 días");
  await expect(goal).toContainText("0 semanas cumplidas en total");
  await expect(badges).toContainText("2 de 9 conseguidos");
  await expect(badges.getByRole("listitem").filter({ hasText: "Cien mensajes" })).toContainText("Conseguido el");
  await expect(badges.getByRole("listitem").filter({ hasText: "Cien retos" })).toContainText("Llevas 12 de 100");

  // Al bajarlo a 1, esta semana queda cumplida. La pasada no cambia.
  const change = async (days: string) => {
    await goal.getByText("Cambiar mi objetivo").click();
    await goal.getByRole("radio", { name: days, exact: true }).check();
    await goal.getByRole("button", { name: "Guardar objetivo" }).click();
  };
  await change("1");
  await expect(goal).toContainText("Esta semana: 1 de 1 día");
  await expect(goal).toContainText("¡Semana cumplida!");
  await expect(goal).toContainText("1 semana cumplida en total");
  await expect(badges.getByRole("listitem").filter({ hasText: "Primera semana" })).toContainText("Conseguido el");
  await expect(goal.getByRole("button", { name: "Guardar objetivo" })).toBeHidden();

  // Subirlo después no quita nada.
  await change("5");
  await expect(goal).toContainText("Esta semana: 1 de 5 días");
  await expect(goal).toContainText("1 semana cumplida en total");
  await expect(badges).toContainText("3 de 9 conseguidos");
  if (process.env.CAPTURAS) {
    await goal.getByText("Cambiar mi objetivo").click();
    await page.screenshot({ path: `${process.env.CAPTURAS}/43-objetivo-logros.png`, fullPage: true });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.screenshot({ path: `${process.env.CAPTURAS}/44-objetivo-movil.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await expectNoHorizontalScroll(page);
});

test("la meta diaria se cambia y el plan marca el día de hoy (D-070)", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const weekday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
  const names = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  // 7 minutos de reloj hoy.
  await setPracticeDay(student.id, today, { seconds: 7 * 60 + 20 });

  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  const home = page.getByRole("region", { name: /parada/ });
  await expect(home).toContainText("7 de 10 min");
  await expect(home).toContainText("Te faltan 3 minutos para tu meta");
  await expect(home).toContainText("Hoy toca:");

  await page.goto("/progreso");
  const daily = page.getByRole("region", { name: "Tu meta diaria" });
  await expect(daily).toContainText("Hoy: 7 de 10 minutos");
  const plan = page.getByRole("region", { name: "Plan de la semana" });
  await expect(plan.getByRole("listitem")).toHaveCount(7);
  await expect(plan.locator('li[aria-current="date"]')).toContainText(names[weekday]);

  // Con 5 minutos, la de hoy queda cumplida.
  await daily.getByText("Cambiar mi meta diaria").click();
  await daily.getByRole("radio", { name: "5 min" }).check();
  await daily.getByRole("button", { name: "Guardar meta" }).click();
  await expect(daily).toContainText("Hoy: 5 de 5 minutos");
  await expect(daily).toContainText("¡Meta de hoy cumplida!");
  await expect(daily.getByRole("button", { name: "Guardar meta" })).toBeHidden();

  await page.goto("/");
  await expect(home).toContainText("¡Meta de hoy cumplida!");
  await page.setViewportSize({ width: 360, height: 800 });
  await expectNoHorizontalScroll(page);
});

test("el tutor ve el informe de la semana: minutos, temas, errores y palabras (D-070)", async ({ page }) => {
  const admin = await createTestAdmin();
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const weekday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
  const daysAgo = (ago: number) =>
    new Date(Date.parse(`${today}T00:00:00Z`) - ago * 86_400_000).toISOString().slice(0, 10);
  // Esta semana, 12 minutos hoy. La pasada, 5 minutos el lunes.
  await setPracticeDay(student.id, today, { seconds: 12 * 60 });
  await setPracticeDay(student.id, daysAgo(weekday + 7), { seconds: 5 * 60 });
  await seedWeeklyReport(student.id);

  await login(page, admin.username, admin.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/admin/cuentas/${student.id}`);
  const report = page.getByRole("region", { name: "Informe de la semana" });
  await expect(report).toContainText("12 min · 7 min más que la semana anterior");
  await expect(report).toContainText("1 día · 1 día con su meta de 10 minutos");
  await expect(report).toContainText("Past simple: 1 ronda, 5 de 8 aciertos");
  await expect(report).toContainText("Yesterday I ___ to the cinema. · lo correcto es «went» · fallado 3 veces");
  await expect(report).toContainText("1 palabra o expresión: thrilled");

  await report.getByRole("link", { name: "La semana pasada" }).click();
  await expect(report.getByRole("link", { name: "La semana pasada" })).toHaveAttribute("aria-current", "page");
  await expect(report).toContainText("5 min · 5 min más que la semana anterior");
  await expect(report).toContainText("Ninguna ronda terminada");
  await expect(report).toContainText("Ninguna nueva");
  await page.setViewportSize({ width: 360, height: 800 });
  await expectNoHorizontalScroll(page);
});

test("la semana y el mes muestran los minutos de cada día, también en el móvil", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
  const minutes = [12, 0, 25, 18, 0, 0, 31, 9, 15, 0, 22, 14, 0, 20];
  for (const [ago, value] of minutes.entries()) {
    const day = new Date(Date.parse(`${today}T00:00:00Z`) - ago * 86_400_000).toISOString().slice(0, 10);
    if (value) await setPracticeDay(student.id, day, { seconds: value * 60, messages: 5 });
  }
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/progreso");
  await expect(stat(page, "Días practicados")).toContainText("9 en total");
  await expect(stat(page, "Tiempo de práctica")).toContainText("2 h 46 min en total");
  await page.getByText("Ver en una tabla").click();
  await expect(page.getByRole("row", { name: /\(hoy\) 12/ })).toBeVisible();
  await page.getByText("Ver en una tabla").click();
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/40-progreso.png`, fullPage: true });

  await page.getByRole("link", { name: "Mes", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Tus minutos de este mes" })).toBeVisible();
  if (process.env.CAPTURAS) {
    await page.locator("[data-monthly] [data-today]").first().hover();
    await page.screenshot({ path: `${process.env.CAPTURAS}/41-progreso-mes.png`, fullPage: true });
  }

  await page.setViewportSize({ width: 360, height: 800 });
  await expectNoHorizontalScroll(page);
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/42-progreso-movil.png`, fullPage: true });
});
