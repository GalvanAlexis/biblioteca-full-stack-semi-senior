# ISS-003 — Esquema de base de datos

- **Fase:** 0 — Fundación
- **Prioridad:** Alta
- **Depende de:** ISS-002 (motor elegido)
- **Bloquea:** ISS-010, ISS-020, ISS-021
- **Puntos:** 3

## Objetivo

Definir e implementar el esquema de datos que soporta usuarios, remarques y
progreso, con un módulo `lib/db.js` de acceso tipado y validado.

## Entidades (con P2 = Vercel KV)

**users**
- `id`, `username`, `password_hash`, `created_at`

**highlights** (remarques)
- `id`, `user_id`, `book_id` (slug del archivo, ej. `06-bases-datos`),
  `section_id` (sección del Markdown),
  `color` (`yellow | green | blue` — ver P1),
  `quote` (texto exacto seleccionado, para re-aplicar aunque cambie el layout),
  `prefix` / `suffix` (contexto alrededor, para desambiguar repetidos),
  `start_offset` / `end_offset` (optimización de re-aplicación),
  `created_at`

**progress** (secciones leídas)
- `user_id`, `book_id`, `section_id`, `read_at`
- PK compuesta: (`user_id`, `book_id`, `section_id`)

**sessions** (si P2 usa DB en vez de JWT firmado)
- `token_hash`, `user_id`, `expires_at`

## Tareas

- [ ] Implementar módulo de acceso (`lib/db.js`) con funciones:
  `getHighlights(bookId)`, `createHighlight(...)`, `deleteHighlight(id)`,
  `getProgress(bookId)`, `setSectionRead(...)`, `setSectionUnread(...)`.
- [ ] Validación de entradas con Zod (o equivalente) en cada función.
- [ ] Consultas parametrizadas / comandos nativos del cliente KV (sin
  concatenación de strings).
- [ ] Script de migración/seed inicial (crear usuario admin).
- [ ] Tests unitarios del módulo con DB de prueba.

## Criterios de aceptación

- [ ] Todas las operaciones de Fase 2 pueden implementarse sin tocar el esquema.
- [ ] `lib/db.js` expone una API estable documentada en JSDoc.
- [ ] Ninguna función acepta entradas sin validar.
- [ ] Tests pasan localmente y en CI.
- [ ] El esquema soporta consultar el progreso total de un usuario en una
  operación eficiente (no O(libros × secciones) en el cliente).

## Fuera de alcance

- Endpoints HTTP (Fase 2).
- Endpoints de auth (ISS-010).
