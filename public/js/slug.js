// Utilidades de identificadores estables para encabezados y anclas.

/**
 * Convierte un título en un slug ASCII en minúsculas, estable entre recargas.
 * Ej.: "3. Acoplamiento y cohesión" -> "3-acoplamiento-y-cohesion".
 * @param {string} texto
 * @returns {string}
 */
export function slugify(texto) {
  const limpio = String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return limpio || 'seccion';
}

/**
 * Devuelve un slug único dentro del conjunto de slugs ya usados.
 * @param {string} base
 * @param {Set<string>} usados
 * @returns {string}
 */
export function slugUnico(base, usados) {
  let candidato = base;
  let sufijo = 2;
  while (usados.has(candidato)) {
    candidato = `${base}-${sufijo}`;
    sufijo += 1;
  }
  usados.add(candidato);
  return candidato;
}
