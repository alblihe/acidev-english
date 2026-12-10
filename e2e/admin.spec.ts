import { expect, test, type Page } from "@playwright/test";

import {
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  getProfileByUsername,
  login,
  testUsername,
  type TestAccount,
} from "./helpers";

let adminAccount: TestAccount;

test.beforeAll(async () => {
  adminAccount = await createTestAdmin();
});

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function loginAsAdmin(page: Page) {
  await login(page, adminAccount.username, adminAccount.password);
  await expect(page).toHaveURL(/\/$/);
}

async function openStudent(page: Page, username: string) {
  await page.goto("/admin");
  await page.getByRole("link", { name: username, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: username })).toBeVisible();
}

function formAlert(page: Page) {
  return page.locator(".alert[role=alert]");
}

test("un alumno no puede abrir el panel de administración", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("link", { name: "Administración" })).toHaveCount(0);

  await page.goto("/admin");
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/admin/cuentas/nueva");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("Crear cuenta de alumno")).toHaveCount(0);
});

test("crear un menor de 14: exige consentimiento y el alumno entra con la temporal", async ({ page }) => {
  const username = testUsername();
  const temporary = "Temporal2026x";

  await loginAsAdmin(page);
  await page.getByRole("link", { name: "Administración" }).click();
  await page.getByRole("link", { name: "Crear cuenta" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Crear cuenta de alumno" })).toBeVisible();

  // Enviar vacío: errores en cada campo.
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(formAlert(page)).toHaveText("Revisa los campos marcados.");
  await expect(page.getByText("Elige un tramo de edad.")).toBeVisible();

  // Menor sin consentimiento.
  await page.getByLabel("Nombre de usuario").fill(username);
  await page.getByLabel("10 a 13 años").check();
  await expect(page.getByRole("group", { name: "Consentimiento del tutor" })).toBeVisible();
  await page.getByLabel("Contraseña temporal").fill(temporary);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("Para un menor de 14 años hace falta tu consentimiento como tutor.")).toBeVisible();
  // Los datos no se pierden tras el error (salvo la contraseña).
  await expect(page.getByLabel("Nombre de usuario")).toHaveValue(username);
  await expect(page.getByLabel("10 a 13 años")).toBeChecked();

  await page.getByLabel("Doy mi consentimiento como madre, padre o tutor legal.").check();
  await page.getByLabel("Contraseña temporal").fill(temporary);
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page.getByRole("status")).toContainText("Cuenta creada.");
  await expect(page.getByRole("heading", { level: 1, name: username })).toBeVisible();
  await expect(page.getByText(/Dado el .* \(texto 2026-12-v1\)/)).toBeVisible();
  await expect(page.getByText("Temporal, pendiente de cambiar")).toBeVisible();

  // La contraseña no se guarda en la base de datos de la app.
  const profile = await getProfileByUsername(username);
  expect(JSON.stringify(profile)).not.toContain(temporary);

  // Aparece en la lista.
  await page.getByRole("link", { name: "← Panel de administración" }).click();
  await expect(page.getByRole("link", { name: username, exact: true })).toBeVisible();

  // El alumno entra con la temporal y tiene que cambiarla.
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, username, temporary);
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
});

test("no deja repetir un nombre de usuario", async ({ page }) => {
  const existing = await createTestStudent();
  await loginAsAdmin(page);
  await page.goto("/admin/cuentas/nueva");
  await page.getByLabel("Nombre de usuario").fill(existing.username);
  await page.getByLabel("18 años o más").check();
  await page.getByLabel("Contraseña temporal").fill("Temporal2026x");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("Ese nombre de usuario ya existe. Elige otro.")).toBeVisible();
});

test("editar el nombre de usuario: el alumno entra con el nuevo", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  const renamed = testUsername();

  await loginAsAdmin(page);
  await openStudent(page, student.username);
  await page.getByLabel("Nombre de usuario").fill(renamed);
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByRole("status")).toHaveText("Cambios guardados.");
  await expect(page.getByRole("heading", { level: 1, name: renamed })).toBeVisible();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, student.username, student.password);
  await expect(formAlert(page)).toHaveText("El usuario o la contraseña no son correctos.");
  await login(page, renamed, student.password);
  await expect(page).toHaveURL(/\/$/);
});

test("pasar a un tramo de menor de 14 pide consentimiento", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await loginAsAdmin(page);
  await openStudent(page, student.username);

  await page.getByLabel("6 a 9 años").check();
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Para un menor de 14 años hace falta tu consentimiento como tutor.")).toBeVisible();

  await page.getByLabel("Doy mi consentimiento como madre, padre o tutor legal.").check();
  await page.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByRole("status")).toHaveText("Cambios guardados.");
  await expect(page.getByText("6 a 9 años", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Ya consta tu consentimiento como tutor para esta cuenta.")).toBeVisible();
});

test("restablecer la contraseña: la anterior deja de valer y pide cambiarla", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  const temporary = "Restablecida99";

  await loginAsAdmin(page);
  await openStudent(page, student.username);
  await page.getByLabel("Nueva contraseña temporal").fill("corta");
  await page.getByRole("button", { name: "Restablecer contraseña" }).click();
  await expect(page.getByText("Tiene que tener al menos 10 caracteres.")).toBeVisible();

  await page.getByLabel("Nueva contraseña temporal").fill(temporary);
  await page.getByRole("button", { name: "Restablecer contraseña" }).click();
  await expect(page.getByRole("status")).toContainText("Contraseña restablecida.");

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, student.username, student.password);
  await expect(formAlert(page)).toHaveText("El usuario o la contraseña no son correctos.");
  await login(page, student.username, temporary);
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
});

test("desactivar con confirmación y reactivar", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });

  await loginAsAdmin(page);
  await openStudent(page, student.username);

  // Cancelar no cambia nada.
  await page.getByRole("button", { name: "Desactivar cuenta" }).click();
  await expect(page.getByRole("button", { name: "Sí, desactivar" })).toBeFocused();
  await page.getByRole("button", { name: "No, cancelar" }).click();
  await expect(page.getByRole("button", { name: "Desactivar cuenta" })).toBeVisible();

  await page.getByRole("button", { name: "Desactivar cuenta" }).click();
  await page.getByRole("button", { name: "Sí, desactivar" }).click();
  await expect(page.getByRole("status")).toHaveText("Cuenta desactivada. Ya no puede entrar.");
  await expect(page.getByRole("button", { name: "Reactivar cuenta" })).toBeVisible();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, student.username, student.password);
  await expect(formAlert(page)).toContainText("Esta cuenta está desactivada");

  await loginAsAdmin(page);
  await openStudent(page, student.username);
  await page.getByRole("button", { name: "Reactivar cuenta" }).click();
  await expect(page.getByRole("status")).toHaveText("Cuenta reactivada. Ya puede volver a entrar.");

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
});

test("una cuenta que no existe muestra «no encontrada»", async ({ page }) => {
  await loginAsAdmin(page);
  // notFound() se lanza dentro de <Suspense>: la respuesta ya ha empezado con
  // 200, así que se comprueba la página que se muestra.
  await page.goto("/admin/cuentas/00000000-0000-0000-0000-000000000000");
  await expect(page.getByRole("heading", { level: 1, name: "No encontramos esta página" })).toBeVisible();
  await page.goto("/admin/cuentas/esto-no-es-un-id");
  await expect(page.getByRole("heading", { level: 1, name: "No encontramos esta página" })).toBeVisible();
});

for (const width of [320, 640]) {
  test(`panel sin desplazamiento horizontal a ${width} px`, async ({ page }) => {
    const student = await createTestStudent();
    await page.setViewportSize({ width, height: 900 });
    await loginAsAdmin(page);

    for (const path of ["/admin", "/admin/cuentas/nueva", `/admin/cuentas/${student.id}`]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `desbordamiento en ${path}`).toBeLessThanOrEqual(0);
      const name = path.split("/").filter(Boolean).map((part) => (part.length > 20 ? "ficha" : part)).join("-");
      await page.screenshot({ path: `test-results/capturas/${name}-${width}.png`, fullPage: true });
    }
  });
}

test("capturas del panel en escritorio", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: true });
  await page.setViewportSize({ width: 1280, height: 900 });
  await loginAsAdmin(page);
  await page.goto("/admin");
  await page.screenshot({ path: "test-results/capturas/admin-escritorio-dark.png", fullPage: true });
  await page.evaluate(() => localStorage.setItem("acidev-english-tema", "light"));
  await page.goto("/admin/cuentas/nueva");
  await page.getByLabel("6 a 9 años").check();
  await page.screenshot({ path: "test-results/capturas/admin-nueva-escritorio-light.png", fullPage: true });
  await page.goto(`/admin/cuentas/${student.id}`);
  await expect(page.getByRole("heading", { level: 1, name: student.username })).toBeVisible();
  await page.screenshot({ path: "test-results/capturas/admin-cuenta-escritorio-light.png", fullPage: true });
});
