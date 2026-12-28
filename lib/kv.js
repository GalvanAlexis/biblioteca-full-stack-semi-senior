// Adaptadores de almacenamiento clave-valor para la biblioteca.
// La interfaz es mínima: get, set (con TTL opcional), del e incr.
// - crearKvMemoria: tests unitarios e integración aislada.
// - crearKvArchivo: desarrollo local (persiste en un JSON dentro de .datos/).
// - crearKvRedis: Vercel KV vía API REST de Upstash (producción).

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

function entradaVigente(entrada, ahora) {
  if (!entrada || typeof entrada !== 'object') return false;
  if (typeof entrada.valor !== 'string') return false;
  if (entrada.expira !== null && entrada.expira !== undefined) {
    return entrada.expira > ahora;
  }
  return true;
}

/**
 * KV en memoria. Útil para tests y como respaldo efímero.
 * @param {Record<string, string>} [inicial]
 */
export function crearKvMemoria(inicial = {}) {
  const datos = new Map();
  for (const [clave, valor] of Object.entries(inicial)) {
    datos.set(clave, { valor: String(valor), expira: null });
  }

  return {
    async get(clave) {
      const entrada = datos.get(clave);
      if (!entradaVigente(entrada, Date.now())) {
        datos.delete(clave);
        return null;
      }
      return entrada.valor;
    },
    async set(clave, valor, opciones = {}) {
      const expira = opciones.ttl ? Date.now() + opciones.ttl * 1000 : null;
      datos.set(clave, { valor: String(valor), expira });
    },
    async del(clave) {
      datos.delete(clave);
    },
    async incr(clave, ttlSegundos = null) {
      const ahora = Date.now();
      const entrada = datos.get(clave);
      const vigente = entradaVigente(entrada, ahora);
      const actual = vigente ? Number.parseInt(entrada.valor, 10) || 0 : 0;
      const nuevo = actual + 1;
      const expira = vigente
        ? entrada.expira
        : ttlSegundos
          ? ahora + ttlSegundos * 1000
          : null;
      datos.set(clave, { valor: String(nuevo), expira });
      return nuevo;
    },
  };
}

/**
 * KV respaldado por un archivo JSON. Relee el archivo en cada operación para
 * que un borrado externo (tests, limpieza manual) reinicie el estado sin
 * reiniciar el servidor.
 * @param {string} ruta
 */
export function crearKvArchivo(ruta) {
  function leer() {
    if (!existsSync(ruta)) return {};
    try {
      const crudo = readFileSync(ruta, 'utf8');
      const dato = JSON.parse(crudo);
      return dato && typeof dato === 'object' ? dato : {};
    } catch {
      return {};
    }
  }

  function escribir(datos) {
    mkdirSync(dirname(ruta), { recursive: true });
    writeFileSync(ruta, `${JSON.stringify(datos, null, 2)}\n`, 'utf8');
  }

  return {
    async get(clave) {
      const datos = leer();
      const entrada = datos[clave];
      if (!entradaVigente(entrada, Date.now())) {
        if (entrada) {
          delete datos[clave];
          escribir(datos);
        }
        return null;
      }
      return entrada.valor;
    },
    async set(clave, valor, opciones = {}) {
      const datos = leer();
      datos[clave] = {
        valor: String(valor),
        expira: opciones.ttl ? Date.now() + opciones.ttl * 1000 : null,
      };
      escribir(datos);
    },
    async del(clave) {
      const datos = leer();
      if (Object.hasOwn(datos, clave)) {
        delete datos[clave];
        escribir(datos);
      }
    },
    async incr(clave, ttlSegundos = null) {
      const datos = leer();
      const ahora = Date.now();
      const entrada = datos[clave];
      const vigente = entradaVigente(entrada, ahora);
      const actual = vigente ? Number.parseInt(entrada.valor, 10) || 0 : 0;
      const nuevo = actual + 1;
      datos[clave] = {
        valor: String(nuevo),
        expira: vigente
          ? entrada.expira
          : ttlSegundos
            ? ahora + ttlSegundos * 1000
            : null,
      };
      escribir(datos);
      return nuevo;
    },
  };
}

/**
 * Cliente mínimo de Vercel KV (API REST de Upstash).
 * @param {{ url: string, token: string, fetchImpl?: typeof fetch }} opciones
 */
export function crearKvRedis({ url, token, fetchImpl = fetch }) {
  const base = String(url).replace(/\/+$/, '');

  async function comando(...partes) {
    const respuesta = await fetchImpl(base, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(partes.map((parte) => String(parte))),
    });
    if (!respuesta.ok) {
      throw new Error(`KV respondió HTTP ${respuesta.status}`);
    }
    const cuerpo = await respuesta.json();
    if (cuerpo && typeof cuerpo === 'object' && cuerpo.error) {
      throw new Error(`KV: ${cuerpo.error}`);
    }
    return cuerpo?.result ?? null;
  }

  return {
    async get(clave) {
      const valor = await comando('GET', clave);
      return valor === null || valor === undefined ? null : String(valor);
    },
    async set(clave, valor, opciones = {}) {
      if (opciones.ttl) {
        await comando('SET', clave, String(valor), 'EX', opciones.ttl);
      } else {
        await comando('SET', clave, String(valor));
      }
    },
    async del(clave) {
      await comando('DEL', clave);
    },
    async incr(clave, ttlSegundos = null) {
      const nuevo = Number(await comando('INCR', clave));
      if (ttlSegundos) {
        const ttlActual = Number(await comando('TTL', clave));
        if (!Number.isFinite(ttlActual) || ttlActual < 0) {
          await comando('EXPIRE', clave, ttlSegundos);
        }
      }
      return nuevo;
    },
  };
}
