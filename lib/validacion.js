// Utilidades de validación con Zod: convierten los errores de esquema en
// ErrorValidacion con el campo problemático identificado.

import { ErrorValidacion } from './errores.js';

/**
 * Detalles legibles de los problemas de un esquema Zod.
 * @param {import('zod').ZodError} error
 * @returns {Array<{ field: string, message: string }>}
 */
export function detallesDeZod(error) {
  return error.issues.map((issue) => ({
    field: issue.path.map(String).join('.') || '(cuerpo)',
    message: issue.message,
  }));
}

/**
 * Valida `datos` contra un esquema Zod o lanza ErrorValidacion.
 * @template T
 * @param {import('zod').ZodType<T>} esquema
 * @param {unknown} datos
 * @returns {T}
 */
export function validar(esquema, datos) {
  const resultado = esquema.safeParse(datos);
  if (!resultado.success) {
    throw new ErrorValidacion(
      'La solicitud no es válida.',
      detallesDeZod(resultado.error),
    );
  }
  return resultado.data;
}
