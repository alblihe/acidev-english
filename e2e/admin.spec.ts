import { expect, test, type Page } from "@playwright/test";

import {
  addVoiceUsage,
  countLinkedRows,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getConsents,
  getProfileByUsername,
  login,
  takeVoiceUsageByVoice,
  testUsername,
  type TestAccount,
} from "./helpers";

const GUARDIAN = "Declaro que soy madre, padre o tutor legal de este alumno.";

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

/** Abre un formulario del menú de acciones de la ficha. */
async function openAction(page: Page, name: string) {
  await page.getByRole("button", { name, exact: true }).click();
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
  await expect(page.getByRole("group", { name: "Consentimiento de madre, padre o tutor legal" })).toBeVisible();
  await page.getByLabel("Contraseña temporal").fill(temporary);
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("Para un menor de 14 años hacen falta el permiso 1 y tu declaración como madre, padre o tutor.")).toBeVisible();
  // Los datos no se pierden tras el error (salvo la contraseña).
  await expect(page.getByLabel("Nombre de usuario")).toHaveValue(username);
  await expect(page.getByLabel("10 a 13 años")).toBeChecked();

  await page.getByLabel("1. Cuenta y conversaciones").check();
  await page.getByLabel(GUARDIAN).check();
  await page.getByLabel("Contraseña temporal").fill(temporary);
  await page.getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page.getByRole("status")).toContainText("Cuenta creada.");
  await expect(page.getByRole("heading", { level: 1, name: username })).toBeVisible();
  // Solo el permiso marcado: el de la voz es opcional y no viene dado.
  await expect(page.getByText(/Dado el .* \(texto 2026-12-v7\)/)).toHaveCount(1);
  await expect(page.getByText("Sin permiso", { exact: true })).toHaveCount(3);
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

test("los nombres que solo cambian en las mayúsculas son cuentas distintas", async ({ page }) => {
  const lower = testUsername();
  const upper = `${lower.slice(0, -6)}Ab${lower.slice(-4)}Z`;
  const twin = upper.toLowerCase();
  const passwords = { [upper]: "Primera2026x", [twin]: "Segunda2026x" };

  await loginAsAdmin(page);
  for (const username of [upper, twin]) {
    await page.goto("/admin/cuentas/nueva");
    await page.getByLabel("Nombre de usuario").fill(username);
    await page.getByLabel("18 años o más").check();
    await page.getByLabel("Contraseña temporal").fill(passwords[username]);
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page.getByRole("heading", { level: 1, name: username, exact: true })).toBeVisible();
  }
  expect((await getProfileByUsername(upper))!.id).not.toBe((await getProfileByUsername(twin))!.id);

  // El mismo nombre exacto sigue sin poder repetirse.
  await page.goto("/admin/cuentas/nueva");
  await page.getByLabel("Nombre de usuario").fill(upper);
  await page.getByLabel("18 años o más").check();
  await page.getByLabel("Contraseña temporal").fill("Temporal2026x");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("Ese nombre de usuario ya existe. Elige otro.")).toBeVisible();

  // La contraseña no puede contener el nombre, aunque cambien las mayúsculas.
  await page.getByLabel("Nombre de usuario").fill("Lemon7");
  await page.getByLabel("Contraseña temporal").fill("xxlEMON7xxxx");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByText("No puede contener el nombre de usuario.")).toBeVisible();

  // Cada contraseña abre solo su cuenta.
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, twin, passwords[upper]);
  await expect(formAlert(page)).toHaveText("El usuario o la contraseña no son correctos.");
  await login(page, upper.toUpperCase(), passwords[upper]);
  await expect(formAlert(page)).toHaveText("El usuario o la contraseña no son correctos.");
  await login(page, upper, passwords[upper]);
  await expect(page).toHaveURL(/\/cambiar-contrasena$/);
});

test("cambiar solo una mayúscula del nombre cambia con cuál se entra", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  const renamed = `${student.username.slice(0, -6)}Ab${student.username.slice(-4)}`;
  await loginAsAdmin(page);
  await openStudent(page, student.username);
  for (const name of [renamed, renamed.toLowerCase(), renamed]) {
    await openAction(page, "Editar datos");
    await page.getByLabel("Nombre de usuario").fill(name);
    await page.getByRole("button", { name: "Guardar cambios" }).click();
    await expect(page.getByRole("heading", { level: 1, name, exact: true })).toBeVisible();
  }
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, renamed.toLowerCase(), student.password);
  await expect(formAlert(page)).toHaveText("El usuario o la contraseña no son correctos.");
  await login(page, renamed, student.password);
  await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${renamed}!`, exact: true })).toBeVisible();
});

test("editar el nombre de usuario: el alumno entra con el nuevo", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  const renamed = testUsername();

  await loginAsAdmin(page);
  await openStudent(page, student.username);
  await openAction(page, "Editar datos");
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

  // De 14 a 17 solo existe el permiso de la IA, en su propio apartado.
  await openAction(page, "Editar datos");
  const edit = page.getByRole("region", { name: "Editar datos" });
  await expect(edit.getByText("Sus permisos se cambian en «Permisos del tutor».")).toBeVisible();
  await edit.getByLabel("6 a 9 años").check();
  await edit.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByText("Para un menor de 14 años hacen falta el permiso 1 y tu declaración como madre, padre o tutor.")).toBeVisible();

  await edit.getByLabel("1. Cuenta y conversaciones").check();
  await edit.getByLabel(GUARDIAN).check();
  await edit.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(page.getByRole("status")).toHaveText("Cambios guardados.");
  await expect(page.getByText("6 a 9 años", { exact: true }).first()).toBeVisible();
  await openAction(page, "Editar datos");
  await expect(page.getByText("Sus permisos se cambian en «Permisos del tutor».")).toBeVisible();
});

test("restablecer la contraseña: la anterior deja de valer y pide cambiarla", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  const temporary = "Restablecida99";

  await loginAsAdmin(page);
  await openStudent(page, student.username);
  await openAction(page, "Contraseña");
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
  await openAction(page, "Desactivar");
  await expect(page.getByRole("button", { name: "Sí, desactivar" })).toBeFocused();
  await page.getByRole("region", { name: "Desactivar" }).getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("button", { name: "Sí, desactivar" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Desactivar", exact: true })).toHaveAttribute("aria-expanded", "false");

  await openAction(page, "Desactivar");
  await page.getByRole("button", { name: "Sí, desactivar" }).click();
  await expect(page.getByRole("status")).toHaveText("Cuenta desactivada. Ya no puede entrar.");
  await expect(page.getByRole("button", { name: "Reactivar", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, student.username, student.password);
  await expect(formAlert(page)).toContainText("Esta cuenta está desactivada");

  await loginAsAdmin(page);
  await openStudent(page, student.username);
  await openAction(page, "Reactivar");
  await page.getByRole("button", { name: "Sí, reactivar" }).click();
  await expect(page.getByRole("status")).toHaveText("Cuenta reactivada. Ya puede volver a entrar.");

  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/$/);
});

test("permisos: texto nuevo, voz natural, retirada y reactivación", async ({ page, browser }) => {
  const student = await createTestStudent({ mustChangePassword: false, guardianId: adminAccount.id });
  const context = await browser.newContext();
  const studentPage = await context.newPage();
  await login(studentPage, student.username, student.password);
  await expect(studentPage).toHaveURL(/\/$/);
  const sample = async () => (await studentPage.request.get("/api/voz/muestra?voz=en-GB-SoniaNeural")).status();
  expect(await sample()).toBe(403);

  await loginAsAdmin(page);
  await page.goto("/admin");
  await expect(page.getByRole("row").filter({ hasText: student.username })).toContainText("Falta aceptar el texto nuevo");
  await openStudent(page, student.username);
  const panel = page.getByRole("region", { name: "Permisos del tutor" });
  await expect(panel.getByRole("button", { name: "Retirar seleccionados (0)" })).toBeDisabled();
  await openAction(page, "Dar permisos que faltan");
  for (const checkbox of await panel.getByRole("checkbox").all()) await expect(checkbox).not.toBeChecked();

  // Solo la voz, sin el permiso 1 ni la declaración: no se guarda nada.
  await panel.getByLabel("2. Voz natural de Lemon", { exact: true }).check();
  await panel.getByRole("button", { name: "Guardar permisos" }).click();
  await expect(panel.getByText(/hacen falta el permiso 1/)).toBeVisible();
  expect(await getConsents(student.id)).toEqual(["cuenta prueba vigente"]);

  await panel.getByLabel("1. Cuenta y conversaciones", { exact: true }).check();
  await panel.getByLabel(GUARDIAN).check();
  await panel.getByRole("button", { name: "Guardar permisos" }).click();
  await expect(page.getByRole("status")).toHaveText("Permisos guardados.");
  expect((await getConsents(student.id)).sort()).toEqual([
    "cuenta 2026-12-v7 vigente",
    "cuenta prueba retirado",
    "voz_natural 2026-12-v7 vigente",
  ]);
  expect(await sample()).toBe(200);

  // Retirar la voz tiene efecto inmediato, y se puede volver a dar sola.
  await panel.getByLabel("Seleccionar 2. Voz natural de Lemon").check();
  await panel.getByRole("button", { name: "Retirar seleccionados (1)" }).click();
  await expect(page.getByRole("status")).toContainText("Permiso retirado.");
  expect(await sample()).toBe(403);
  await openAction(page, "Dar permisos que faltan");
  await expect(panel.getByLabel("1. Cuenta y conversaciones", { exact: true })).toHaveCount(0);
  await panel.getByLabel("2. Voz natural de Lemon", { exact: true }).check();
  await panel.getByLabel(GUARDIAN).check();
  await panel.getByRole("button", { name: "Guardar permisos" }).click();
  await expect(page.getByRole("status")).toHaveText("Permisos guardados.");
  expect(await sample()).toBe(200);

  // Retirar el de la cuenta la desactiva y no deja reactivarla sin permiso.
  // Marcar el permiso 1 marca también los demás.
  await panel.getByLabel("Seleccionar 1. Cuenta y conversaciones").check();
  await expect(panel.getByLabel("Seleccionar 2. Voz natural de Lemon")).toBeChecked();
  await expect(panel.getByLabel("Seleccionar todos")).toBeChecked();
  await panel.getByRole("button", { name: "Retirar seleccionados (2)" }).click();
  await panel.getByRole("button", { name: "Sí, retirar y desactivar" }).click();
  await expect(page.getByRole("status")).toContainText("Permisos retirados y cuenta desactivada.");
  expect((await getConsents(student.id)).filter((row) => row.endsWith("vigente"))).toEqual([]);
  await studentPage.goto("/");
  await expect(studentPage).toHaveURL(/\/acceso/);
  await openAction(page, "Reactivar");
  await page.getByRole("button", { name: "Sí, reactivar" }).click();
  await expect(formAlert(page)).toHaveText("Antes de reactivarla, da el permiso 1 en «Permisos del tutor».");

  // Sin el permiso 1, el formulario para darlos ya está abierto.
  await panel.getByLabel("1. Cuenta y conversaciones", { exact: true }).check();
  await panel.getByLabel(GUARDIAN).check();
  await panel.getByRole("button", { name: "Guardar permisos" }).click();
  await expect(page.getByRole("status")).toHaveText("Permisos guardados.");
  await openAction(page, "Reactivar");
  await page.getByRole("button", { name: "Sí, reactivar" }).click();
  await expect(page.getByRole("status")).toContainText("Cuenta reactivada.");
  await context.close();
});

test("crear un menor con la voz natural ya autorizada", async ({ page }) => {
  const username = testUsername();
  await loginAsAdmin(page);
  await page.goto("/admin/cuentas/nueva");
  await page.getByLabel("Nombre de usuario").fill(username);
  await page.getByLabel("6 a 9 años").check();
  await page.getByLabel("1. Cuenta y conversaciones").check();
  await page.getByLabel("2. Voz natural de Lemon").check();
  await page.getByLabel(GUARDIAN).check();
  await page.getByLabel("Contraseña temporal").fill("Temporal2026x");
  await page.getByRole("button", { name: "Crear cuenta" }).click();
  await expect(page.getByRole("status")).toContainText("Cuenta creada.");
  const profile = await getProfileByUsername(username);
  expect(await getConsents(profile!.id)).toEqual(["cuenta 2026-12-v7 vigente", "voz_natural 2026-12-v7 vigente"]);
});

test("borrar una cuenta: pide el nombre, elimina sus datos y deja el uso anónimo", async ({ page, browser }) => {
  const student = await createTestStudent({ mustChangePassword: false, guardianId: adminAccount.id });
  const other = await createTestStudent({ mustChangePassword: false });
  const context = await browser.newContext();
  const studentPage = await context.newPage();
  await login(studentPage, student.username, student.password);
  await studentPage.getByLabel("Tema o situación").fill("Dinosaurs");
  await studentPage.getByRole("button", { name: "Empezar" }).click();
  await expect(studentPage.getByRole("heading", { level: 1, name: "Dinosaurs" })).toBeVisible();
  const voice = `prueba-${student.username}`;
  await addVoiceUsage(student.id, 123, voice);
  expect(await countLinkedRows(student.id)).toEqual({ account: 1, conversations: 1, usage: 2, consents: 1 });

  await loginAsAdmin(page);
  await openStudent(page, student.username);
  await openAction(page, "Borrar la cuenta");
  const panel = page.getByRole("region", { name: "Borrar la cuenta" });
  await panel.getByRole("textbox").fill(other.username);
  await panel.getByRole("button", { name: "Borrar para siempre" }).click();
  await expect(panel.getByText(`Escribe «${student.username}» para confirmar.`)).toBeVisible();
  expect((await countLinkedRows(student.id)).account).toBe(1);

  await panel.getByRole("textbox").fill(student.username);
  await panel.getByRole("button", { name: "Borrar para siempre" }).click();
  await expect(page.getByRole("status")).toContainText("Cuenta borrada");
  await expect(page.getByRole("link", { name: student.username, exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: other.username, exact: true })).toBeVisible();
  expect(await countLinkedRows(student.id)).toEqual({ account: 0, conversations: 0, usage: 0, consents: 0 });
  expect(await takeVoiceUsageByVoice(voice)).toEqual([{ user_id: null, characters: 123 }]);

  // La sesión que tenía abierta deja de servir.
  await studentPage.goto("/");
  await expect(studentPage).toHaveURL(/\/acceso/);
  await context.close();
});

test("permisos y borrado, sin desplazamiento horizontal y en capturas", async ({ page }) => {
  const student = await createTestStudent({ guardianId: adminAccount.id });
  await loginAsAdmin(page);
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/admin/cuentas/${student.id}`);
    await expect(page.getByRole("heading", { name: "Permisos del tutor" })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await page.screenshot({ path: `test-results/capturas/permisos-${width}.png`, fullPage: true });
  }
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
