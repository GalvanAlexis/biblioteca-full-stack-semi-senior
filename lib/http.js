// Utilidades HTTP para los handlers serverless y el servidor local.

import { ErrorAplicacion, ErrorValidacion } from './errores.js';

const LIMITE_CUERPO_BYTES = 64 * 1024;

/**
 * @param {import('node:http').ServerResponse | any} res
 */
export function aplicarCabecerasApi(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
}

/**
 * @param {any} res
 * @param {number} status
 * @param {unknown} cuerpo
 * @param {Record<string, string | string[]>} [headers]
 */
export function enviarJson(res, status, cuerpo, headers = {}) {
  aplicarCabecerasApi(res);
  res.statusCode = status;
  for (const [nombre, valor] of Object.entries(headers)) {
    res.setHeader(nombre, valor);
  }
  const texto = JSON.stringify(cuerpo);
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Length', Buffer.byteLength(texto));
  res.end(texto);
}

/**
 * @param {any} res
 * @param {number} [status]
 * @param {Record<string, string | string[]>} [headers]
 */
export function enviarSinContenido(res, status = 204, headers = {}) {
  aplicarCabecerasApi(res);
  res.statusCode = status;
  for (const [nombre, valor] of Object.entries(headers)) {
    res.setHeader(nombre, valor);
  }
  res.end();
}

/**
 * Lee y parsea el cuerpo JSON de la petición con límite de tamaño.
 * @param {any} req
 * @returns {Promise<unknown>}
 */
export async function leerCuerpoJson(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      return req.body;
    }
    const texto = Buffer.isBuffer(req.body)
      ? req.body.toString('utf8')
      : String(req.body);
    try {
      return texto.length ? JSON.parse(texto) : {};
    } catch {
      throw new ErrorValidacion('El cuerpo de la petición no es JSON válido.');
    }
  }

  const partes = [];
  let total = 0;
  try {
    for await (const parte of req) {
      const buffer = Buffer.isBuffer(parte) ? parte : Buffer.from(parte);
      total += buffer.length;
      if (total > LIMITE_CUERPO_BYTES) {
        throw new ErrorAplicacion({
          status: 413,
          codigo: 'cuerpo_demasiado_grande',
          mensaje: 'El cuerpo de la petición es demasiado grande.',
        });
      }
      partes.push(buffer);
    }
  } catch (error) {
    if (error instanceof ErrorAplicacion) throw error;
    throw new ErrorValidacion('No se pudo leer el cuerpo de la petición.');
  }

  const texto = Buffer.concat(partes).toString('utf8').trim();
  if (!texto) return {};
  try {
    return JSON.parse(texto);
  } catch {
    throw new ErrorValidacion('El cuerpo de la petición no es JSON válido.');
  }
}

/**
 * Verifica que una petición mutante con cabecera Origin sea del mismo origen.
 * @param {any} req
 */
export function verificarOrigen(req) {
  const origen = req?.headers?.origin;
  if (!origen) return;
  const host = req?.headers?.['x-forwarded-host'] || req?.headers?.host;
  if (!host) return;
  const proto =
    String(req?.headers?.['x-forwarded-proto'] ?? '')
      .split(',')[0]
      .trim() || (req?.socket?.encrypted ? 'https' : 'http');
  let esperado;
  try {
    const url = new URL(String(origen));
    esperado = `${url.protocol}//${url.host}`;
  } catch {
    throw new ErrorAplicacion({
      status: 403,
      codigo: 'origen_no_permitido',
      mensaje: 'Origen de la petición no permitido.',
    });
  }
  const permitido = `${proto}://${host}`;
  if (esperado !== permitido) {
    throw new ErrorAplicacion({
      status: 403,
      codigo: 'origen_no_permitido',
      mensaje: 'Origen de la petición no permitido.',
    });
  }
}

/**
 * Envuelve un handler (req, res) con manejo uniforme de errores.
 * @param {(req: any, res: any) => Promise<void> | void} handler
 */
export function crearManejador(handler) {
  return async function manejador(req, res) {
    try {
      const metodo = String(req.method ?? 'GET').toUpperCase();
      if (!['GET', 'HEAD', 'OPTIONS'].includes(metodo)) {
        verificarOrigen(req);
      }
      await handler(req, res);
    } catch (error) {
      if (res.headersSent || res.writableEnded) return;
      if (error instanceof ErrorAplicacion) {
        const cuerpo = {
          error: {
            code: error.codigo,
            message: error.mensaje,
            ...(error.detalles?.length ? { details: error.detalles } : {}),
          },
        };
        enviarJson(res, error.status, cuerpo, error.headers);
        return;
      }
      console.error('[api] Error inesperado:', error);
      enviarJson(res, 500, {
        error: {
          code: 'error_interno',
          message: 'No se pudo completar la operación.',
        },
      });
    }
  };
}

/**
 * Comprueba el método HTTP permitido; responde 405 si no coincide.
 * @param {any} req
 * @param {string[]} metodos
 */
export function exigirMetodo(req, metodos) {
  const metodo = String(req.method ?? 'GET').toUpperCase();
  if (!metodos.includes(metodo)) {
    throw new ErrorAplicacion({
      status: 405,
      codigo: 'metodo_no_permitido',
      mensaje: 'Método no permitido.',
      headers: { Allow: metodos.join(', ') },
    });
  }
  return metodo;
}

/**
 * Obtiene un parámetro de query, tolerando valores duplicados.
 * @param {any} req
 * @param {string} nombre
 */
export function parametroQuery(req, nombre) {
  const valor = req?.query?.[nombre];
  if (Array.isArray(valor)) return valor[0];
  return valor;
}
