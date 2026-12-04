// Crea la cuenta del administrador. Se ejecuta una vez por entorno:
//
//   npm run admin:create -- --email tu@correo.es --usuario admin
//
// La contraseña se pide por teclado sin mostrarse y no se guarda en ningún
// archivo. Supabase Auth guarda solo su hash.

import { createClient } from "@supabase/supabase-js";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    usuario: { type: "string" },
  },
});

const email = values.email?.trim().toLowerCase();
const username = values.usuario?.trim().toLowerCase();

if (!email || !username) {
  console.error("Uso: npm run admin:create -- --email tu@correo.es --usuario admin");
  process.exit(1);
}
if (!/^[a-z0-9_]{3,20}$/.test(username)) {
  console.error("El usuario debe tener de 3 a 20 caracteres: minúsculas sin tilde, números o _.");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;
if (!url || !secretKey) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY en .env.local.");
  process.exit(1);
}

/** Pide un texto sin mostrar lo que se escribe. */
function askHidden(question) {
  return new Promise((resolve, reject) => {
    const { stdin, stdout } = process;
    if (!stdin.isTTY) {
      reject(new Error("Ejecuta el script en una terminal interactiva."));
      return;
    }
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    let value = "";
    const onData = (char) => {
      if (char === "\u0003") {
        stdout.write("\n");
        process.exit(130);
      } else if (char === "\r" || char === "\n" || char === "\u0004") {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.off("data", onData);
        stdout.write("\n");
        resolve(value);
      } else if (char === "\u007f" || char === "\b") {
        value = value.slice(0, -1);
      } else {
        value += char;
      }
    };
    stdin.on("data", onData);
  });
}

const password = await askHidden("Contraseña del administrador (mín. 10, letras y números): ");
const repeated = await askHidden("Repítela: ");
if (password !== repeated) {
  console.error("Las contraseñas no coinciden.");
  process.exit(1);
}

const supabase = createClient(url, secretKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: created, error: createError } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});
if (createError) {
  console.error(`Supabase no ha creado la cuenta: ${createError.message}`);
  process.exit(1);
}

const userId = created.user.id;
const { error: profileError } = await supabase.rpc("admin_create_profile", {
  p_user_id: userId,
  p_username: username,
  p_role: "admin",
  p_age_band: "18_mas",
  p_granted_by: null,
  p_consent_text_version: null,
});

if (profileError) {
  await supabase.auth.admin.deleteUser(userId);
  console.error(`No se ha podido crear el perfil; se ha deshecho la cuenta: ${profileError.message}`);
  process.exit(1);
}

// La contraseña la ha elegido la propia persona: no hace falta cambiarla.
await supabase.from("profiles").update({ must_change_password: false }).eq("id", userId);

console.log(`Administrador «${username}» creado. Entra con tu correo: ${email}`);
