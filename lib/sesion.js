// Sesión de editor: token firmado con HMAC-SHA256 en cookie httpOnly.
// Formato del token: base64url(payload).base64url(firma).
// El payload incluye sub (usuario), iat, exp y jti (identificador aleatorio).

import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from 'node:crypto';
import bcrypt from 'bcryptjs';
import { ErrorAplicacion, ErrorNoAutenticado } from './errores.js';

export const NOMBRE_COOKIE = 'session';
export const TTL_SESION_SEGUNDOS = 30 * 24 * 60 * 60; // 30 días

export const MENSAJE_CREDENCIALES_INVALIDAS = 'Credenciales inválidas.';

function base64Url(buffer) {
  return Buffer.from(buffer).toString('base64url');
}

function obtenerSecreto(env = process.env) {
  const secreto = String(env.SESSION_SECRET ?? '');
  if (secreto.length < 32) {
    throw new ErrorAplicacion({
      status: 500,
      codigo: 'configuracion',
      mensaje: 'El servicio de sesión no está configurado.',
    });
  }
  return secreto;
}

function firmaPara(payloadCodificado, secreto) {
  return createHmac('sha256', secreto).update(payloadCodificado).digest();
}

/**
 * Firma un token de sesión.
 * @param {{ username: string, ahora?: number, ttlSegundos?: number, secreto: string }} opciones
 * @returns {string}
 */
export function firmarToken({
  username,
  ahora = Date.now(),
  ttlSegundos = TTL_SESION_SEGUNDOS,
  secreto,
}) {
  if (!secreto || secreto.length < 32) {
    throw new Error('SESSION_SECRET demasiado corto.');
  }
  const iat = Math.floor(ahora / 1000);
  const payload = {
    sub: username,
    iat,
    exp: iat + ttlSegundos,
    jti: randomBytes(16).toString('hex'),
  };
  const codificado = base64Url(JSON.stringify(payload));
  const firma = base64Url(firmaPara(codificado, secreto));
  return `${codificado}.${firma}`;
}

/**
 * Verifica un token firmado. Devuelve el payload o null si es inválido/expirado.
 * @param {string | undefined | null} token
 * @param {{ secreto: string, ahora?: number }} opciones
 * @returns {{ sub: string, iat: number, exp: number, jti: string } | null}
 */
export function verificarToken(token, { secreto, ahora = Date.now() }) {
  if (typeof token !== 'string') return null;
  const partes = token.split('.');
  if (partes.length !== 2) return null;
  const [codificado, firmaRecibida] = partes;
  if (!codificado || !firmaRecibida) return null;

  let firmaEsperada;
  let recibida;
  try {
    firmaEsperada = firmaPara(codificado, secreto);
    recibida = Buffer.from(firmaRecibida, 'base64url');
  } catch {
    return null;
  }
  if (firmaEsperada.length !== recibida.length) return null;
  if (!timingSafeEqual(firmaEsperada, recibida)) return null;

  let payload;
  try {
    payload = JSON.parse(Buffer.from(codificado, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (
    !payload ||
    typeof payload.sub !== 'string' ||
    typeof payload.exp !== 'number' ||
    typeof payload.iat !== 'number'
  ) {
    return null;
  }
  const ahoraSegundos = Math.floor(ahora / 1000);
  if (payload.exp <= ahoraSegundos) return null;
  return payload;
}

/**
 * Lee las cookies de la petición.
 * @param {{ headers?: Record<string, string | string[] | undefined> }} req
 * @returns {Record<string, string>}
 */
export function leerCookies(req) {
  const crudo = req?.headers?.cookie;
  if (typeof crudo !== 'string' || !crudo.trim()) return {};
  const cookies = {};
  for (const parte of crudo.split(';')) {
    const separador = parte.indexOf('=');
    if (separador === -1) continue;
    const nombre = parte.slice(0, separador).trim();
    const valor = parte.slice(separador + 1).trim();
    if (!nombre) continue;
    try {
      cookies[nombre] = decodeURIComponent(valor);
    } catch {
      cookies[nombre] = valor;
    }
  }
  return cookies;
}

function esPeticionSegura(req) {
  const proto = String(req?.headers?.['x-forwarded-proto'] ?? '')
    .split(',')[0]
    .trim();
  return (
    proto === 'https' ||
    Boolean(req?.socket?.encrypted) ||
    process.env.VERCEL === '1' ||
    process.env.NODE_ENV === 'production'
  );
}

/**
 * Cabecera Set-Cookie para iniciar sesión.
 * @param {string} token
 * @param {{ maxAge?: number, secure?: boolean }} [opciones]
 */
export function serializarCookieSesion(token, opciones = {}) {
  const maxAge = opciones.maxAge ?? TTL_SESION_SEGUNDOS;
  const partes = [
    `${NOMBRE_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${maxAge}`,
  ];
  if (opciones.secure) partes.push('Secure');
  return partes.join('; ');
}

/**
 * Cabecera Set-Cookie para eliminar la sesión.
 * @param {{ secure?: boolean }} [opciones]
 */
export function serializarCookieEliminada(opciones = {}) {
  const partes = [
    `${NOMBRE_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (opciones.secure) partes.push('Secure');
  return partes.join('; ');
}

/**
 * Token de sesión válido de la petición o null.
 * @param {object} req
 * @param {NodeJS.ProcessEnv} [env]
 */
export function sesionDePeticion(req, env = process.env) {
  const secreto = String(env.SESSION_SECRET ?? '');
  if (secreto.length < 32) return null;
  const cookies = leerCookies(req);
  return verificarToken(cookies[NOMBRE_COOKIE], { secreto });
}

/**
 * Exige una sesión válida y devuelve el payload; lanza 401 si no.
 * @param {object} req
 * @param {NodeJS.ProcessEnv} [env]
 */
export function requireAuth(req, env = process.env) {
  const sesion = sesionDePeticion(req, env);
  if (!sesion) throw new ErrorNoAutenticado();
  return sesion;
}

/**
 * Nombre configurado del usuario administrador.
 * @param {NodeJS.ProcessEnv} [env]
 */
export function usuarioAdmin(env = process.env) {
  return String(env.ADMIN_USER ?? '').trim() || 'admin';
}

function esHashBcrypt(hash) {
  return /^\$2[aby]\$\d{2}\$/.test(hash);
}

function esHashSha256Legado(hash) {
  return /^[a-f0-9]{64}$/i.test(hash);
}

async function compararPassword(password, hash) {
  if (esHashBcrypt(hash)) {
    try {
      return await bcrypt.compare(password, hash);
    } catch {
      return false;
    }
  }
  if (esHashSha256Legado(hash)) {
    // Compatibilidad temporal con instalaciones anteriores; migrar a bcrypt.
    const esperado = Buffer.from(hash.toLowerCase(), 'hex');
    const obtenido = createHash('sha256').update(password, 'utf8').digest();
    return (
      esperado.length === obtenido.length && timingSafeEqual(esperado, obtenido)
    );
  }
  return false;
}

/**
 * Verifica usuario y contraseña contra las variables de entorno.
 * Ejecuta siempre una comparación para no filtrar si el usuario existe.
 * @param {unknown} username
 * @param {unknown} password
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {Promise<boolean>}
 */
export async function verificarCredenciales(
  username,
  password,
  env = process.env,
) {
  const usuarioEsperado = usuarioAdmin(env);
  const hash = String(env.ADMIN_PASSWORD_HASH ?? '').trim();
  const usuario = typeof username === 'string' ? username.trim() : '';
  const clave = typeof password === 'string' ? password : '';

  let passwordOk = false;
  if (hash) {
    passwordOk = await compararPassword(clave, hash);
  } else {
    // Comparación de relleno para mantener un coste mínimo constante.
    try {
      await bcrypt.compare(
        clave || 'relleno',
        '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin',
      );
    } catch {
      // Un hash de relleno inválido no debe romper la respuesta 401.
    }
  }

  const a = Buffer.from(usuario, 'utf8');
  const b = Buffer.from(usuarioEsperado, 'utf8');
  const usuarioOk =
    a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
  return usuarioOk && passwordOk;
}

/**
 * Crea la cookie de sesión para un usuario verificado.
 * @param {object} req
 * @param {string} username
 * @param {NodeJS.ProcessEnv} [env]
 */
export function crearCookieDeSesion(req, username, env = process.env) {
  const secreto = obtenerSecreto(env);
  const token = firmarToken({ username, secreto });
  return serializarCookieSesion(token, { secure: esPeticionSegura(req) });
}

/**
 * Cookie de cierre de sesión.
 * @param {object} req
 */
export function crearCookieDeCierre(req) {
  return serializarCookieEliminada({ secure: esPeticionSegura(req) });
}

/**
 * Indica si el hash configurado usa bcrypt (recomendado) o SHA-256 legado.
 * @param {NodeJS.ProcessEnv} [env]
 */
export function tipoHashConfigurado(env = process.env) {
  const hash = String(env.ADMIN_PASSWORD_HASH ?? '').trim();
  if (esHashBcrypt(hash)) return 'bcrypt';
  if (esHashSha256Legado(hash)) return 'sha256-legado';
  return 'ninguno';
}
