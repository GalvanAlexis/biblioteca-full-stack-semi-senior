// Catálogo de libros disponibles, derivado de los Markdown de content/.
// El mismo análisis se usa en el build (scripts/build.mjs) y en la API.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugify, slugUnico } from '../public/js/slug.js';
import { ErrorValidacion } from './errores.js';

export const RAIZ_PROYECTO = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '..',
);

/**
 * @param {string} markdown
 * @returns {{ datos: Record<string, string>, cuerpo: string }}
 */
export function parsearFrontmatter(markdown) {
  const coincidencia = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(markdown);
  if (!coincidencia) return { datos: {}, cuerpo: markdown };

  const datos = {};
  for (const linea of coincidencia[1].split(/\r?\n/)) {
    const separador = linea.indexOf(':');
    if (separador === -1) continue;
    const clave = linea.slice(0, separador).trim();
    let valor = linea.slice(separador + 1).trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }
    datos[clave] = valor;
  }

  return { datos, cuerpo: markdown.slice(coincidencia[0].length) };
}

/**
 * Secciones `##` del cuerpo Markdown, ignorando las que están dentro de
 * bloques de código.
 * @param {string} cuerpo
 * @returns {Array<{ slug: string, title: string }>}
 */
export function extraerSecciones(cuerpo) {
  const secciones = [];
  const usados = new Set();
  let dentroDeCodigo = false;

  for (const linea of cuerpo.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(linea)) {
      dentroDeCodigo = !dentroDeCodigo;
      continue;
    }
    if (dentroDeCodigo) continue;

    const coincidencia = /^##\s+(.+?)\s*$/.exec(linea);
    if (!coincidencia) continue;

    const titulo = coincidencia[1];
    secciones.push({
      slug: slugUnico(slugify(titulo), usados),
      title: titulo,
    });
  }

  return secciones;
}

/**
 * Analiza un archivo Markdown completo.
 * @param {string} archivo
 * @param {string} markdown
 */
export function analizarLibro(archivo, markdown) {
  const limpio = markdown.replace(/^\uFEFF/, '');
  const { datos, cuerpo } = parsearFrontmatter(limpio);
  const bookId = datos.bookId || archivo.replace(/\.md$/i, '');
  const number = Number.parseInt(datos.number ?? '', 10);
  const title = datos.title || bookId;
  const sections = extraerSecciones(cuerpo);

  return {
    info: {
      bookId,
      number,
      title,
      subtitle: datos.subtitle || '',
      estimatedMinutes: Number.parseInt(datos.estimatedMinutes ?? '0', 10) || 0,
      file: archivo,
      sections,
    },
    sections,
    archivo,
    numberFinito: Number.isFinite(number),
  };
}

const cacheCatalogos = new Map();
let catalogoForzado = null;

/**
 * Directorio de contenido según el entorno (útil para los E2E con fixture).
 * @param {NodeJS.ProcessEnv} [env]
 */
export function directorioContenidoPorDefecto(env = process.env) {
  const personalizado = String(env.BIBLIOTECA_CONTENIDO_DIR ?? '').trim();
  if (personalizado) return resolve(personalizado);
  return join(RAIZ_PROYECTO, 'content');
}

/**
 * Fija un catálogo en memoria (tests de integración). Pasar null lo restablece.
 * @param {{ libros: Array<object> } | null} catalogo
 */
export function configurarCatalogo(catalogo) {
  catalogoForzado = catalogo;
}

/**
 * Catálogo activo para los handlers HTTP.
 */
export function obtenerCatalogo() {
  if (catalogoForzado) return catalogoForzado;
  return cargarCatalogo(directorioContenidoPorDefecto());
}

/**
 * Carga (con caché por proceso) los libros disponibles de un directorio.
 * @param {string} [dirContenido]
 * @returns {{ libros: Array<{ bookId: string, number: number, title: string, subtitle: string, estimatedMinutes: number, file: string, sections: Array<{ slug: string, title: string }> }> }}
 */
export function cargarCatalogo(dirContenido = directorioContenidoPorDefecto()) {
  if (cacheCatalogos.has(dirContenido)) return cacheCatalogos.get(dirContenido);

  const libros = [];
  if (existsSync(dirContenido)) {
    const archivos = readdirSync(dirContenido)
      .filter((nombre) => nombre.toLowerCase().endsWith('.md'))
      .sort();

    for (const archivo of archivos) {
      const markdown = readFileSync(join(dirContenido, archivo), 'utf8');
      const analizado = analizarLibro(archivo, markdown);
      if (!analizado.numberFinito) {
        throw new Error(
          `[catálogo] ${archivo}: falta el campo numérico "number" en el frontmatter.`,
        );
      }
      libros.push(analizado.info);
    }
    libros.sort((a, b) => a.number - b.number);
  }

  const catalogo = Object.freeze({ libros });
  cacheCatalogos.set(dirContenido, catalogo);
  return catalogo;
}

/**
 * @param {{ libros: Array<object> }} catalogo
 * @param {string} bookId
 */
export function buscarLibroCatalogo(catalogo, bookId) {
  return catalogo.libros.find((libro) => libro.bookId === bookId);
}

/**
 * @param {{ libros: Array<object> }} catalogo
 * @param {string} bookId
 * @param {string} sectionId
 */
export function existeSeccionCatalogo(catalogo, bookId, sectionId) {
  const libro = buscarLibroCatalogo(catalogo, bookId);
  if (!libro) return false;
  return libro.sections.some((seccion) => seccion.slug === sectionId);
}

/**
 * Devuelve el libro del catálogo o lanza 400 con el campo problemático.
 * @param {{ libros: Array<object> }} catalogo
 * @param {string} bookId
 * @param {string} [campo]
 */
export function exigirLibroCatalogo(catalogo, bookId, campo = 'bookId') {
  const libro = buscarLibroCatalogo(catalogo, bookId);
  if (!libro) {
    throw new ErrorValidacion('El libro no existe en el catálogo.', [
      { field: campo, message: 'Libro desconocido.' },
    ]);
  }
  return libro;
}

/**
 * Exige que libro y sección existan en el catálogo o lanza 400.
 * @param {{ libros: Array<object> }} catalogo
 * @param {string} bookId
 * @param {string} sectionId
 * @param {{ campoLibro?: string }} [opciones]
 */
export function exigirSeccionCatalogo(
  catalogo,
  bookId,
  sectionId,
  opciones = {},
) {
  const libro = exigirLibroCatalogo(
    catalogo,
    bookId,
    opciones.campoLibro ?? 'bookId',
  );
  if (!libro.sections.some((seccion) => seccion.slug === sectionId)) {
    throw new ErrorValidacion('La sección no existe en el libro.', [
      { field: 'sectionId', message: 'Sección desconocida.' },
    ]);
  }
  return libro;
}
