import { expect, test, type Page } from "@playwright/test";

import { createTestAdmin, createTestStudent, deleteTestAccounts, login } from "./helpers";

// Reloj de práctica (D-036). El tiempo se adelanta con page.clock.

test.afterAll(async () => {
  await deleteTestAccounts();
});

const clockOf = (page: Page) => page.getByRole("region", { name: "Reloj de práctica" });
const timeOf = (page: Page) => clockOf(page).getByRole("timer");

async function startTopic(page: Page, topic: string) {
  await page.getByLabel("Tema o situación").fill(topic);
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: topic })).toBeVisible();
}

async function write(page: Page, text: string, expectedMessages: number) {
  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill(text);
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(
    page.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem"),
  ).toHaveCount(expectedMessages);
}

/** Los menores de 14 necesitan un tutor que dé el permiso de la cuenta. */
async function createStudent(ageBand: "6_9" | "10_13" | "18_mas") {
  const guardianId = ageBand === "18_mas" ? undefined : (await createTestAdmin()).id;
  return createTestStudent({ mustChangePassword: false, ageBand, guardianId });
}

async function openConversation(page: Page, ageBand: "6_9" | "10_13" | "18_mas") {
  const student = await createStudent(ageBand);
  await page.clock.install();
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Animals");
  return student;
}

test("empieza con el primer mensaje, se pausa, sigue en los retos y se puede alargar", async ({ page }) => {
  await openConversation(page, "18_mas");
  const clock = clockOf(page);

  // Parado hasta practicar.
  await page.clock.runFor(30_000);
  await expect(timeOf(page)).toHaveText("20:00");
  await expect(clock).toContainText("Empieza al practicar");

  await write(page, "I like dogs", 3);
  await page.clock.runFor(6 * 60_000);
  await expect(clock).toContainText("Llevas 6 min");
  await expect(timeOf(page)).toHaveText(/^13:\d\d$/);

  // En pausa no avanza, aunque se siga escribiendo.
  await clock.getByRole("button", { name: "Pausar el reloj" }).click();
  const paused = await timeOf(page).textContent();
  await write(page, "I like cats", 5);
  await page.clock.runFor(60_000);
  await expect(timeOf(page)).toHaveText(paused!);
  await expect(clock).toContainText("En pausa");

  // Quitar tiempo no baja de lo practicado.
  await clock.getByRole("button", { name: "Quitar 5 minutos" }).click();
  await clock.getByRole("button", { name: "Quitar 5 minutos" }).click();
  await expect(timeOf(page)).toHaveText(/^3:\d\d$/);
  await expect(clock.getByRole("button", { name: "Quitar 5 minutos" })).toBeDisabled();

  // Se conserva al recargar y al pasar a los retos.
  await page.reload();
  await expect(clock).toContainText("En pausa · Llevas 6 min");
  await clock.getByRole("button", { name: "Seguir con el reloj" }).click();
  await write(page, "I like birds", 7);
  await page.getByRole("button", { name: "Practicar lo de hoy" }).click();
  await expect(page).toHaveURL(/\/practicar\//);
  await expect(timeOf(page)).toHaveText(/^3:\d\d$/);

  // Al llegar a cero felicita y no corta los retos.
  await page.clock.runFor(4 * 60_000);
  await expect(clock.getByRole("status")).toContainText("¡10 minutos practicados!");
  await expect(page.getByRole("button", { name: "Comprobar respuesta" })).toBeVisible();
  await clock.getByRole("button", { name: "5 minutos más" }).click();
  await expect(clock.getByRole("button", { name: "Pausar el reloj" })).toBeFocused();
  await expect(timeOf(page)).toHaveText(/^(5:00|4:\d\d)$/);

  // Terminar vuelve a Inicio y deja el reloj a cero, con el tiempo elegido (10).
  await page.clock.runFor(5 * 60_000 + 1000);
  await expect(clock.getByRole("status")).toContainText("¡15 minutos practicados!");
  await clock.getByRole("link", { name: "Terminar por hoy" }).click();
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Food");
  await expect(timeOf(page)).toHaveText("10:00");
  await expect(clock).toContainText("Empieza al practicar");
});

test("cada persona tiene su reloj en un dispositivo compartido", async ({ page }) => {
  await openConversation(page, "10_13");
  const clock = clockOf(page);
  await expect(timeOf(page)).toHaveText("15:00");
  await clock.getByRole("button", { name: "Añadir 5 minutos" }).click();
  await expect(timeOf(page)).toHaveText("20:00");
  await clock.getByRole("button", { name: "Iniciar el reloj", exact: true }).click();
  await page.clock.runFor(2 * 60_000);
  await expect(clock).toContainText("Llevas 2 min");

  // Fuera de la práctica no cuenta.
  await page.getByRole("link", { name: "Historial" }).first().click();
  await expect(page).toHaveURL(/historial/);
  await page.clock.runFor(5 * 60_000);
  await page.goBack();
  await expect(clock).toContainText("Llevas 2 min");

  // Reiniciar mantiene los minutos elegidos.
  await clock.getByRole("button", { name: "Reiniciar el reloj" }).click();
  await expect(timeOf(page)).toHaveText("20:00");
  await clock.getByRole("button", { name: "Iniciar el reloj", exact: true }).click();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/acceso/);
  const younger = await createStudent("6_9");
  await login(page, younger.username, younger.password);
  await expect(page).toHaveURL(/\/$/);
  await startTopic(page, "Colours");
  await expect(timeOf(page)).toHaveText("10:00");
  await expect(clock).toContainText("Empieza al practicar");
});

test("en un móvil de 360 px cabe en una línea y sigue a la vista al bajar", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openConversation(page, "18_mas");
  await write(page, "I like dogs", 3);
  await write(page, "I like cats", 5);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const box = (await clockOf(page).boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeLessThan(20);
  expect(box.height).toBeLessThan(80);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  if (process.env.CAPTURAS) {
    const dir = process.env.CAPTURAS;
    await page.screenshot({ path: `${dir}/30-reloj-movil.png` });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${dir}/31-reloj.png` });
    await page.clock.runFor(21 * 60_000);
    await page.screenshot({ path: `${dir}/32-reloj-fin.png` });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${dir}/33-reloj-fin-movil.png` });
  }
});
