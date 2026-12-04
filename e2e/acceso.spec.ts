import { expect, test, type Page } from "@playwright/test";

import { createTestStudent, deleteTestAccounts } from "./helpers";

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function login(page: Page, username: string, password: string) {
  await page.goto("/acceso");
  await page.getByLabel("Usuario").fill(username);
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
}

async function expectNoHorizontalScroll(page: Page) {
  const offenders = await page.evaluate(() => {
    const viewport = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= viewport) return [];
    return [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > viewport + 0.01)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return `${el.tagName.toLowerCase()}.${String(el.className)} (${r.left.toFixed(0)}–${r.right.toFixed(0)})`;
      })
      .slice(0, 10);
  });
  expect(offenders, "elementos que se salen por la derecha").toEqual([]);
}

/** El aviso de la app (Next.js añade su propio role="alert" vacío). */
function appAlert(page: Page) {
  return page.locator(".alert[role=alert]");
}

test("sin sesión, el inicio lleva a la pantalla de acceso", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/acceso$/);
  await expect(page.getByRole("heading", { level: 1, name: "Entra en tu cuenta" })).toBeVisible();
});

test("una contraseña incorrecta muestra un error y conserva el usuario", async ({ page }) => {
  const student = await createTestStudent();
  await login(page, student.username, "NoEsLaBuena123");

  const alert = appAlert(page);
  await expect(alert).toHaveText("El usuario o la contraseña no son correctos.");
  await expect(alert).toBeFocused();
  await expect(page.getByLabel("Usuario")).toHaveValue(student.username);
});

test("una cuenta desactivada no puede entrar", async ({ page }) => {
  const student = await createTestStudent({ active: false });
  await login(page, student.username, student.password);
  await expect(appAlert(page)).toContainText("Esta cuenta está desactivada");
  await expect(page).toHaveURL(/\/acceso$/);
});

test("primer acceso: cambio obligatorio, cierre de sesión y nuevo acceso", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: true });
  const newPassword = "MiClaveNueva2026";

  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
  await expect(page.getByRole("heading", { level: 1, name: "Elige tu contraseña" })).toBeVisible();
  // En el cambio obligatorio no se pide la contraseña actual.
  await expect(page.getByLabel("Contraseña actual")).toHaveCount(0);

  // Mientras no la cambie, el inicio no está disponible.
  await page.goto("/");
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);

  // Errores de validación.
  await page.getByLabel("Nueva contraseña", { exact: true }).fill("corta1");
  await page.getByLabel("Repite la nueva contraseña").fill("otra");
  await page.getByRole("button", { name: "Guardar contraseña" }).click();
  await expect(page.getByText("Tiene que tener al menos 10 caracteres.")).toBeVisible();
  await expect(page.getByText("Las dos contraseñas no coinciden.")).toBeVisible();

  // Mostrar la contraseña.
  const newField = page.getByLabel("Nueva contraseña", { exact: true });
  await newField.fill(newPassword);
  await expect(newField).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Mostrar la contraseña" }).first().click();
  await expect(newField).toHaveAttribute("type", "text");

  await page.getByLabel("Repite la nueva contraseña").fill(newPassword);
  await page.getByRole("button", { name: "Guardar contraseña" }).click();

  await expect(page).toHaveURL(/\/\?aviso=contrasena$/);
  await expect(page.locator(".alert-success")).toHaveText(
    "Contraseña guardada. A partir de ahora entra con la nueva.",
  );
  await expect(
    page.getByRole("heading", { level: 1, name: `¡Hola, ${student.username}!` }),
  ).toBeVisible();

  // Cerrar sesión.
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/acceso\?motivo=salida$/);
  await expect(page.getByText("Has cerrado la sesión.")).toBeVisible();
  await page.goto("/");
  await expect(page).toHaveURL(/\/acceso$/);

  // La contraseña temporal ya no sirve; la nueva sí, y no vuelve a pedir el cambio.
  await login(page, student.username, student.password);
  await expect(appAlert(page)).toHaveText("El usuario o la contraseña no son correctos.");
  await login(page, student.username, newPassword);
  await expect(page).toHaveURL(/\/$/);
});

test("cambio voluntario: pide la contraseña actual", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);

  await page.getByRole("link", { name: "Cambiar mi contraseña" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Cambiar mi contraseña" })).toBeVisible();

  await page.getByLabel("Contraseña actual").fill("NoEsLaActual99");
  await page.getByLabel("Nueva contraseña", { exact: true }).fill("OtraClaveSegura1");
  await page.getByLabel("Repite la nueva contraseña").fill("OtraClaveSegura1");
  await page.getByRole("button", { name: "Guardar contraseña" }).click();
  await expect(page.getByText("La contraseña actual no es correcta.")).toBeVisible();

  await page.getByLabel("Contraseña actual").fill(student.password);
  await page.getByLabel("Nueva contraseña", { exact: true }).fill("OtraClaveSegura1");
  await page.getByLabel("Repite la nueva contraseña").fill("OtraClaveSegura1");
  await page.getByRole("button", { name: "Guardar contraseña" }).click();
  await expect(page).toHaveURL(/\/\?aviso=contrasena$/);
});

test("el tema elegido se guarda al recargar", async ({ page }) => {
  await page.goto("/acceso");
  await page.getByRole("radio", { name: "Oscuro" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Oscuro" })).toBeChecked();

  await page.getByRole("radio", { name: "Sistema" }).check();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
});

for (const width of [320, 640]) {
  test(`sin desplazamiento horizontal a ${width} px (zoom alto o móvil)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/acceso");
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: `test-results/capturas/acceso-${width}.png`, fullPage: true });

    const student = await createTestStudent({ mustChangePassword: false });
    await login(page, student.username, student.password);
    await expect(page).toHaveURL(/\/$/);
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: `test-results/capturas/inicio-${width}.png`, fullPage: true });
  });
}

test("capturas de escritorio en tema claro y oscuro", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/acceso");
    await page.screenshot({ path: `test-results/capturas/acceso-escritorio-${scheme}.png` });
  }
  const student = await createTestStudent({ mustChangePassword: true });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
  await page.screenshot({ path: `test-results/capturas/cambiar-escritorio-dark.png` });
});

test("se puede entrar solo con el teclado", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await page.goto("/acceso");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Usuario")).toBeFocused();
  await page.keyboard.type(student.username);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Contraseña", { exact: true })).toBeFocused();
  await page.keyboard.type(student.password);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Mostrar la contraseña" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Entrar" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/$/);
});