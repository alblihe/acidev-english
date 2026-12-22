import { expect, test } from "@playwright/test";

import {
  appAlert,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  login,
} from "./helpers";

test.afterAll(async () => {
  await deleteTestAccounts();
});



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

  await page.getByRole("link", { name: "Ajustes" }).click();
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
  // De partida, el azul marino del prototipo.
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("radio", { name: "Oscuro" })).toBeChecked();

  await page.getByRole("radio", { name: "Claro" }).check();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("radio", { name: "Claro" })).toBeChecked();

  await page.getByRole("radio", { name: "Sistema" }).check();
  await page.reload();
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
  await expect(page.getByRole("radio", { name: "Sistema" })).toBeChecked();
});

for (const width of [320, 640]) {
  test(`sin desplazamiento horizontal a ${width} px (zoom alto o móvil)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/acceso");
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: `test-results/capturas/acceso-${width}.png`, fullPage: true });

    const student = await createTestStudent({ mustChangePassword: false });
    await login(page, student.username, student.password);
    await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${student.username}!` })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: `test-results/capturas/inicio-${width}.png`, fullPage: true });

    // Sin barra lateral: la navegación está abajo y la sesión se cierra en Ajustes.
    await page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name: "Ajustes" }).click();
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page.getByText("Has cerrado la sesión.")).toBeVisible();
  });
}

test("capturas de escritorio en tema claro y oscuro", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  for (const scheme of ["light", "dark"] as const) {
    await page.goto("/acceso");
    await page.getByRole("radio", { name: scheme === "light" ? "Claro" : "Oscuro" }).check();
    await page.screenshot({ path: `test-results/capturas/acceso-escritorio-${scheme}.png` });
  }
  const student = await createTestStudent({ mustChangePassword: true });
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
  await page.screenshot({ path: `test-results/capturas/cambiar-escritorio-dark.png` });
});

test("en tableta el menú está escondido, se abre por encima y deja sitio al tema", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await login(page, student.username, student.password);
  const topic = page.getByLabel("Tema o situación");
  const show = page.getByRole("button", { name: "Menú", exact: true });
  const hide = page.getByRole("button", { name: "Esconder el menú" });
  const history = page.getByRole("link", { name: "Historial" });

  for (const width of [721, 766, 820, 1024, 1056, 1057, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect((await topic.boundingBox())!.width, `campo a ${width} px`).toBeGreaterThan(250);
    await expectNoHorizontalScroll(page);
    await expect(history).toHaveCount(width > 1056 ? 1 : 0);
  }

  await page.setViewportSize({ width: 766, height: 678 });
  await page.screenshot({ path: "test-results/capturas/tableta-cerrado.png" });
  const before = await topic.boundingBox();
  await show.click();
  await expect(hide).toBeFocused();
  await expect(page.getByRole("button", { name: "Cerrar menú" })).toHaveAttribute("aria-expanded", "true");
  expect(await topic.boundingBox()).toEqual(before);
  await page.screenshot({ path: "test-results/capturas/tableta-abierto.png" });

  // Se cierra con Escape, tocando fuera, saliendo con el tabulador y al elegir una sección.
  await page.keyboard.press("Escape");
  await expect(history).toHaveCount(0);
  await expect(show).toBeFocused();
  await show.click();
  await page.mouse.click(200, 400);
  await expect(history).toHaveCount(0);
  await show.click();
  await expect(hide).toBeFocused();
  // Volver con el tabulador a «Cerrar menú» no lo cierra; salir más allá, sí.
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Cerrar menú" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(history).toHaveCount(0);
  await show.click();
  await history.click();
  await expect(page).toHaveURL(/\/historial$/);
  await expect(history).toHaveCount(0);

  // En móvil también está el botón (la barra inferior solo lleva atajos).
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(show).toBeVisible();
  await expect(history).toHaveCount(1);

  // En el móvil baja desde la barra de arriba, a todo el ancho, y el botón pasa a «Cerrar menú».
  await page.mouse.wheel(0, 400);
  await show.click();
  const close = page.getByRole("button", { name: "Cerrar menú" });
  await expect(close).toBeFocused();
  await expect(close).toHaveAttribute("aria-expanded", "true");
  const panel = (await page.locator("#menu-lateral").boundingBox())!;
  const bar = (await close.boundingBox())!;
  expect(panel.x).toBe(0);
  expect(panel.width).toBeCloseTo(390, 0);
  expect(panel.y).toBeGreaterThan(bar.y + bar.height);
  await expect(page.locator("#menu-lateral").getByRole("link", { name: "Canciones" })).toBeVisible();
  await page.screenshot({ path: "test-results/capturas/movil-menu-abierto.png" });
  await close.click();
  await expect(show).toBeFocused();
  await expect(show).toHaveAttribute("aria-expanded", "false");
});

test("en escritorio el logo y el botón del menú van en la barra de arriba, y el menú se esconde y se recuerda", async ({
  page,
}) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await page.setViewportSize({ width: 1280, height: 800 });
  await login(page, student.username, student.password);
  const hide = page.getByRole("button", { name: "Esconder el menú" });
  const show = page.getByRole("button", { name: "Mostrar el menú" });
  const sections = page.getByRole("navigation", { name: "Secciones" }).filter({ visible: true });
  const title = page.getByRole("heading", { level: 1, name: /¡Hola/ });
  await expect(title).toBeVisible();
  // Arriba, el logo y a su derecha el botón; el menú empieza debajo de la barra.
  const logo = page.getByRole("link", { name: "Acidev English, ir al inicio" }).filter({ visible: true });
  await expect(logo).toHaveCount(1);
  const logoBox = (await logo.boundingBox())!;
  const hideBox = (await hide.boundingBox())!;
  expect(hideBox.x).toBeGreaterThan(logoBox.x + logoBox.width);
  expect(hideBox.x).toBeLessThan(400);
  expect((await sections.boundingBox())!.y).toBeGreaterThan(logoBox.y + logoBox.height);
  await expect(hide).toHaveAttribute("aria-expanded", "true");
  // Abajo del menú, «Cerrar sesión» y luego quién ha entrado.
  const logout = page.getByRole("button", { name: "Cerrar sesión" });
  const who = page.getByText(student.username, { exact: true }).filter({ visible: true });
  expect((await who.boundingBox())!.y).toBeGreaterThan((await logout.boundingBox())!.y);
  expect((await logout.boundingBox())!.y).toBeGreaterThan((await sections.boundingBox())!.y);
  await expect(page.getByRole("button", { name: "Menú", exact: true })).toHaveCount(0);
  await page.screenshot({ path: "test-results/capturas/menu-escritorio.png" });

  await hide.click();
  await expect(show).toBeFocused();
  await expect(show).toHaveAttribute("aria-expanded", "false");
  await expect(sections).toHaveCount(0);
  await page.reload();
  await expect(show).toBeVisible();
  await expect(sections).toHaveCount(0);
  await expect(title).toBeVisible();
  await page.screenshot({ path: "test-results/capturas/menu-escritorio-oculto.png" });
  await show.click();
  await expect(hide).toBeFocused();
  await page.reload();
  await expect(hide).toBeVisible();
  await expect(sections).toHaveCount(1);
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