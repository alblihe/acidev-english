import { defineConfig, devices } from "@playwright/test";

// Las pruebas usan la base de datos LOCAL y crean cuentas "prueba_e2e_*"
// que borran al terminar. Ver e2e/helpers.ts.
process.loadEnvFile(".env.local");

// E2E_PORT permite probar sin parar el servidor de desarrollo del puerto 3000.
const port = process.env.E2E_PORT ?? "3000";
const baseURL = `http://localhost:${port}`;

// Azure falso para la voz natural: las pruebas nunca usan la clave real.
const azurePort = Number(port) + 99;
const azureUrl = `http://localhost:${azurePort}`;
process.env.AZURE_SPEECH_TEST_URL = azureUrl;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL,
    locale: "es-ES",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    // Usa el Edge instalado en el equipo: no descarga navegadores.
    { name: "edge", use: { ...devices["Desktop Edge"], channel: "msedge" } },
  ],
  webServer: [
    { command: `node e2e/azure-falso.mjs ${azurePort}`, url: azureUrl, reuseExistingServer: true },
    {
      command: `npm run build && npm run start -- --port ${port}`,
      url: `${baseURL}/acceso`,
      reuseExistingServer: true,
      timeout: 180_000,
      env: {
        AZURE_SPEECH_KEY: "clave-de-prueba",
        AZURE_SPEECH_REGION: "westeurope",
        AZURE_SPEECH_TEST_URL: azureUrl,
      },
    },
  ],
});
