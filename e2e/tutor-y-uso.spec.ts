import { expect, test, type Browser, type Page } from "@playwright/test";

import {
  addRoundUsage,
  addTranscriptionUsage,
  addUsageYesterday,
  addVoiceUsage,
  appAlert,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getTutorMessageIds,
  getVoiceUsage,
  login,
  removeReaderNotice,
} from "./helpers";

test.afterAll(async () => {
  await deleteTestAccounts();
});

async function enter(page: Page, account: { username: string; password: string }) {
  await login(page, account.username, account.password);
  await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${account.username}!` })).toBeVisible();
}

async function startConversation(page: Page, idea: string) {
  await page.goto("/conversaciones");
  await page.getByRole("button", { name: idea }).click();
  await expect(page.getByRole("heading", { level: 1, name: idea })).toBeVisible();
}

async function studentWithConversation(browser: Browser, idea: string) {
  const student = await createTestStudent({ mustChangePassword: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  await enter(page, student);
  await startConversation(page, idea);
  return { student, page, context };
}

test("el tutor lee la conversación de un alumno avisado, sin mezclarla con las suyas", async ({ page, browser }) => {
  const { student, page: studentPage, context } = await studentWithConversation(browser, "Mis aficiones");
  await expect(studentPage.getByText("Tu tutor puede leer esta conversación")).toBeVisible();
  await studentPage.getByRole("textbox").fill("I like music.");
  await studentPage.getByRole("button", { name: "Enviar" }).click();
  await expect(studentPage.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem")).toHaveCount(3);
  const conversationId = studentPage.url().split("/").pop();
  await context.close();

  await enter(page, await createTestAdmin());
  await expect(page.getByRole("link", { name: /Continuar donde lo dejé/ })).toHaveCount(0);
  await page.goto("/historial");
  await expect(page.getByText("Todavía no has empezado ninguna.")).toBeVisible();
  await page.goto(`/conversaciones/${conversationId}`);
  await expect(page.getByRole("heading", { level: 1, name: "No encontramos esta página" })).toBeVisible();

  await page.goto(`/admin/cuentas/${student.id}`);
  await page.getByRole("link", { name: "Ver conversaciones" }).click();
  await page.getByRole("link", { name: /Mis aficiones/ }).click();
  await expect(page.getByText("Solo lectura")).toBeVisible();
  await expect(page.getByRole("list", { name: "Mensajes de la conversación" })).toContainText("Hi! I'm Lemon");
  // El nombre se ve tal cual, sin pasarlo a mayúsculas.
  await expect(page.getByRole("listitem").getByText(student.username, { exact: true })).toHaveCSS("text-transform", "none");
  await expect(page.getByRole("textbox")).toHaveCount(0);
});

test("una conversación anterior al aviso sigue siendo privada", async ({ page, browser }) => {
  const { student, page: studentPage, context } = await studentWithConversation(browser, "Presentarme");
  await removeReaderNotice(student.id);
  await studentPage.reload();
  await expect(studentPage.getByText("solo la ves tú")).toBeVisible();
  await context.close();

  await enter(page, await createTestAdmin());
  await page.goto(`/admin/cuentas/${student.id}/conversaciones`);
  await expect(page.getByText("Todavía no hay ninguna.")).toBeVisible();
});

test("el límite diario se ajusta por cuenta y se aplica", async ({ page, browser }) => {
  const { student, page: studentPage, context } = await studentWithConversation(browser, "Mi comida favorita");
  await enter(page, await createTestAdmin());
  await page.goto(`/admin/cuentas/${student.id}`);

  const limit = page.getByLabel("Respuestas de Lemon al día");
  await page.getByRole("button", { name: "Límite diario" }).click();
  await limit.fill("0");
  await page.getByRole("button", { name: "Guardar límite" }).click();
  await expect(page.getByText("Escribe un número entero entre 1 y 200")).toBeVisible();

  // Con el saludo ya ha gastado la única respuesta.
  await limit.fill("1");
  await page.getByRole("button", { name: "Guardar límite" }).click();
  await expect(page.locator(".alert-success")).toHaveText("Límite diario guardado.");
  await expect(page.getByRole("region", { name: "Resumen" })).toContainText("1 respuesta de Lemon (lo fijaste tú)");

  await studentPage.getByLabel("Tu mensaje (en inglés si puedes)").fill("Hello");
  await studentPage.getByRole("button", { name: "Enviar" }).click();
  await expect(appAlert(studentPage)).toContainText("¡Mañana seguimos!");

  // Vacío: vuelve al límite de su edad.
  await page.goto(`/admin/cuentas/${student.id}?abrir=limite`);
  await limit.fill("");
  await page.getByRole("button", { name: "Guardar límite" }).click();
  await expect(page.locator(".alert-success")).toHaveText("Límite diario guardado.");
  await studentPage.getByRole("button", { name: "Enviar" }).click();
  await expect(studentPage.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem")).toHaveCount(3);
  await context.close();
});

test("el panel muestra respuestas, minutos, coste y límite de cada persona", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  // 1 (primera) + 2 + 3 + 1 (pausa de 25 minutos) = 7 minutos.
  await addUsageYesterday(student.id, [0, 2, 5, 30], 0.01);
  await enter(page, await createTestAdmin());
  await page.getByRole("link", { name: "Administración" }).click();
  await page.getByRole("link", { name: "Uso y límites" }).click();

  const card = page.getByRole("region", { name: student.username });
  await expect(card).toContainText("0 de 35 respuestas (límite de su edad)");
  await expect(card).toContainText("1 de 7");
  await expect(card).toContainText("4 respuestas y 7 minutos");
  await expect(card).toContainText("0,04 $");
  await card.getByText("Ver día a día").click();
  await expect(card.getByRole("row")).toHaveCount(2);
  await expect(page.getByRole("region", { name: "Comparación por edad" })).toContainText("14 a 17 años");

  await page.screenshot({ path: "test-results/capturas/uso-1280.png", fullPage: true });
  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalScroll(page);
  await page.screenshot({ path: "test-results/capturas/uso-320.png", fullPage: true });

  await page.getByRole("link", { name: "30 días" }).click();
  await expect(card).toContainText("1 de 30");
});

test("el panel muestra el micrófono de cada persona sin cambiar las medias", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await addRoundUsage(student.id);
  await addTranscriptionUsage(student.id, 0, 45, 0.02);
  await addTranscriptionUsage(student.id, 0, 40, 0.02);
  // Un día con micrófono pero sin respuestas, y otro fuera de los 7 días.
  await addTranscriptionUsage(student.id, 3, 60, 0.03);
  await addTranscriptionUsage(student.id, 10, 30, 0.01);
  await enter(page, await createTestAdmin());
  await page.goto("/admin/uso");

  await expect(page.getByRole("region", { name: "Gasto de este mes" })).toContainText(/Micrófono: .+ de grabación/);
  const card = page.getByRole("region", { name: student.username });
  await expect(card).toContainText("2 de 35 respuestas");
  await expect(card).toContainText("1 de 7");
  await expect(card).toContainText("Hoy, 1 min 25 s de 10 min · 2 min 25 s en 7 días");
  await expect(card).toContainText("0,07 $");
  await card.getByText("Ver día a día").click();
  await expect(card.getByRole("row")).toHaveCount(3);
  await expect(card.getByRole("row").nth(2)).toContainText("1 min");
  if (process.env.CAPTURAS) await card.screenshot({ path: `${process.env.CAPTURAS}/45-microfono-panel.png` });
  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalScroll(page);
  if (process.env.CAPTURAS) await card.screenshot({ path: `${process.env.CAPTURAS}/46-microfono-panel-movil.png` });

  await page.getByRole("link", { name: "30 días" }).click();
  await expect(card).toContainText("2 min 55 s en 30 días");
});

test("un alumno no entra en el panel de uso ni en las conversaciones de otro", async ({ page }) => {
  const student = await createTestStudent({ mustChangePassword: false });
  await enter(page, student);
  for (const path of ["/admin/uso", `/admin/cuentas/${student.id}/conversaciones`]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: `¡Hola, ${student.username}!` })).toBeVisible();
  }
});

/** Menor de 14: solo usa las voces de su dispositivo (D-025). */
async function createYoungStudent() {
  const guardian = await createTestAdmin();
  return createTestStudent({ mustChangePassword: false, guardianId: guardian.id });
}

/** Sustituye la síntesis de voz del navegador por una que apunta lo que le piden. */
async function fakeVoices(page: Page, voices: { name: string; lang: string; localService: boolean }[]) {
  await page.addInitScript((list) => {
    const spoken: unknown[] = [];
    class FakeUtterance {
      voice: { name: string } | null = null;
      lang = "";
      rate = 1;
      constructor(public text: string) {}
    }
    const synth = Object.assign(new EventTarget(), {
      getVoices: () => list.map((voice) => ({ ...voice, voiceURI: voice.name })),
      cancel: () => {},
      speak: (u: FakeUtterance) => spoken.push({ text: u.text, voice: u.voice?.name, rate: u.rate }),
    });
    Object.defineProperty(window, "speechSynthesis", { value: synth });
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: FakeUtterance });
    Object.defineProperty(window, "__spoken", { value: spoken });
  }, voices);
}

test("«Escuchar» usa una voz inglesa del dispositivo, también más despacio", async ({ page }) => {
  await fakeVoices(page, [
    { name: "Remota", lang: "en-GB", localService: false },
    { name: "Española", lang: "es-ES", localService: true },
    { name: "Local", lang: "en-US", localService: true },
  ]);
  await enter(page, await createYoungStudent());
  await startConversation(page, "Mis aficiones");

  await page.getByRole("button", { name: /^Escuchar:/ }).click();
  await expect(page.getByRole("button", { name: /^Parar:/ })).toBeVisible();
  await page.getByRole("button", { name: /^Más despacio:/ }).click();
  await page.getByRole("button", { name: /^Parar:/ }).click();
  await expect(page.getByRole("button", { name: /^Parar:/ })).toHaveCount(0);

  const spoken = await page.evaluate(() => (window as unknown as { __spoken: object[] }).__spoken);
  expect(spoken).toEqual([
    { text: expect.stringContaining("Hi! I'm Lemon"), voice: "Local", rate: 1 },
    { text: expect.stringContaining("Hi! I'm Lemon"), voice: "Local", rate: 0.65 },
  ]);
});

test("se elige el acento de Lemon y se recuerda al recargar", async ({ page }) => {
  await fakeVoices(page, [
    { name: "Microsoft Catherine - English (Australia)", lang: "en-AU", localService: true },
    { name: "Microsoft Zira - English (United States)", lang: "en-US", localService: true },
    { name: "Microsoft Hazel - English (United Kingdom)", lang: "en_GB", localService: true },
    { name: "Remota", lang: "en-IE", localService: false },
  ]);
  await enter(page, await createYoungStudent());
  await page.getByRole("link", { name: "Ajustes" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Ajustes" })).toBeVisible();

  const picker = page.getByLabel("Voz de Lemon");
  await expect(picker.locator("option")).toHaveText(["Reino Unido · Hazel", "Estados Unidos · Zira", "Australia · Catherine"]);
  await expect(picker.locator("option:checked")).toHaveText("Reino Unido · Hazel");

  await picker.selectOption({ label: "Australia · Catherine" });
  await page.reload();
  await expect(picker.locator("option:checked")).toHaveText("Australia · Catherine");
  const lastSpoken = () =>
    page.evaluate(() => (window as unknown as { __spoken: object[] }).__spoken.at(-1));
  const catherine = "Microsoft Catherine - English (Australia)";
  await page.getByRole("button", { name: /^Escuchar:/ }).click();
  expect(await lastSpoken()).toEqual(expect.objectContaining({ voice: catherine, rate: 1 }));

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.screenshot({ path: "test-results/capturas/ajustes-escritorio.png", fullPage: true });
  await page.setViewportSize({ width: 320, height: 900 });
  await expectNoHorizontalScroll(page);
  await page.screenshot({ path: "test-results/capturas/ajustes-320.png", fullPage: true });

  // El chat usa la misma voz y enlaza a Ajustes.
  await page.goto("/");
  await startConversation(page, "Mis aficiones");
  await page.getByRole("button", { name: /^Escuchar:/ }).click();
  expect(await lastSpoken()).toEqual(
    expect.objectContaining({ text: expect.stringContaining("Hi! I'm Lemon"), voice: catherine }),
  );
  await page.screenshot({ path: "test-results/capturas/chat-voz-320.png", fullPage: true });
  await page.getByRole("link", { name: "Cambiar la voz de Lemon" }).click();
  await expect(picker.locator("option:checked")).toHaveText("Australia · Catherine");
});

test("el tema elegido en Ajustes se mantiene en el resto de la app", async ({ page }) => {
  await enter(page, await createTestStudent({ mustChangePassword: false }));
  await page.goto("/ajustes");
  await page.getByRole("radio", { name: "Claro" }).check();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.goto("/ajustes");
  await page.getByRole("link", { name: "Cambiar mi contraseña" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Cambiar mi contraseña" })).toBeVisible();
});

test("sin una voz inglesa local no se usa una remota: se explica cómo instalarla", async ({ page }) => {
  await fakeVoices(page, [{ name: "Remota", lang: "en-US", localService: false }]);
  await enter(page, await createYoungStudent());
  await startConversation(page, "Mis aficiones");
  await expect(page.getByText("instala una voz en inglés")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Escuchar:/ })).toHaveCount(0);
});

async function azureRequests(): Promise<{ body: string; format: string }[]> {
  return (await fetch(process.env.AZURE_SPEECH_TEST_URL!)).json();
}

const local = { name: "Local", lang: "en-US", localService: true };

test("la voz natural lee el mensaje, se puede cambiar y repetir no gasta más", async ({ page }) => {
  await fakeVoices(page, [local]);
  const student = await createTestStudent({ mustChangePassword: false });
  await enter(page, student);
  await page.goto("/ajustes");
  const picker = page.getByLabel("Voz de Lemon");
  await expect(picker.locator("option:checked")).toHaveText("Reino Unido · Sonia");
  await picker.selectOption({ label: "Reino Unido · Ryan" });
  await page.screenshot({ path: "test-results/capturas/ajustes-voz-natural.png", fullPage: true });

  await page.goto("/");
  await page.getByLabel("Tema o situación").fill("Cats & dogs <b>");
  await page.getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("button", { name: /^Escuchar:/ }).click();
  await expect.poll(async () => (await getVoiceUsage(student.id)).length).toBe(1);
  await expect(page.getByRole("button", { name: /Parar:/ })).toHaveCount(0);
  await page.getByRole("button", { name: /^Más despacio:/ }).click();
  await expect(page.getByRole("button", { name: /^Parar:/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Parar:/ })).toHaveCount(0);

  expect(await getVoiceUsage(student.id)).toEqual([
    { voice: "en-GB-RyanNeural", characters: expect.any(Number) },
  ]);
  const last = (await azureRequests()).at(-1)!;
  expect(last.format).toBe("audio-24khz-48kbitrate-mono-mp3");
  expect(last.body).toContain('<voice name="en-GB-RyanNeural">');
  expect(last.body).toContain("Cats &amp; dogs &lt;b&gt;");
  expect(last.body).not.toContain(student.username);
  expect(await page.evaluate(() => (window as unknown as { __spoken: object[] }).__spoken)).toEqual([]);
});

test("si la voz natural falla o llega al límite, suena la del dispositivo", async ({ page }) => {
  await fakeVoices(page, [local]);
  const student = await createTestStudent({ mustChangePassword: false });
  await enter(page, student);
  const spoken = () => page.evaluate(() => (window as unknown as { __spoken: object[] }).__spoken.length);

  await page.getByLabel("Tema o situación").fill("fallo");
  await page.getByRole("button", { name: "Empezar" }).click();
  await page.getByRole("button", { name: /^Escuchar:/ }).click();
  await expect(page.getByText("Suena la de tu dispositivo.")).toBeVisible();
  expect(await spoken()).toBe(1);
  // Lo que falla no se cuenta.
  expect(await getVoiceUsage(student.id)).toEqual([]);

  await addVoiceUsage(student.id, 8000);
  const before = (await azureRequests()).length;
  await startConversation(page, "Mis aficiones");
  await page.getByRole("button", { name: /^Escuchar:/ }).click();
  await expect(page.getByText("Suena la de tu dispositivo.")).toBeVisible();
  expect(await spoken()).toBe(1);
  expect((await azureRequests()).length).toBe(before);
});

test("la voz natural solo lee mensajes propios y no está para menores de 14 sin permiso", async ({ page, browser }) => {
  const { page: ownerPage, context } = await studentWithConversation(browser, "Presentarme");
  const conversationId = ownerPage.url().split("/").pop()!;
  const [messageId] = await getTutorMessageIds(conversationId);
  const url = `/api/conversaciones/${conversationId}/voz/${messageId}?voz=en-GB-SoniaNeural`;
  expect((await ownerPage.request.get(url)).status()).toBe(200);
  expect((await ownerPage.request.get(url.replace("Sonia", "Otra"))).status()).toBe(400);
  await context.close();

  await enter(page, await createYoungStudent());
  expect((await page.request.get(url)).status()).toBe(404);
  const before = (await azureRequests()).length;
  expect((await page.request.get("/api/voz/muestra?voz=en-GB-SoniaNeural")).status()).toBe(403);
  expect((await azureRequests()).length).toBe(before);
});
