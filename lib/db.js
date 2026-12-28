// Acceso de datos sobre Vercel KV (o adaptadores locales).
// Cada función valida sus entradas con Zod y documenta su contrato en JSDoc.
// El almacenamiento usa claves por usuario:
//   bib:u:<userId>:highlights -> JSON array de remarques
//   bib:u:<userId>:progress   -> JSON { [bookId]: { [sectionId]: readAt } }

import { randomUUID } from 'node:crypto';
import { resolve } from 'node:path';
import {
  ErrorAplicacion,
  ErrorConflicto,
  ErrorNoEncontrado,
} from './errores.js';
import {
  cambiarColorSchema,
  crearRemarqueSchema,
  idRemarqueSchema,
  idUsuarioSchema,
  progresoSchema,
} from './esquemas.js';
import { crearKvArchivo, crearKvMemoria, crearKvRedis } from './kv.js';
import { validar } from './validacion.js';

export const MAX_REMARQUES_POR_USUARIO = 5000;

function claveRemarques(userId) {
  return `bib:u:${userId}:highlights`;
}

function claveProgreso(userId) {
  return `bib:u:${userId}:progress`;
}

function leerJson(texto, porDefecto) {
  if (!texto) return porDefecto;
  try {
    const dato = JSON.parse(texto);
    return dato && typeof dato === 'object' ? dato : porDefecto;
  } catch {
    return porDefecto;
  }
}

/**
 * Crea la capa de acceso a datos sobre un adaptador KV.
 * @param {ReturnType<typeof crearKvMemoria>} kv
 * @param {{ maxRemarques?: number }} [opciones]
 */
export function crearDb(kv, opciones = {}) {
  const maxRemarques = opciones.maxRemarques ?? MAX_REMARQUES_POR_USUARIO;

  async function leerRemarques(userId) {
    const id = validar(idUsuarioSchema, userId);
    const crudo = await kv.get(claveRemarques(id));
    const lista = leerJson(crudo, []);
    return Array.isArray(lista) ? lista : [];
  }

  async function escribirRemarques(userId, lista) {
    const id = validar(idUsuarioSchema, userId);
    await kv.set(claveRemarques(id), JSON.stringify(lista));
  }

  async function leerProgreso(userId) {
    const id = validar(idUsuarioSchema, userId);
    const crudo = await kv.get(claveProgreso(id));
    const mapa = leerJson(crudo, {});
    if (!mapa || typeof mapa !== 'object' || Array.isArray(mapa)) return {};
    return mapa;
  }

  async function escribirProgreso(userId, mapa) {
    const id = validar(idUsuarioSchema, userId);
    await kv.set(claveProgreso(id), JSON.stringify(mapa));
  }

  return {
    kv,

    /**
     * Lista los remarques de un libro para un usuario.
     * @param {string} userId
     * @param {string} bookId
     * @returns {Promise<Array<object>>}
     */
    async getHighlights(userId, bookId) {
      validar(idUsuarioSchema, userId);
      if (typeof bookId !== 'string' || !bookId) {
        throw new ErrorAplicacion({
          status: 400,
          codigo: 'validacion',
          mensaje: 'El libro es obligatorio.',
        });
      }
      const lista = await leerRemarques(userId);
      return lista
        .filter((remarque) => remarque && remarque.bookId === bookId)
        .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
    },

    /**
     * Crea un remarque validado para el usuario.
     * @param {string} userId
     * @param {object} datos
     * @returns {Promise<object>}
     */
    async createHighlight(userId, datos) {
      validar(idUsuarioSchema, userId);
      const entrada = validar(crearRemarqueSchema, datos);
      const lista = await leerRemarques(userId);
      if (lista.length >= maxRemarques) {
        throw new ErrorConflicto(
          'limite_remarques',
          'Se alcanzó el límite máximo de remarques guardados.',
        );
      }
      const remarque = {
        id: randomUUID(),
        bookId: entrada.bookId,
        sectionId: entrada.sectionId,
        color: entrada.color,
        quote: entrada.quote,
        prefix: entrada.prefix,
        suffix: entrada.suffix,
        startOffset: entrada.startOffset,
        endOffset: entrada.endOffset,
        createdAt: new Date().toISOString(),
      };
      await escribirRemarques(userId, [...lista, remarque]);
      return remarque;
    },

    /**
     * Cambia el color de un remarque existente.
     * @param {string} userId
     * @param {string} id
     * @param {{ color: string }} datos
     * @returns {Promise<object>}
     */
    async updateHighlight(userId, id, datos) {
      validar(idUsuarioSchema, userId);
      const remarqueId = validar(idRemarqueSchema, id);
      const { color } = validar(cambiarColorSchema, datos);
      const lista = await leerRemarques(userId);
      const indice = lista.findIndex((remarque) => remarque.id === remarqueId);
      if (indice === -1) {
        throw new ErrorNoEncontrado('Remarque no encontrado.');
      }
      const actualizado = { ...lista[indice], color };
      const nueva = [...lista];
      nueva[indice] = actualizado;
      await escribirRemarques(userId, nueva);
      return actualizado;
    },

    /**
     * Borra un remarque. Es idempotente: borrar dos veces no falla.
     * @param {string} userId
     * @param {string} id
     * @returns {Promise<boolean>} true si existía.
     */
    async deleteHighlight(userId, id) {
      validar(idUsuarioSchema, userId);
      const remarqueId = validar(idRemarqueSchema, id);
      const lista = await leerRemarques(userId);
      const filtrada = lista.filter((remarque) => remarque.id !== remarqueId);
      if (filtrada.length === lista.length) return false;
      await escribirRemarques(userId, filtrada);
      return true;
    },

    /**
     * Progreso completo del usuario: { [bookId]: { [sectionId]: readAt } }.
     * @param {string} userId
     * @returns {Promise<Record<string, Record<string, string>>>}
     */
    async getAllProgress(userId) {
      return leerProgreso(userId);
    },

    /**
     * Secciones leídas de un libro.
     * @param {string} userId
     * @param {string} bookId
     * @returns {Promise<string[]>}
     */
    async getReadSections(userId, bookId) {
      const mapa = await leerProgreso(userId);
      const libro = mapa[bookId];
      return libro && typeof libro === 'object' ? Object.keys(libro) : [];
    },

    /**
     * Marca una sección como leída (idempotente).
     * @param {string} userId
     * @param {{ bookId: string, sectionId: string }} datos
     * @returns {Promise<void>}
     */
    async setSectionRead(userId, datos) {
      validar(idUsuarioSchema, userId);
      const { bookId, sectionId } = validar(progresoSchema, datos);
      const mapa = await leerProgreso(userId);
      const libro =
        mapa[bookId] && typeof mapa[bookId] === 'object' ? mapa[bookId] : {};
      if (typeof libro[sectionId] === 'string') return;
      const nuevo = {
        ...mapa,
        [bookId]: { ...libro, [sectionId]: new Date().toISOString() },
      };
      await escribirProgreso(userId, nuevo);
    },

    /**
     * Desmarca una sección como leída (idempotente).
     * @param {string} userId
     * @param {{ bookId: string, sectionId: string }} datos
     * @returns {Promise<void>}
     */
    async setSectionUnread(userId, datos) {
      validar(idUsuarioSchema, userId);
      const { bookId, sectionId } = validar(progresoSchema, datos);
      const mapa = await leerProgreso(userId);
      const libro = mapa[bookId];
      if (
        !libro ||
        typeof libro !== 'object' ||
        !Object.hasOwn(libro, sectionId)
      ) {
        return;
      }
      const resto = Object.fromEntries(
        Object.entries(libro).filter(([clave]) => clave !== sectionId),
      );
      const nuevo = { ...mapa, [bookId]: resto };
      await escribirProgreso(userId, nuevo);
    },
  };
}

/**
 * Construye el adaptador KV según el entorno.
 * @param {NodeJS.ProcessEnv} [env]
 */
export function crearKvDesdeEntorno(env = process.env) {
  const url = env.KV_REST_API_URL || env.KV_URL;
  const token = env.KV_REST_API_TOKEN;
  if (url && token) {
    return crearKvRedis({ url, token });
  }
  if (env.BIBLIOTECA_KV_MEMORIA === '1') {
    return crearKvMemoria();
  }
  const ruta =
    env.BIBLIOTECA_KV_RUTA || resolve(process.cwd(), '.datos', 'kv.json');
  return crearKvArchivo(ruta);
}

let dbPorDefecto = null;

/**
 * Devuelve la instancia perezosa de DB para los handlers HTTP.
 * @param {NodeJS.ProcessEnv} [env]
 */
export function obtenerDb(env = process.env) {
  if (!dbPorDefecto) {
    dbPorDefecto = crearDb(crearKvDesdeEntorno(env));
  }
  return dbPorDefecto;
}

/**
 * Permite inyectar una DB en tests de integración.
 * @param {ReturnType<typeof crearDb> | null} db
 */
export function configurarDb(db) {
  dbPorDefecto = db;
}
