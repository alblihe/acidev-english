import { expect, test, type Page } from "@playwright/test";

import { decodeInstructions, decodeJsonSchema, parseDecoded } from "../src/lib/decode/analysis";
import { DEMO_DECODED, DEMO_FRAGMENT } from "../src/lib/decode/content";
import {
  clearOpenaiRequests,
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  expectNoHorizontalScroll,
  getPracticeDays,
  getRepliesToday,
  grantTestConsent,
  login,
  openaiRequests,
  setLevel,
} from "./helpers";
import { CLASSICS } from "../src/lib/decode/classics";

// Descifra un texto (D-052).

test.beforeEach(async () => {
  await clearOpenaiRequests();
});
test.afterAll(async () => {
  await deleteTestAccounts();
});

async function capture(page: Page, name: string) {
  if (process.env.CAPTURAS) await page.screenshot({ path: `${process.env.CAPTURAS}/${name}.png`, fullPage: true });
}
const fragment = (page: Page) => page.getByRole("textbox", { name: "Tu texto, en inglés" });

/** Cierra los premios, si salen. */
async function closePrizes(page: Page) {
  await page.waitForTimeout(500);
  while (await page.getByRole("dialog").count()) {
    await page
      .getByRole("button", { name: /^(Next prize|Continue|Seguir|Cerrar)$/ })
      .first()
      .click();
    await page.waitForTimeout(200);
  }
}

test("solo valen las expresiones que están en el texto, y las instrucciones protegen la obra", () => {
  const item = (text: string) => ({
    kind: "modismo",
    text,
    meaning: "m",
    usage: "u",
    examples: [
      { en: "a", es: "b" },
      { en: "c", es: "d" },
    ],
  });
  const data = {
    worry: false,
    meaning: "Sentido",
    tone: "Tono",
    translation: "Traducción",
    expressions: [
      item("found my feet."),
      item("not there"),
      item("Found  my feet"),
      item("No hard feelings"),
      item("road"),
    ],
    false_friends: [
      { word: "actually", looks_like: "actualmente", means: "x" },
      { word: "carpet", looks_like: "carpeta", means: "y" },
    ],
    note: "",
  };
  const parsed = parseDecoded(data, "inicial", DEMO_FRAGMENT);
  // Sin inventadas ni repetidas, y como mucho tres en el primer nivel.
  expect(parsed.expressions.map(({ text }) => text)).toEqual(["found my feet.", "No hard feelings", "road"]);
  expect(parsed.false_friends.map(({ word }) => word)).toEqual(["actually"]);
  // Un falso amigo no sale también como expresión.
  expect(
    parseDecoded({ ...data, expressions: [item("Actually"), item("road")] }, "b2", DEMO_FRAGMENT).expressions.map(
      ({ text }) => text,
    ),
  ).toEqual(["road"]);
  expect(parseDecoded({ ...data, worry: true, note: "" }, "b2", DEMO_FRAGMENT)).toMatchObject({
    expressions: [],
    meaning: "",
    note: expect.stringContaining("112"),
  });
  expect(() => parseDecoded({ ...data, meaning: 3 }, "b2", DEMO_FRAGMENT)).toThrow();
  // El ejemplo fijo pasa su propia comprobación.
  expect(parseDecoded(DEMO_DECODED, "b2", DEMO_FRAGMENT)).toEqual(DEMO_DECODED);

  const max = (level: "inicial" | "b2") =>
    (decodeJsonSchema(level).properties.expressions as { maxItems: number }).maxItems;
  expect(max("inicial")).toBe(3);
  expect(max("b2")).toBe(6);
  const kid = decodeInstructions("a1_a2", "10_13", "cancion", false);
  expect(kid).toContain("a song");
  expect(kid).toContain("Never say which work");
  expect(kid).toContain("the learner is a child");
  expect(decodeInstructions("b2", "18_mas", "pelicula", true)).toContain("dictated");
});

test("un adulto descifra un texto, guarda expresiones en su cajón y practica", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await login(page, adult.username, adult.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page
    .getByRole("link", { name: /Descifra un texto/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Descifra un texto" })).toBeVisible();

  const send = page.getByRole("button", { name: "Explicar con Lemon" });
  await fragment(page).fill("Hi");
  await send.click();
  await expect(page.getByText("Escribe al menos unas palabras en inglés.")).toBeVisible();
  await expect(fragment(page)).toBeFocused();

  const text = "Hold on, it's actually raining\non my bed again.";
  await page.getByLabel("Una película o serie").check();
  await fragment(page).fill(text);
  await expect(page.getByText(`${text.length} de 800 caracteres`)).toBeVisible();
  await send.click();
  await expect(page.getByRole("heading", { name: "Lo que ha visto Lemon" })).toBeFocused();
  await closePrizes(page);
  await expect(page.getByText("Sentido de prueba.")).toBeVisible();
  await expect(page.getByText("Tono de prueba.")).toBeVisible();
  const expressions = page.getByRole("region", { name: "Expresiones" });
  await expect(expressions.getByRole("heading", { level: 3 })).toHaveText(["Hold", "on,"]);
  await expect(page.getByText("palabras que no están")).toHaveCount(0);
  const friends = page.getByRole("region", { name: "Falsos amigos" });
  await expect(friends.getByRole("listitem")).toHaveCount(1);
  await expect(friends.getByText("no es «actualmente»")).toBeVisible();
  await page.getByText("Ver una traducción natural").click();
  await expect(page.getByText("Traducción: Hold on")).toBeVisible();

  // Lo que se envía: el texto y de dónde es, nunca el nombre de usuario. No se guarda.
  const [request] = await openaiRequests();
  expect(request.body.input[0].content).toContain(text);
  expect(request.body.store).toBe(false);
  expect(request.body.instructions).toContain("a film or TV series");
  expect(JSON.stringify(request.body)).not.toContain(adult.username);
  expect(await getRepliesToday(adult.id)).toBe(1);
  expect((await getPracticeDays(adult.id))[0]).toMatchObject({ decoded_texts: 1, points: 10 });

  await expressions.getByRole("button", { name: "Guardar en mi cajón: Hold" }).click();
  await expect(page.getByRole("status").filter({ hasText: "«Hold» está en tu cajón." })).toBeVisible();
  await expect(expressions.getByText("En tu cajón", { exact: true })).toBeFocused();

  // Practicar: una bien y otra mal.
  const practice = page.getByRole("region", { name: "Comprueba si lo has entendido" });
  await practice.getByRole("button", { name: "Comprobar" }).click();
  await expect(practice.getByText("Elige un significado en cada una.")).toBeVisible();
  await practice.getByRole("group", { name: "¿Qué significa Hold?" }).getByLabel("Significado de prueba 1").check();
  await practice.getByRole("group", { name: "¿Qué significa on,?" }).getByLabel("Significado de prueba 1").check();
  await practice.getByRole("button", { name: "Comprobar" }).click();
  await expect(practice.getByText("1 de 2.")).toBeFocused();
  await expect(practice.getByText("No. Significa: Significado de prueba 2")).toBeVisible();

  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `121-descifrado-${width}`);
  }

  // Otro texto: la segunda vez del día no suma puntos.
  await page.getByRole("button", { name: "Descifrar otro texto" }).click();
  await expect(fragment(page)).toBeFocused();
  await expect(fragment(page)).toHaveValue("");
  await fragment(page).fill("Some boys hit me at school and I am scared.");
  await send.click();
  await expect(page.getByText("persona adulta de confianza")).toBeVisible();
  await expect(page.getByRole("region", { name: "Expresiones" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Descifrar otro texto" })).toHaveCount(0);
  // Si no explica nada, no suma.
  expect((await getPracticeDays(adult.id))[0]).toMatchObject({ decoded_texts: 1, points: 10 });

  // El cajón: repasar y borrar.
  await page.goto("/descifra/cajon");
  await expect(page.getByRole("heading", { name: "1 expresión" })).toBeVisible();
  await expect(page.getByText("Significado de prueba 1")).toBeVisible();
  await expect(page.getByText("Una película o serie", { exact: false })).toBeVisible();
  await page.getByLabel("Modo repaso: tapar los significados").check();
  await expect(page.getByText("Significado de prueba 1")).toBeHidden();
  await page.getByText("Ver qué significa").click();
  await expect(page.getByText("Significado de prueba 1")).toBeVisible();
  await capture(page, "122-cajon-1280");
  await page.getByRole("button", { name: "Borrar «Hold»" }).click();
  await expect(page.getByRole("status").filter({ hasText: "«Hold» ya no está en tu cajón." })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Tu cajón está vacío" })).toBeVisible();
});

test("en C1 y C2 se puede cargar un texto clásico; en B2 no sale", async ({ page }) => {
  const adult = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await setLevel(adult.id, "b2", "alumno");
  await login(page, adult.username, adult.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto("/descifra");
  await expect(page.getByRole("heading", { level: 1, name: "Descifra un texto" })).toBeVisible();
  await expect(page.getByText("¿Te animas con un clásico?")).toHaveCount(0);

  await setLevel(adult.id, "c2", "alumno");
  await page.reload();
  await page.getByText("¿Te animas con un clásico? Elige un fragmento").click();
  await page.getByRole("button", { name: "Pride and Prejudice" }).click();
  await expect(fragment(page)).toHaveValue(CLASSICS[0].text);
  await expect(fragment(page)).toBeFocused();
  await expect(page.getByRole("radio", { name: "Un libro" })).toBeChecked();
});

test("un niño sin el permiso nuevo ve un ejemplo; su tutor ve su cajón", async ({ page }) => {
  const admin = await createTestAdmin();
  const kid = await createTestStudent({
    mustChangePassword: false,
    ageBand: "10_13",
    guardianId: admin.id,
    consentVersion: "2026-12-v6",
  });
  await grantTestConsent(kid.id, admin.id, "ia", "2026-12-v6");
  await login(page, kid.username, kid.password);
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/descifra");
  await expect(page.getByText("tiene que dar el permiso 3 con el texto nuevo")).toBeVisible();
  await expect(fragment(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Ver la explicación de ejemplo" }).click();
  await expect(page.getByRole("heading", { name: "Explicación de ejemplo" })).toBeFocused();
  await expect(page.getByText("Ejemplo de demostración")).toBeVisible();
  await expect(page.getByRole("region", { name: "Expresiones" }).getByRole("heading", { level: 3 })).toHaveText([
    "the long way home",
    "found my feet",
    "No hard feelings",
  ]);
  await page.getByRole("button", { name: "Guardar en mi cajón: found my feet" }).click();
  await expect(page.getByText("En tu cajón", { exact: true })).toBeFocused();
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalScroll(page);
    await capture(page, `123-ejemplo-${width}`);
  }
  expect(await openaiRequests()).toHaveLength(0);
  expect(await getPracticeDays(kid.id)).toHaveLength(0);

  // Lo que ya está en el cajón sale guardado al volver.
  await page.reload();
  await page.getByRole("button", { name: "Ver la explicación de ejemplo" }).click();
  await expect(page.getByRole("button", { name: "Guardar en mi cajón: found my feet" })).toHaveCount(0);

  const tutor = await page.context().browser()!.newPage();
  await login(tutor, admin.username, admin.password);
  await expect(tutor.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await tutor.goto(`/admin/cuentas/${kid.id}`);
  await tutor.getByRole("link", { name: "Ver su cajón" }).click();
  await expect(tutor.getByRole("heading", { level: 1, name: `Cajón de ${kid.username}` })).toBeVisible();
  await expect(tutor.getByRole("heading", { level: 3, name: "found my feet" })).toBeVisible();

  // Otro alumno no ve el cajón ajeno.
  const other = await createTestStudent({ mustChangePassword: false, ageBand: "18_mas" });
  await page.context().clearCookies();
  await login(page, other.username, other.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await page.goto("/descifra/cajon");
  await expect(page.getByRole("heading", { name: "Tu cajón está vacío" })).toBeVisible();
  await page.goto(`/admin/cuentas/${kid.id}/cajon`);
  await expect(page.getByText("found my feet")).toHaveCount(0);
});
