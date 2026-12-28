// Cálculo puro de porcentajes de progreso (secciones leídas / totales).

/**
 * Porcentaje entero (0-100) redondeado al más cercano.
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
