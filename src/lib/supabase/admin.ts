import "server-only";

import { createClient } from "@supabase/supabase-js";

import { publicEnv, requiredEnv } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Cliente con la clave secreta. Se salta RLS.
 *
 * Solo se usa en Server Actions que ya han comprobado que quien llama es
 * administrador (ver requireAdmin en src/lib/auth/session.ts), y para marcar
 * el cambio de contraseña de la propia persona.
 */
export function createAdminClient() {
  const secretKey = requiredEnv("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY);

  return createClient<Database>(publicEnv.supabaseUrl, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
