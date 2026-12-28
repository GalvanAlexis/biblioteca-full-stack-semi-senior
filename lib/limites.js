// Limitación de intentos por IP usando el KV compartido (login y endpoints
// públicos). El contador vive en `bib:rl:<clave>:<ip>` con TTL en segundos.

import { ErrorLimite } from './errores.js';

/**
 * IP del cliente según las cabeceras del proxy (Vercel) o el socket local.
 * @param {any} req
 * @returns {string}
 */
export function obtenerIp(req) {
  const reenviada = req?.headers?.['x-forwarded-for'];
  if (typeof reenviada === 'string' && reenviada.trim()) {
    return reenviada.split(',')[0].trim();
  }
  const real = req?.headers?.['x-real-ip'];
  if (typeof real === 'string' && real.trim()) return real.trim();
  const socket = req?.socket?.remoteAddress;
  return typeof socket === 'string' && socket ? socket : 'desconocida';
}

/**
 * Incrementa el contador de la IP y lanza 429 si supera el máximo.
 * Devuelve la clave usada para poder reiniciarla en caso de éxito.
 * @param {{ kv: { incr: (clave: string, ttl: number) => Promise<number> } }} db
 * @param {any} req
 * @param {{ clave: string, maximo: number, ventanaSegundos: number, mensaje: string }} opciones
 */
export async function limitarPeticiones(db, req, opciones) {
  const { clave, maximo, ventanaSegundos, mensaje } = opciones;
  const ip = obtenerIp(req);
  const claveCompleta = `bib:rl:${clave}:${ip}`;
  const cuenta = await db.kv.incr(claveCompleta, ventanaSegundos);
  if (cuenta > maximo) {
    throw new ErrorLimite(mensaje, {
      'Retry-After': String(ventanaSegundos),
    });
  }
  return { clave: claveCompleta, ip, cuenta };
}
