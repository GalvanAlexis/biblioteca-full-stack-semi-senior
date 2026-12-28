// Cliente de la API de progreso y remarques (/api/progress y /api/highlights).
// Mantiene una caché en memoria por sesión de página; los datos viven en el
// servidor (Vercel KV), de modo que visitante y editor ven el mismo progreso.
// Las lecturas de progreso son públicas; escribir progreso o remarques exige
// sesión de editor (cookie httpOnly emitida por /api/auth/login).

export const COLORES_REMARQUE = Object.freeze(['yellow', 'green']);

const estado = {
  total: null,
  libros: new Map(),
  remarques: new Map(),
};

function notificarProgreso(libroId, origen = 'api') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('biblioteca:progreso', {
      detail: { libroId, origen },
    }),
  );
}

async function pedirJson(url, opciones = {}) {
  const headers = { Accept: 'application/json' };
  if (opciones.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  let respuesta;
  try {
    respuesta = await fetch(url, {
      credentials: 'same-origin',
      ...opciones,
      headers,
    });
  } catch {
    const error = new Error(
      'No se pudo conectar con el servidor. Comprueba tu conexión.',
    );
    error.status = 0;
    error.codigo = 'red';
    throw error;
  }

  if (respuesta.status === 204) return null;

  let cuerpo = null;
  try {
    cuerpo = await respuesta.json();
  } catch {
    cuerpo = null;
  }

  if (!respuesta.ok) {
    const error = new Error(
      cuerpo?.error?.message ??
        `La solicitud falló (HTTP ${respuesta.status}).`,
    );
    error.status = respuesta.status;
    error.codigo = cuerpo?.error?.code ?? 'error_desconocido';
    error.detalles = cuerpo?.error?.details ?? null;
    throw error;
  }
  return cuerpo;
}

function normalizarProgresoLibro(libroId, datos) {
  const totalSections = Number.isFinite(datos?.totalSections)
    ? datos.totalSections
    : 0;
  const leidas = Array.isArray(datos?.readSectionIds)
    ? [...new Set(datos.readSectionIds.filter((s) => typeof s === 'string'))]
    : [];
  const readSections = Number.isFinite(datos?.readSections)
    ? datos.readSections
    : leidas.length;
  const percent = Number.isFinite(datos?.percent)
    ? datos.percent
    : calcularPorcentaje(readSections, totalSections);
  return {
    bookId: libroId,
    totalSections,
    readSections,
    percent,
    readSectionIds: leidas,
  };
}

function recalcularLibro(libro, readSectionIds) {
  const totalSections = libro?.totalSections ?? 0;
  const readSections = readSectionIds.length;
  return {
    bookId: libro?.bookId ?? '',
    totalSections,
    readSections,
    percent: calcularPorcentaje(readSections, totalSections),
    readSectionIds,
  };
}

/**
 * Porcentaje entero (0-100) a partir de secciones leídas y totales.
 * @param {number} leidas
 * @param {number} total
 * @returns {number}
 */
export function calcularPorcentaje(leidas, total) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  if (!Number.isFinite(leidas)) return 0;
  const seguro = Math.min(Math.max(leidas, 0), total);
  return Math.round((seguro / total) * 100);
}

// ---------------------------------------------------------------------------
// Progreso total (portada y buscador)
// ---------------------------------------------------------------------------

/**
 * Carga el progreso agregado de la biblioteca (público).
 * @returns {Promise<{ percent: number, books: Array<{ bookId: string, title: string, totalSections: number, readSections: number, percent: number }>, readSections: number, totalSections: number }>}
 */
export async function cargarProgresoTotal() {
  const datos = await pedirJson('/api/progress/total');
  const total = {
    percent: Number.isFinite(datos?.percent) ? datos.percent : 0,
    books: Array.isArray(datos?.books) ? datos.books : [],
    readSections: Number.isFinite(datos?.readSections) ? datos.readSections : 0,
    totalSections: Number.isFinite(datos?.totalSections)
      ? datos.totalSections
      : 0,
  };
  estado.total = total;
  return total;
}

/**
 * Último progreso total cargado (o null si aún no se pidió).
 */
export function obtenerProgresoTotal() {
  return estado.total;
}

/**
 * Porcentaje de un libro según el agregado total o el progreso del libro.
 * @param {string} libroId
 * @returns {number | null}
 */
export function porcentajeDeLibro(libroId) {
  const delLibro = estado.libros.get(libroId);
  if (delLibro) return delLibro.percent;
  const enTotal = estado.total?.books?.find((b) => b.bookId === libroId);
  return enTotal ? enTotal.percent : null;
}

// ---------------------------------------------------------------------------
// Progreso por libro
// ---------------------------------------------------------------------------

/**
 * Carga el progreso de un libro (público). Guarda la caché en memoria.
 * @param {string} libroId
 */
export async function cargarProgresoLibro(libroId) {
  const datos = await pedirJson(
    `/api/progress?book=${encodeURIComponent(libroId)}`,
  );
  const progreso = normalizarProgresoLibro(libroId, datos);
  estado.libros.set(libroId, progreso);
  return progreso;
}

/**
 * Secciones leídas en caché para un libro (vacío si aún no se cargó).
 * @param {string} libroId
 * @returns {string[]}
 */
export function obtenerSeccionesLeidas(libroId) {
  const progreso = estado.libros.get(libroId);
  return progreso ? [...progreso.readSectionIds] : [];
}

/**
 * @param {string} libroId
 * @param {string} slug
 * @returns {boolean}
 */
export function esSeccionLeida(libroId, slug) {
  return obtenerSeccionesLeidas(libroId).includes(slug);
}

async function alternarEnServidor(libroId, slug, marcar) {
  await pedirJson('/api/progress', {
    method: marcar ? 'POST' : 'DELETE',
    body: JSON.stringify({ bookId: libroId, sectionId: slug }),
  });

  let libro = estado.libros.get(libroId);
  if (!libro) libro = await cargarProgresoLibro(libroId);
  const actuales = new Set(libro.readSectionIds);
  if (marcar) actuales.add(slug);
  else actuales.delete(slug);
  const actualizado = recalcularLibro(libro, [...actuales]);
  estado.libros.set(libroId, actualizado);
  notificarProgreso(libroId, 'mutacion');
  return actualizado;
}

/**
 * Alterna una sección entre leída y pendiente (solo editor).
 * @param {string} libroId
 * @param {string} slug
 * @returns {Promise<boolean>} Nuevo estado (true = leída).
 */
export async function alternarSeccionLeida(libroId, slug) {
  const estabaLeida = esSeccionLeida(libroId, slug);
  await alternarEnServidor(libroId, slug, !estabaLeida);
  return !estabaLeida;
}

/**
 * Marca una sección como leída si no lo estaba (solo editor).
 * Se usa al aplicar el primer remarque de una sección.
 * @param {string} libroId
 * @param {string} slug
 * @returns {Promise<boolean>} true si la marcó en esta llamada.
 */
export async function marcarSeccionLeida(libroId, slug) {
  if (esSeccionLeida(libroId, slug)) return false;
  await alternarEnServidor(libroId, slug, true);
  return true;
}

// ---------------------------------------------------------------------------
// Remarques (solo editor)
// ---------------------------------------------------------------------------

/**
 * Descarga los remarques de un libro (solo editor).
 * @param {string} libroId
 * @returns {Promise<Array<object>>}
 */
export async function cargarRemarques(libroId) {
  const datos = await pedirJson(
    `/api/highlights?book=${encodeURIComponent(libroId)}`,
  );
  const lista = Array.isArray(datos?.highlights) ? datos.highlights : [];
  estado.remarques.set(libroId, lista);
  return [...lista];
}

/**
 * Remarques en caché de un libro.
 * @param {string} libroId
 * @returns {Array<object>}
 */
export function obtenerRemarques(libroId) {
  return [...(estado.remarques.get(libroId) ?? [])];
}

/**
 * Crea un remarque en el servidor y actualiza la caché.
 * @param {string} libroId
 * @param {{ sectionId: string, color: string, quote: string, prefix?: string, suffix?: string, startOffset: number, endOffset: number }} datos
 * @returns {Promise<object>}
 */
export async function crearRemarque(libroId, datos) {
  const cuerpo = await pedirJson('/api/highlights', {
    method: 'POST',
    body: JSON.stringify({ bookId: libroId, ...datos }),
  });
  const remarque = cuerpo?.highlight;
  if (!remarque) throw new Error('Respuesta inesperada del servidor.');
  const lista = estado.remarques.get(libroId) ?? [];
  estado.remarques.set(libroId, [...lista, remarque]);
  return remarque;
}

/**
 * Cambia el color de un remarque existente.
 * @param {string} libroId
 * @param {string} id
 * @param {'yellow'|'green'} color
 * @returns {Promise<object>}
 */
export async function cambiarColorRemarque(libroId, id, color) {
  const cuerpo = await pedirJson(`/api/highlights/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ color }),
  });
  const remarque = cuerpo?.highlight;
  if (!remarque) throw new Error('Respuesta inesperada del servidor.');
  const lista = estado.remarques.get(libroId) ?? [];
  estado.remarques.set(
    libroId,
    lista.map((r) => (r.id === remarque.id ? remarque : r)),
  );
  return remarque;
}

/**
 * Elimina un remarque (idempotente en el servidor).
 * @param {string} libroId
 * @param {string} id
 */
export async function eliminarRemarque(libroId, id) {
  await pedirJson(`/api/highlights/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  const lista = estado.remarques.get(libroId) ?? [];
  estado.remarques.set(
    libroId,
    lista.filter((r) => r.id !== id),
  );
}

/**
 * Vacía la caché de remarques de un libro (al cerrar sesión).
 * @param {string} [libroId]
 */
export function limpiarRemarques(libroId) {
  if (libroId) estado.remarques.delete(libroId);
  else estado.remarques.clear();
}

/**
 * Vacía toda la caché en memoria (cambio de sesión).
 */
export function limpiarCache() {
  estado.total = null;
  estado.libros.clear();
  estado.remarques.clear();
}
