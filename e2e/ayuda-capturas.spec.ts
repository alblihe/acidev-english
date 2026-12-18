import { createClient } from "@supabase/supabase-js";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { CONSENT_VERSION } from "../src/lib/consent";
import { activityOf, PATHS } from "../src/lib/journey/content";
import {
  createTestAdmin,
  createTestStudent,
  deleteTestAccounts,
  login,
  setArcadeTokens,
  setPracticeDay,
  setPracticeWeek,
  skipGreeting,
} from "./helpers";

/**
 * Capturas de la página de ayuda (/ayuda). No es una prueba: solo se ejecuta con
 * AYUDA_CAPTURAS=1 y guarda las imágenes en public/ayuda. Usa cuentas inventadas
 * en la base de datos local, que se borran al terminar.
 *
 *   AYUDA_CAPTURAS=1 E2E_PORT=3100 npx playwright test ayuda-capturas
 */
test.skip(!process.env.AYUDA_CAPTURAS, "Solo para preparar las capturas de la ayuda.");
test.use({ colorScheme: "dark", viewport: { width: 1280, height: 760 } });
test.setTimeout(300_000);
test.afterAll(deleteTestAccounts);

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});
const DIR = "public/ayuda";

/** Nombre que se ve en las capturas, en vez del de prueba. */
async function rename(id: string, username: string) {
  const { error } = await admin.from("profiles").update({ username }).eq("id", id);
  if (error) throw error;
}

/** Cierra los premios: su botón se activa a los tres segundos. */
async function closePrizes(page: Page) {
  await page.waitForTimeout(600);
  while (await page.getByRole("dialog").count()) {
    const button = page.getByRole("button", { name: /^(Next prize|Continue)$/ }).first();
    await expect(button).toBeEnabled({ timeout: 6000 });
    await button.click();
    await page.waitForTimeout(400);
  }
}

/** La zona de contenido, sin el menú. Con «target», empieza en ese bloque. */
async function shot(page: Page, name: string, target?: Locator) {
  await page.waitForLoadState("networkidle");
  await closePrizes(page);
  if (target) {
    await target.scrollIntoViewIfNeeded();
    // Debajo del reloj de práctica, que se queda fijo arriba.
    await page.evaluate((top) => window.scrollBy(0, top - 110), (await target.boundingBox())!.y);
  } else {
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await page.waitForTimeout(500);
  const main = (await page.locator("main").boundingBox())!;
  await page.screenshot({
    path: `${DIR}/${name}.jpg`,
    type: "jpeg",
    quality: 80,
    clip: { x: main.x, y: 0, width: Math.min(main.width, 1032), height: 720 },
  });
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
}

test("capturas de la ayuda", async ({ page, browser }) => {
  // Acceso, sin sesión: la pantalla entera.
  await page.goto("/acceso");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `${DIR}/acceso.jpg`, type: "jpeg", quality: 80 });

  // Un tutor y tres alumnos inventados.
  const tutor = await createTestAdmin();
  const alex = await createTestStudent({
    mustChangePassword: false,
    ageBand: "10_13",
    guardianId: tutor.id,
    consentVersion: CONSENT_VERSION,
    arcade: true,
  });
  const sara = await createTestStudent({ mustChangePassword: false, ageBand: "14_17" });
  const leo = await createTestStudent({
    mustChangePassword: true,
    ageBand: "6_9",
    onboarded: false,
    guardianId: tutor.id,
    consentVersion: CONSENT_VERSION,
  });
  await admin.from("profiles").update({ avatar: 6, english_level: "a1_a2", weekly_goal: 3 }).eq("id", alex.id);
  await admin.from("profiles").update({ avatar: 26 }).eq("id", sara.id);
  await setArcadeTokens(alex.id, 2);
  for (const [days, seconds, messages, rounds] of [
    [0, 900, 6, 2],
    [1, 600, 0, 3],
    [3, 1200, 10, 1],
    [5, 480, 0, 2],
  ])
    await setPracticeDay(alex.id, daysAgo(days), { seconds, messages, rounds });
  await setPracticeWeek(alex.id, 1);
  await setPracticeWeek(alex.id, 2);
  // Paradas superadas, como las guarda la app: retos por nivel, escenas y juegos.
  const SOURCES: Record<string, string> = { Retos: "nivel", Escena: "escena", Bromas: "juego", Juego: "juego" };
  const done = PATHS.a1_a2
    .flat()
    .map(activityOf)
    .filter(({ kind }) => kind in SOURCES)
    .slice(0, 9);
  const { error } = await admin.from("exercise_sets").insert(
    done.map(({ slug, kind, title }, i) => {
      // Lo que tiene cada ronda: retos por nivel 8, escena 4, bromas 3, ordenar 5 y parejas 6.
      const total =
        kind === "Retos" ? 8 : kind === "Escena" ? 4 : kind === "Bromas" ? 3 : slug.startsWith("ordena") ? 5 : 6;
      return {
        user_id: alex.id,
        source: SOURCES[kind],
        scene: slug,
        topic: title,
        provider: "app",
        total,
        answered: total,
        correct: total === 8 && i % 2 ? 7 : total,
        completed_at: new Date(Date.now() - (9 - i) * 3_600_000).toISOString(),
      };
    }),
  );
  if (error) throw error;

  // Alumno.
  await skipGreeting(page);
  await login(page, alex.username, alex.password);
  await expect(page.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await rename(alex.id, "alex");
  await rename(sara.id, "sara");
  await rename(leo.id, "leo");
  await page.reload();
  await shot(page, "inicio");

  await page.goto("/mapa");
  await shot(page, "mapa");

  await page.goto("/conversaciones");
  await page.getByRole("button", { name: "Mis aficiones" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Mis aficiones" })).toBeVisible();
  await page.getByRole("textbox").first().fill("I like playing football with my friends.");
  await page.getByRole("button", { name: "Enviar" }).click();
  await expect(page.getByRole("list", { name: "Mensajes de la conversación" }).getByRole("listitem")).toHaveCount(3);
  await shot(page, "conversacion", page.getByText("Tu tutor puede leer esta conversación"));

  await page.goto("/practicar");
  await shot(page, "practicar");

  await page.goto("/expresiones/hot-chocolate");
  await shot(page, "expresiones");

  await page.goto("/listening/listening-saturday-plans");
  await shot(page, "listening");

  await page.goto("/writing/writing-invitation");
  await page
    .getByRole("textbox", { name: "Tu texto, en inglés" })
    .fill(
      "Hi Sam! I'm having a party on Saturday at 5 o'clock at my house. We are going to eat pizza and play games. Can you come?",
    );
  await shot(page, "writing", page.getByRole("textbox", { name: "Tu texto, en inglés" }));

  await page.goto("/descifra");
  await page.getByRole("button", { name: "Ver la explicación de ejemplo" }).click();
  await shot(page, "descifra", page.locator("#expresiones"));

  await page.goto("/canciones/cancion-my-bonnie");
  await shot(page, "canciones");

  await page.goto("/juegos");
  await shot(page, "juegos");

  await page.goto("/progreso");
  await shot(page, "progreso");

  await page.goto("/vitrina");
  await shot(page, "vitrina");

  await page.goto("/arcade");
  await shot(page, "arcade");

  await page.goto("/ajustes");
  await shot(page, "ajustes");

  // Tutor.
  const context = await browser.newContext({ colorScheme: "dark", viewport: { width: 1280, height: 760 } });
  const tutorPage = await context.newPage();
  await skipGreeting(tutorPage);
  await login(tutorPage, tutor.username, tutor.password);
  await expect(tutorPage.getByRole("heading", { level: 1, name: /Hola/ })).toBeVisible();
  await tutorPage.goto("/admin");
  // En la base de datos local puede haber otras cuentas de prueba: en la captura, solo las inventadas para la ayuda.
  const shown = ["alex", "sara", "leo"];
  await expect(tutorPage.getByRole("link", { name: "sara", exact: true })).toBeVisible();
  await tutorPage.waitForLoadState("networkidle");
  await tutorPage.evaluate((names) => {
    const rows = [...document.querySelectorAll("main tbody tr")];
    for (const row of rows) if (!names.includes(row.querySelector("a")?.textContent?.trim() ?? "")) row.remove();
  }, shown);
  await tutorPage
    .getByText(/^\d+$/)
    .first()
    .evaluate((badge, total) => (badge.textContent = String(total)), shown.length);
  await expect(tutorPage.locator("main tbody tr")).toHaveCount(shown.length);
  await shot(tutorPage, "admin");
  await tutorPage.goto("/admin/cuentas/nueva");
  await shot(tutorPage, "admin-nueva");
  await tutorPage.goto(`/admin/cuentas/${alex.id}`);
  await shot(tutorPage, "admin-ficha");
  await shot(tutorPage, "admin-permisos", tutorPage.getByRole("heading", { name: "Permisos del tutor" }));
  await tutorPage.getByRole("button", { name: "Apagar el Arcade" }).click();
  await shot(tutorPage, "admin-acciones", tutorPage.getByRole("heading", { name: "Acciones de la cuenta" }));
  await tutorPage.goto("/admin/uso");
  await shot(tutorPage, "admin-uso");
  await context.close();
});
