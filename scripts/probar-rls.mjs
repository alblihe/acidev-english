// Comprueba las reglas RLS contra la base de datos LOCAL.
//
//   npm run test:rls
//
// Crea cuentas de prueba (marcadas con el prefijo "prueba_"), comprueba qué
// puede leer y escribir cada rol y las borra al terminar.

import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const domain = process.env.ACCOUNT_EMAIL_DOMAIN;

if (!url || !publishableKey || !secretKey || !domain) {
  console.error("Faltan variables en .env.local.");
  process.exit(1);
}
if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url)) {
  console.error("Este script solo se ejecuta contra Supabase en local.");
  process.exit(1);
}

const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, secretKey, options);
const suffix = randomBytes(3).toString("hex");
const password = `Prueba${randomBytes(6).toString("hex")}1`;
const created = [];
let failures = 0;

function check(description, condition) {
  console.log(`${condition ? "OK   " : "FALLO"} ${description}`);
  if (!condition) failures += 1;
}

async function createAccount(username, role, ageBand, grantedBy) {
  const email = `${username}@${domain}`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  created.push(data.user.id);
  const { error: rpcError } = await admin.rpc("admin_create_profile", {
    p_user_id: data.user.id,
    p_username: username,
    p_role: role,
    p_age_band: ageBand,
    p_granted_by: grantedBy,
    p_consent_text_version: grantedBy ? "prueba" : null,
  });
  if (rpcError) throw rpcError;
  return { id: data.user.id, email };
}

async function signedIn(email) {
  const client = createClient(url, publishableKey, options);
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return client;
}

try {
  const adminAccount = await createAccount(`prueba_adm_${suffix}`, "admin", "18_mas", null);
  const kid = await createAccount(`prueba_nino_${suffix}`, "alumno", "10_13", adminAccount.id);
  const teen = await createAccount(`prueba_teen_${suffix}`, "alumno", "14_17", null);
  const testIds = [adminAccount.id, kid.id, teen.id];

  // Menor de 14 sin consentimiento: la base de datos lo rechaza.
  const { data: noConsentUser } = await admin.auth.admin.createUser({
    email: `prueba_sin_${suffix}@${domain}`,
    password,
    email_confirm: true,
  });
  created.push(noConsentUser.user.id);
  const { error: noConsentError } = await admin.rpc("admin_create_profile", {
    p_user_id: noConsentUser.user.id,
    p_username: `prueba_sin_${suffix}`,
    p_role: "alumno",
    p_age_band: "6_9",
    p_granted_by: null,
    p_consent_text_version: null,
  });
  check("un menor de 14 sin consentimiento no se puede crear", Boolean(noConsentError));

  // Sin sesión.
  const anon = createClient(url, publishableKey, options);
  const { data: anonRows } = await anon.from("profiles").select("id");
  check("sin sesión no se ve ningún perfil", (anonRows ?? []).length === 0);

  // Alumno.
  const kidClient = await signedIn(kid.email);
  const { data: kidRows } = await kidClient.from("profiles").select("id").in("id", testIds);
  check("un alumno solo ve su perfil", kidRows?.length === 1 && kidRows[0].id === kid.id);

  const { data: kidConsents } = await kidClient.from("guardian_consents").select("id");
  check("un alumno no ve consentimientos", (kidConsents ?? []).length === 0);

  const { error: roleError } = await kidClient
    .from("profiles")
    .update({ role: "admin" })
    .eq("id", kid.id);
  const { data: kidAfter } = await admin.from("profiles").select("role").eq("id", kid.id).single();
  check("un alumno no puede hacerse administrador", Boolean(roleError) && kidAfter.role === "alumno");

  const { error: flagError } = await kidClient
    .from("profiles")
    .update({ must_change_password: false })
    .eq("id", kid.id);
  check("un alumno no puede saltarse el cambio de contraseña", Boolean(flagError));

  const { error: rpcByUser } = await kidClient.rpc("admin_create_profile", {
    p_user_id: kid.id,
    p_username: "x_x_x",
    p_role: "admin",
    p_age_band: "18_mas",
    p_granted_by: null,
    p_consent_text_version: null,
  });
  check("un alumno no puede llamar a admin_create_profile", Boolean(rpcByUser));

  // Administrador.
  const adminClient = await signedIn(adminAccount.email);
  const { data: adminRows } = await adminClient.from("profiles").select("id").in("id", testIds);
  check("el administrador ve todos los perfiles", adminRows?.length === 3);

  const { data: adminConsents } = await adminClient
    .from("guardian_consents")
    .select("student_id")
    .eq("student_id", kid.id);
  check("el administrador ve el consentimiento del menor", adminConsents?.length === 1);

  const { error: adminWrite } = await adminClient
    .from("profiles")
    .update({ active: false })
    .eq("id", teen.id);
  check("ni el administrador escribe directamente desde el navegador", Boolean(adminWrite));

  // Administrador desactivado: deja de ver a los demás.
  await admin.from("profiles").update({ active: false }).eq("id", adminAccount.id);
  const { data: inactiveRows } = await adminClient.from("profiles").select("id").in("id", testIds);
  check("un administrador desactivado solo ve su perfil", inactiveRows?.length === 1);
} catch (error) {
  console.error("Error inesperado:", error.message ?? error);
  failures += 1;
} finally {
  // Primero los alumnos: el consentimiento impide borrar antes al administrador que lo dio.
  for (const id of [...created].reverse()) await admin.auth.admin.deleteUser(id);
  console.log(`\nCuentas de prueba borradas: ${created.length}`);
}

if (failures > 0) {
  console.error(`${failures} comprobación(es) fallida(s).`);
  process.exit(1);
}
console.log("Todas las comprobaciones de RLS han pasado.");
