// Restaura public/content con el contenido real después de los E2E, que
// construyen con el directorio fixture (BIBLIOTECA_CONTENIDO_DIR).

import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export default async function globalTeardown() {
  const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  const env = { ...process.env };
  delete env.BIBLIOTECA_CONTENIDO_DIR;
  try {
    execFileSync(process.execPath, [join(raiz, 'scripts', 'build.mjs')], {
      cwd: raiz,
      env,
      stdio: 'ignore',
    });
  } catch (error) {
    console.warn(
      '[e2e] No se pudo reconstruir public/content con el contenido real:',
      error?.message ?? error,
    );
  }
}
