// Carga de variables de entorno desde .env sin sobrescribir las que ya
// existen en el proceso (útil para servidor local y tests de Playwright).

import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

/**
 * @param {string} ruta
 * @param {NodeJS.ProcessEnv} [destino]
 */
export function cargarEnvArchivo(ruta, destino = process.env) {
  if (!existsSync(ruta)) return;
  let valores;
  try {
    valores = parseEnv(readFileSync(ruta, 'utf8'));
  } catch {
    return;
  }
  for (const [clave, valor] of Object.entries(valores)) {
    if (destino[clave] === undefined) destino[clave] = valor;
  }
}
