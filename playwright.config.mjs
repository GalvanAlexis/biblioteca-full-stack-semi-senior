// Configuración de Playwright para los flujos E2E (ISS-070) y las
// comprobaciones de accesibilidad (ISS-073) y rendimiento (ISS-074).
// El servidor usa un contenido fixture con dos libros para poder probar la
// navegación entre libros sin depender del contenido real de content/.

import { defineConfig, devices } from '@playwright/test';

const PUERTO = 4178;
const URL_BASE = `http://127.0.0.1:${PUERTO}`;

// Credenciales y secreto exclusivos para la ejecución E2E (nunca de producción).
const ADMIN_USER = 'admin';
// Hash bcrypt de la contraseña de prueba con coste 10.
const ADMIN_PASSWORD_HASH =
  '$2b$10$qv.X2VIQhBx/0S/gRNMnRetPDyqgWzbLDxBmYwII2znVpBHOiEHAy';
const SESSION_SECRET = 'secreto-e2e-de-al-menos-32-caracteres-0123456789';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }]]
    : [['list']],
  use: {
    baseURL: URL_BASE,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'mobile',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 405, height: 720 },
        hasTouch: true,
        isMobile: true,
        deviceScaleFactor: 2,
      },
    },
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        hasTouch: false,
        isMobile: false,
      },
    },
  ],
  webServer: {
    command: 'node scripts/build.mjs && node scripts/serve.mjs',
    url: URL_BASE,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      PORT: String(PUERTO),
      ADMIN_USER,
      ADMIN_PASSWORD_HASH,
      SESSION_SECRET,
      BIBLIOTECA_KV_MEMORIA: '1',
      BIBLIOTECA_CONTENIDO_DIR: 'tests/e2e/fixtures/contenido',
      NODE_ENV: 'test',
    },
  },
  globalTeardown: './tests/e2e/global-teardown.mjs',
});
