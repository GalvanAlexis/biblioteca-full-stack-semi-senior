// Sesión de editor en el MVP estático.
// La comprobación se hace en el cliente contra el hash SHA-256 inyectado en el
// build (public/js/config.js). Es una puerta de demostración para la interfaz:
// la autenticación real con sesión firmada en servidor llega con /api/auth.

import { CONFIG } from './config.js';

const CLAVE_SESION = 'biblioteca:editor';
const PATRON_HASH = /^[a-f0-9]{64}$/;

/**
 * @returns {boolean}
 */
export function esEditor() {
  try {
    return window.sessionStorage.getItem(CLAVE_SESION) === '1';
  } catch {
    return false;
  }
}

/**
 * @param {string} texto
 * @returns {Promise<string>} SHA-256 en hexadecimal minúscula.
 */
async function sha256Hex(texto) {
  const bytes = new TextEncoder().encode(texto);
  const buffer = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Comparación en tiempo constante para cadenas de igual longitud.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
function igualdadTiempoConstante(a, b) {
  if (a.length !== b.length) return false;
  let diferencia = 0;
  for (let i = 0; i < a.length; i += 1) {
    diferencia |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diferencia === 0;
}

/**
 * Intenta iniciar la sesión de editor.
 * @param {string} contrasena
 * @returns {Promise<{ ok: true } | { ok: false, mensaje: string }>}
 */
export async function iniciarSesion(contrasena) {
  const esperado = String(CONFIG?.adminPasswordHash ?? '').toLowerCase();

  if (!PATRON_HASH.test(esperado)) {
    return {
      ok: false,
      mensaje: 'El modo editor no está configurado en esta compilación.',
    };
  }

  if (!window.crypto?.subtle) {
    return {
      ok: false,
      mensaje: 'El navegador no permite validar la sesión en este contexto.',
    };
  }

  try {
    const obtenido = await sha256Hex(contrasena);
    if (!igualdadTiempoConstante(obtenido, esperado)) {
      return {
        ok: false,
        mensaje: 'Contraseña incorrecta. Inténtalo de nuevo.',
      };
    }
    window.sessionStorage.setItem(CLAVE_SESION, '1');
    return { ok: true };
  } catch {
    return {
      ok: false,
      mensaje: 'No se pudo validar la sesión. Inténtalo de nuevo.',
    };
  }
}

export function cerrarSesion() {
  try {
    window.sessionStorage.removeItem(CLAVE_SESION);
  } catch {
    // Sin almacenamiento de sesión no hay nada que limpiar.
  }
}
