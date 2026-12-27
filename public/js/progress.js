// Persistencia local del progreso y de los remarques (MVP estático).
// En la fase con backend (Vercel KV) estas funciones se sustituirán por
// llamadas a /api/progress y /api/highlights manteniendo la misma interfaz.

const CLAVE_PROGRESO = 'biblioteca:progreso:v1';
const CLAVE_REMARQUES = 'biblioteca:remarques:v1';

export const COLORES_REMARQUE = Object.freeze(['yellow', 'green', 'blue']);

function leerJSON(clave, porDefecto) {
  try {
    const crudo = window.localStorage.getItem(clave);
    if (!crudo) return porDefecto;
    const dato = JSON.parse(crudo);
    return dato && typeof dato === 'object' ? dato : porDefecto;
  } catch {
    return porDefecto;
  }
}

function escribirJSON(clave, valor) {
  try {
    window.localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

function notificarProgreso(libroId) {
  window.dispatchEvent(
    new CustomEvent('biblioteca:progreso', { detail: { libroId } }),
  );
}

/**
 * Lista de slugs de secciones marcadas como leídas para un libro.
 * @param {string} libroId
 * @returns {string[]}
 */
export function obtenerSeccionesLeidas(libroId) {
  const progreso = leerJSON(CLAVE_PROGRESO, {});
  const lista = progreso[libroId];
  if (!Array.isArray(lista)) return [];
  return [...new Set(lista.filter((slug) => typeof slug === 'string'))];
}

/**
 * @param {string} libroId
 * @param {string} slug
 * @returns {boolean}
 */
export function esSeccionLeida(libroId, slug) {
  return obtenerSeccionesLeidas(libroId).includes(slug);
}

/**
 * Alterna una sección entre leída y pendiente.
 * @param {string} libroId
 * @param {string} slug
 * @returns {boolean} Nuevo estado (true = leída).
 */
export function alternarSeccionLeida(libroId, slug) {
  const actuales = obtenerSeccionesLeidas(libroId);
  const estabaLeida = actuales.includes(slug);
  const nuevas = estabaLeida
    ? actuales.filter((s) => s !== slug)
    : [...actuales, slug];
  const progreso = leerJSON(CLAVE_PROGRESO, {});
  escribirJSON(CLAVE_PROGRESO, { ...progreso, [libroId]: nuevas });
  notificarProgreso(libroId);
  return !estabaLeida;
}

/**
 * Porcentaje entero (0-100) a partir de secciones leídas y totales.
 * @param {number} leidas
 * @param {number} total
 * @returns {number}
 */
export function calcularPorcentaje(leidas, total) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  const seguro = Math.min(Math.max(leidas, 0), total);
  return Math.round((seguro / total) * 100);
}

/**
 * Remarques válidos de un libro.
 * @param {string} libroId
 * @returns {{ section: string, color: 'yellow'|'green'|'blue', start: number, end: number, quote: string }[]}
 */
export function obtenerRemarques(libroId) {
  const todos = leerJSON(CLAVE_REMARQUES, {});
  const lista = todos[libroId];
  if (!Array.isArray(lista)) return [];
  return lista.filter(
    (r) =>
      r &&
      typeof r.section === 'string' &&
      COLORES_REMARQUE.includes(r.color) &&
      Number.isInteger(r.start) &&
      Number.isInteger(r.end) &&
      r.start >= 0 &&
      r.end > r.start &&
      typeof r.quote === 'string',
  );
}

/**
 * @param {string} libroId
 * @param {{ section: string, color: string, start: number, end: number, quote: string }[]} lista
 * @returns {boolean}
 */
export function guardarRemarques(libroId, lista) {
  const todos = leerJSON(CLAVE_REMARQUES, {});
  return escribirJSON(CLAVE_REMARQUES, { ...todos, [libroId]: lista });
}
