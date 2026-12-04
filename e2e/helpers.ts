import type { Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

import type { Database } from "../src/lib/supabase/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const secretKey = process.env.SUPABASE_SECRET_KEY!;
const domain = process.env.ACCOUNT_EMAIL_DOMAIN!;

if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url ?? "")) {
  throw new Error("Las pruebas e2e solo se ejecutan contra Supabase en local.");
}

const admin = createClient<Database>(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export type TestAccount = { id: string; username: string; password: string };

const created: string[] = [];

/** Crea una cuenta de alumno de prueba con una contraseña temporal. */
export async function createTestStudent(
  options: { active?: boolean; mustChangePassword?: boolean } = {},
): Promise<TestAccount> {
  const username = `prueba_e2e_${randomBytes(3).toString("hex")}`;
  const password = `Temporal${randomBytes(4).toString("hex")}7`;

  const { data, error } = await admin.auth.admin.createUser({
    email: `${username}@${domain}`,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  created.push(data.user.id);

  const { error: rpcError } = await admin.rpc("admin_create_profile", {
    p_user_id: data.user.id,
    p_username: username,
    p_role: "alumno",
    p_age_band: "14_17",
  });
  if (rpcError) throw rpcError;

  await admin
    .from("profiles")
    .update({
      active: options.active ?? true,
      must_change_password: options.mustChangePassword ?? true,
    })
    .eq("id", data.user.id);

  return { id: data.user.id, username, password };
}

/** Crea un administrador de prueba (entra con su usuario, como un alumno). */
export async function createTestAdmin(): Promise<TestAccount> {
  const username = `prueba_e2e_adm_${randomBytes(2).toString("hex")}`;
  const password = `Admin${randomBytes(4).toString("hex")}7x`;

  const { data, error } = await admin.auth.admin.createUser({
    email: `${username}@${domain}`,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  created.push(data.user.id);

  const { error: rpcError } = await admin.rpc("admin_create_profile", {
    p_user_id: data.user.id,
    p_username: username,
    p_role: "admin",
    p_age_band: "18_mas",
  });
  if (rpcError) throw rpcError;
  await admin.from("profiles").update({ must_change_password: false }).eq("id", data.user.id);

  return { id: data.user.id, username, password };
}

/** Nombre de usuario de prueba nuevo, para cuentas que crea el propio panel. */
export function testUsername(prefix = "prueba_e2e_") {
  return `${prefix}${randomBytes(3).toString("hex")}`;
}

export async function getProfileByUsername(username: string) {
  const { data } = await admin.from("profiles").select("*").eq("username", username).maybeSingle();
  return data;
}

export async function login(page: Page, username: string, password: string) {
  await page.goto("/acceso");
  await page.getByLabel("Usuario").fill(username);
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
}

/** Borra las cuentas creadas por las pruebas, también las creadas desde el panel. */
export async function deleteTestAccounts() {
  const { data } = await admin
    .from("profiles")
    .select("id, role")
    .like("username", "prueba\\_e2e\\_%");
  const rows = data ?? [];
  const admins = new Set(rows.filter((row) => row.role === "admin").map((row) => row.id));
  const ids = [...new Set([...created.splice(0), ...rows.map((row) => row.id)])];
  // Primero los alumnos: el consentimiento impide borrar antes al administrador que lo dio.
  ids.sort((a, b) => Number(admins.has(a)) - Number(admins.has(b)));
  for (const id of ids) {
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) throw new Error(`No se ha podido borrar la cuenta de prueba ${id}: ${error.message}`);
  }
}
