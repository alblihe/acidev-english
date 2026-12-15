import { expect, test } from "@playwright/test";
import fs from "node:fs";

import { AVATARS } from "../src/lib/avatars";
import { createTestAdmin, createTestStudent, deleteTestAccounts, expectNoHorizontalScroll, getProfileByUsername, login } from "./helpers";

// Avatares y favicon (D-039).

test.afterAll(async () => {
  await deleteTestAccounts();
});

test("cada avatar tiene su dibujo y un nombre distinto", () => {
  for (const { id } of AVATARS) expect(fs.existsSync(`public/avatares/${id}.svg`), `dibujo ${id}`).toBe(true);
  expect(new Set(AVATARS.map((avatar) => avatar.name)).size).toBe(AVATARS.length);
});

test("el avatar se elige en Ajustes, se ve en la app y en el panel, y se puede quitar", async ({ page }) => {
  const admin = await createTestAdmin();
  const student = await createTestStudent({ mustChangePassword: false });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  const inMenu = page.locator("#menu-lateral img[src*='/avatares/']");
  await expect(inMenu).toHaveCount(0);

  await page.goto("/ajustes");
  const section = page.getByRole("region", { name: "Tu avatar" });
  await expect(section.getByRole("radio")).toHaveCount(AVATARS.length + 1);
  await expect(section.getByRole("button", { name: "Guardar dibujo" })).toBeDisabled();
  await section.getByText("Lucy", { exact: true }).click();
  await expect(section.getByRole("radio", { name: /^Lucy/ })).toBeChecked();
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/47-avatar.png`, fullPage: true });
  await section.getByRole("button", { name: "Guardar dibujo" }).click();
  await expect(section.getByRole("status")).toHaveText("Guardado.");
  await expect(inMenu).toHaveAttribute("src", /\/avatares\/31\.svg/);
  expect((await getProfileByUsername(student.username))?.avatar).toBe(31);

  await page.setViewportSize({ width: 320, height: 800 });
  await expectNoHorizontalScroll(page);
  if (process.env.CAPTURAS) await section.screenshot({ path: `${process.env.CAPTURAS}/48-avatar-movil.png` });
  await page.goto("/");
  await expect(page.locator("main img[src*='/avatares/31.svg']")).toBeVisible();
  await expectNoHorizontalScroll(page);
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/49-avatar-inicio.png` });
  await page.setViewportSize({ width: 1280, height: 800 });

  // El tutor lo ve en la lista y en la ficha.
  await page.context().clearCookies();
  await login(page, admin.username, admin.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/admin");
  await expect(page.getByRole("row", { name: new RegExp(student.username) }).locator("img[src*='/avatares/31.svg']")).toBeVisible();
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/50-avatar-lista.png` });
  await page.goto(`/admin/cuentas/${student.id}`);
  await expect(page.locator("main img[src*='/avatares/31.svg']")).toBeVisible();
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/51-avatar-ficha.png` });

  await page.context().clearCookies();
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/ajustes");
  await section.getByText("Ninguno", { exact: true }).click();
  await section.getByRole("button", { name: "Guardar dibujo" }).click();
  await expect(section.getByRole("status")).toHaveText("Guardado.");
  await expect(inMenu).toHaveCount(0);
  expect((await getProfileByUsername(student.username))?.avatar).toBeNull();
});

test("el favicon y los iconos del móvil se sirven sin sesión", async ({ request }) => {
  for (const path of ["/favicon.ico", "/apple-icon.png", "/iconos/lemon-192.png", "/iconos/lemon-512.png", "/avatares/1.svg"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
  }
  const manifest = await request.get("/manifest.webmanifest", { maxRedirects: 0 });
  expect((await manifest.json()).icons).toHaveLength(2);
});
