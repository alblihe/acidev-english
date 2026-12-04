import { defineConfig, devices } from "@playwright/test";

// Las pruebas usan la base de datos LOCAL y crean cuentas "prueba_e2e_*"
// que borran al terminar. Ver e2e/helpers.ts.
process.loadEnvFile(".env.local");

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    locale: "es-ES",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    // Usa el Edge instalado en el equipo: no descarga navegadores.
    { name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } },
  ],
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000/acceso",
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
