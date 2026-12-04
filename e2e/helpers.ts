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

export async function deleteTestAccounts() {
  for (const id of created.splice(0)) await admin.auth.admin.deleteUser(id);
}
