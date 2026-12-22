import { createClient } from "@supabase/supabase-js";
import { scoreTest, testQuestions } from "../src/lib/level-test";
import { expect, test, type Page } from "@playwright/test";

import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  getProfileByUsername,
  grantTestConsent,
  login,
  openaiRequests,
  type TestAccount,
} from "./helpers";

// Perfil inicial y test de nivel (D-032).

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

let adminAccount: TestAccount;

test.beforeAll(async () => {
  adminAccount = await createTestAdmin();
});

test.beforeEach(async () => {
  await clearOpenaiRequests();
});

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function levelTests(userId: string) {
  const { data } = await admin.from("level_tests").select("kind, correct, answered, total, suggested_level").eq("user_id", userId);
  return data ?? [];
}

async function answer(page: Page, option: string) {
  await page.getByRole("radio", { name: option, exact: true }).check();
  await page.getByRole("button", { name: /^(Siguiente|Terminar)$/ }).click();
}

async function finishSteps(page: Page, finalButton = "Empezar a aprender") {
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "¿Qué quieres conseguir?" })).toBeFocused();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "¿Cuánto español quieres?" })).toBeVisible();
  await page.getByRole("button", { name: finalButton }).click();
}

test("un alumno nuevo completa el perfil y Lemon lo tiene en cuenta", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas", onboarded: false });
  await login(page, adult.username, adult.password);
  await expect(page).toHaveURL(/\/empezar$/);

  // Hasta completarlo, el resto de la app lleva aquí.
  await page.goto("/conversaciones");
  await expect(page).toHaveURL(/\/empezar$/);
  await expect(page.getByText("Paso 1 de 3")).toBeVisible();

  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText("Elige tu nivel de inglés o haz el test.");
  await page.getByRole("radio", { name: "Intermedio B1", exact: true }).check();
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(page.getByRole("checkbox", { name: "Conversación" })).toBeChecked();
  await page.getByRole("checkbox", { name: "Conversación" }).uncheck();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.locator("main").getByRole("alert")).toHaveText("Elige al menos un objetivo.");
  await page.getByRole("checkbox", { name: "Viajes" }).check();
  await page.getByRole("checkbox", { name: "Pronunciación" }).check();
  await page.getByRole("button", { name: "Continuar" }).click();

  await page.getByRole("radio", { name: /^Bastante al principio/ }).check();
  await expect(page.getByText("Intermedio (B1) · 2 objetivos")).toBeVisible();
  await page.getByRole("button", { name: "Empezar a aprender" }).click();
  await expect(page).toHaveURL(/\/\?aviso=perfil$/);
  await expect(page.getByRole("status").filter({ hasText: "Perfil guardado." })).toBeVisible();

  const profile = await getProfileByUsername(adult.username);
  expect(profile).toMatchObject({
    english_level: "b1",
    english_level_source: "alumno",
    learning_goals: ["viajes", "pronunciacion"],
    spanish_help: "bastante",
  });
  expect(profile!.onboarded_at).not.toBeNull();
  expect(await levelTests(adult.id)).toEqual([]);

  await page.getByLabel("Tema o situación").fill("Holidays");
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Holidays" })).toBeVisible();
  const [request] = await openaiRequests();
  expect(request.body.instructions).toContain("Their English level is intermediate (CEFR B1).");
  expect(request.body.instructions).toContain("Their goals: travel, pronunciation.");
  expect(request.body.instructions).toContain('starts with "Pista:"');
});

test("el test completo se para al fallar un nivel y sugiere el anterior", async ({ page }) => {
  const teen = await createTestStudent({ mustChangePassword: false, ageBand: "14_17", onboarded: false });
  await login(page, teen.username, teen.password);
  await expect(page).toHaveURL(/\/empezar$/);

  await page.getByRole("button", { name: "No lo sé: hacer un test corto" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Pregunta 1 de 12" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Siguiente" })).toBeDisabled();
  // A1, A2 y B1 bien; las dos de B2 mal: se para ahí.
  for (const option of ["is", "Cocina", "went", "any", "will stay", "since", "already starts", "take"]) {
    await answer(page, option);
  }

  await expect(page.locator("main").getByRole("status")).toContainText("tu nivel parece Intermedio (B1). Has acertado 6 de 8.");
  await expect(page.getByRole("radio", { name: "Intermedio B1", exact: true })).toBeChecked();
  await finishSteps(page);
  await expect(page).toHaveURL(/\/\?aviso=perfil$/);

  expect(await levelTests(teen.id)).toEqual([{ kind: "completo", correct: 6, answered: 8, total: 12, suggested_level: "b1" }]);
  expect(await getProfileByUsername(teen.username)).toMatchObject({ english_level: "b1", english_level_source: "test" });
});

test("de 6 a 9 años: dos niveles y un test corto de dibujos", async ({ page }) => {
  const kid = await createTestStudent({
    mustChangePassword: false,
    guardianId: adminAccount.id,
    ageBand: "6_9",
    onboarded: false,
  });
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/empezar$/);
  await expect(page.getByRole("radio")).toHaveCount(2);

  await page.getByRole("button", { name: "No lo sé: hacer un test corto" }).click();
  await expect(page.getByText("Son 5 preguntas.")).toBeVisible();
  await expect(page.getByText("dog", { exact: true })).toBeVisible();
  for (const option of ["🐶", "🔴", "3", "😀", "🌞"]) await answer(page, option);

  await expect(page.locator("main").getByRole("status")).toContainText("Has acertado 4 de 5.");
  await expect(page.getByRole("radio", { name: "Principiante A1–A2", exact: true })).toBeChecked();
  await finishSteps(page);
  await expect(page).toHaveURL(/\/\?aviso=perfil$/);
  expect(await levelTests(kid.id)).toEqual([{ kind: "corto", correct: 4, answered: 5, total: 5, suggested_level: "a1_a2" }]);
});

test("el alumno cambia su perfil desde Ajustes, y el tutor lo ve y lo ajusta", async ({ page, browser }) => {
  const teen = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  await login(page, teen.username, teen.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/ajustes");
  await page.getByRole("link", { name: "Cambiar mi perfil o hacer el test" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Tu perfil de aprendizaje" })).toBeVisible();
  await page.getByRole("radio", { name: "Intermedio alto B2", exact: true }).check();
  await finishSteps(page, "Guardar cambios");
  await expect(page).toHaveURL(/\/\?aviso=perfil$/);

  const context = await browser.newContext();
  const adminPage = await context.newPage();
  await login(adminPage, adminAccount.username, adminAccount.password);
  await expect(adminPage).toHaveURL(/\/$/);
  await adminPage.goto(`/admin/cuentas/${teen.id}`);
  const section = adminPage.getByRole("region", { name: "Perfil de aprendizaje" });
  await expect(section).toContainText("Intermedio alto (B2) · lo eligió el alumno");
  await expect(section).toContainText("No lo ha hecho");

  await section.getByRole("button", { name: "Cambiar nivel" }).click();
  await section.getByLabel("Nivel de inglés").selectOption("a1_a2");
  await section.getByRole("button", { name: "Guardar nivel" }).click();
  await expect(adminPage.getByRole("status")).toContainText("Nivel guardado.");
  await expect(section).toContainText("Principiante (A1–A2) · lo fijaste tú");

  await section.getByRole("button", { name: "Repetir perfil inicial" }).click();
  await section.getByRole("button", { name: "Pedir que lo repita" }).click();
  await expect(adminPage.getByRole("status")).toContainText("repetirá el perfil inicial");
  await context.close();

  // Lo que eligió aparece ya marcado.
  await page.goto("/conversaciones");
  await expect(page).toHaveURL(/\/empezar$/);
  await expect(page.getByRole("radio", { name: "Principiante A1–A2", exact: true })).toBeChecked();
});

test("con el permiso 3 anterior, Lemon no recibe el nivel hasta que el tutor da el nuevo", async ({ page, browser }) => {
  const teen = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  await grantTestConsent(teen.id, adminAccount.id, "ia");
  await admin.from("profiles").update({ english_level: "b2", learning_goals: ["series"] }).eq("id", teen.id);

  await login(page, teen.username, teen.password);
  await expect(page).toHaveURL(/\/$/);
  await page.getByLabel("Tema o situación").fill("Films");
  await page.getByRole("button", { name: "Empezar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Films" })).toBeVisible();
  const [before] = await openaiRequests();
  expect(before.body.instructions).not.toContain("Their English level");
  expect(before.body.instructions).not.toContain("Their goals");

  const context = await browser.newContext();
  const adminPage = await context.newPage();
  await login(adminPage, adminAccount.username, adminAccount.password);
  await expect(adminPage).toHaveURL(/\/$/);
  await adminPage.goto(`/admin/cuentas/${teen.id}`);
  const permissions = adminPage.getByRole("region", { name: "Permisos del tutor" });
  await expect(permissions).toContainText("El permiso 3 es de un texto anterior.");
  await permissions.getByRole("button", { name: "Dar permisos que faltan" }).click();
  await expect(permissions).toContainText("el nivel de inglés y los objetivos de aprendizaje que haya elegido");
  await permissions.getByLabel("3. Respuestas con inteligencia artificial", { exact: true }).check();
  await permissions.getByLabel("Declaro que soy madre, padre o tutor legal de este alumno.").check();
  await permissions.getByRole("button", { name: "Guardar permisos" }).click();
  await expect(adminPage.getByRole("status")).toHaveText("Permisos guardados.");
  await expect(permissions).not.toContainText("El permiso 3 es de un texto anterior.");
  await context.close();

  await clearOpenaiRequests();
  await page.getByLabel("Tu mensaje (en inglés si puedes)").fill("I like comedies");
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(page.getByText(/AI reply number/).nth(1)).toBeVisible();
  const [after] = await openaiRequests();
  expect(after.body.instructions).toContain("Their English level is upper intermediate (CEFR B2).");
  expect(after.body.instructions).toContain("Their goals: understanding films and series.");
});

test("la ficha enseña el texto aceptado de cada permiso y el actual si ha cambiado", async ({ page }) => {
  const teen = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  await grantTestConsent(teen.id, adminAccount.id, "ia");
  await admin
    .from("guardian_consents")
    .update({ consent_text_version: "2026-12-v4" })
    .eq("student_id", teen.id)
    .eq("purpose", "ia");
  await grantTestConsent(teen.id, adminAccount.id, "microfono");

  await login(page, adminAccount.username, adminAccount.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto(`/admin/cuentas/${teen.id}`);
  const permissions = page.getByRole("region", { name: "Permisos del tutor" });

  // Permiso 3 de la v4: su texto y el nuevo, que añade el nivel y los objetivos.
  const ai = permissions.getByRole("button", { name: /texto del permiso 3\./ });
  await expect(ai).toHaveAccessibleName("Ver texto del permiso 3. Respuestas con inteligencia artificial");
  await ai.click();
  await expect(ai).toHaveAttribute("aria-expanded", "true");
  await expect(ai).toHaveAccessibleName(/^Ocultar texto/);
  await expect(permissions).toContainText("Texto aceptado (2026-12-v4)");
  await expect(permissions).toContainText("Autorizo que el tema, el tramo de edad y los últimos mensajes");
  await expect(permissions).toContainText("Texto actual (2026-12-v8)");

  // Una versión desconocida lo dice y enseña el actual.
  await permissions.getByRole("button", { name: "Ver texto del permiso 4. Micrófono" }).click();
  await expect(permissions).toContainText("No se conserva el texto de la versión prueba.");

  await permissions.getByRole("button", { name: /Ver texto de los derechos/ }).click();
  await expect(permissions).toContainText("aepd.es");
  await expect(permissions).toContainText("Declaro que soy madre, padre o tutor legal de este alumno.");

  await ai.click();
  await expect(permissions).not.toContainText("Texto aceptado (2026-12-v4)");
});

test("el test completo distingue C1 de C2", () => {
  const right = testQuestions("completo").map(({ answer }) => answer);
  expect(right).toHaveLength(12);
  expect(scoreTest("completo", right)?.suggested).toBe("c2");
  // Falla las dos de C2: C1.
  const c1 = right.map((answer, i) => (i >= 10 ? (answer + 1) % 3 : answer));
  expect(scoreTest("completo", c1)?.suggested).toBe("c1");
  // Falla las dos de C1: para ahí, con B2.
  expect(scoreTest("completo", right.slice(0, 10).map((answer, i) => (i >= 8 ? (answer + 1) % 3 : answer)))?.suggested).toBe("b2");
});
