// Conversión entre el registro almacenado y la forma pública del contrato
// de /api/highlights (sin bookId ni datos internos de usuario).

/**
 * @param {object} remarque
 */
export function serializarRemarque(remarque) {
  return {
    id: remarque.id,
    sectionId: remarque.sectionId,
    color: remarque.color,
    quote: remarque.quote,
    prefix: remarque.prefix ?? '',
    suffix: remarque.suffix ?? '',
    startOffset: remarque.startOffset,
    endOffset: remarque.endOffset,
    createdAt: remarque.createdAt,
  };
}
