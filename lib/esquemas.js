// Esquemas Zod compartidos por la capa de datos y la API HTTP.

import { z } from 'zod';

export const COLORES_REMARQUE = Object.freeze(['yellow', 'green']);

export const idLibroSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9][a-z0-9-]*$/, 'Identificador de libro no válido.');

export const idSeccionSchema = z
  .string()
  .min(1)
  .max(140)
  .regex(/^[a-z0-9][a-z0-9-]*$/, 'Identificador de sección no válido.');

export const idRemarqueSchema = z
  .string()
  .min(8)
  .max(64)
  .regex(/^[a-zA-Z0-9_-]+$/, 'Identificador de remarque no válido.');

export const idUsuarioSchema = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9._-]+$/, 'Identificador de usuario no válido.');

export const colorSchema = z.enum(COLORES_REMARQUE, {
  error: 'El color debe ser «yellow» o «green».',
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Escribe el usuario.').max(100),
  password: z.string().min(1, 'Escribe la contraseña.').max(200),
});

export const crearRemarqueSchema = z
  .object({
    bookId: idLibroSchema,
    sectionId: idSeccionSchema,
    color: colorSchema,
    quote: z
      .string()
      .min(1, 'La cita es obligatoria.')
      .max(500, 'La cita no puede superar 500 caracteres.'),
    prefix: z.string().max(500).default(''),
    suffix: z.string().max(500).default(''),
    startOffset: z.number().int().min(0).max(10_000_000),
    endOffset: z.number().int().min(0).max(10_000_000),
  })
  .refine((datos) => datos.endOffset > datos.startOffset, {
    message: 'El offset final debe ser mayor que el inicial.',
    path: ['endOffset'],
  })
  .refine(
    (datos) => datos.endOffset - datos.startOffset === datos.quote.length,
    {
      message: 'Los offsets deben corresponder a la longitud de la cita.',
      path: ['endOffset'],
    },
  );

export const cambiarColorSchema = z.object({
  color: colorSchema,
});

export const progresoSchema = z.object({
  bookId: idLibroSchema,
  sectionId: idSeccionSchema,
});

export const consultaLibroSchema = z.object({
  book: idLibroSchema,
});
