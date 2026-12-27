# ISS-056 — Libro 6: Bases de Datos

- **Fase:** 5 — Contenido
- **Prioridad:** Alta
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/06-bases-datos.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §6)

1. Modelo relacional, normalización (1FN–3FN), diseño de esquemas y
   cardinalidad.
2. Índices: B-tree, compuestos, covering, parciales; cuándo dueñen.
3. Transacciones ACID, niveles de aislamiento, dirty read, phantom.
4. Joins, subqueries, CTEs, window functions (con SQL real).
5. Query plans, EXPLAIN, detección de N+1.
6. Migraciones y control de versiones de esquema (expand-contract).
7. Seguridad: prepared statements, permisos, RLS.
8. NoSQL: documentos (MongoDB), clave-valor (Redis), columnas, grafos —
   modelado y cuándo elegir cada uno.
9. Caché: cache-aside, write-through, read-through, invalidación,
   stampede, CDN y caché HTTP (ETag, Cache-Control).
10. Bases vectoriales: embeddings, similitud coseno, HNSW/IVF; búsqueda
    semántica y RAG (concepto + cuándo).
11. Tendencias 2025-2026: Postgres como plataforma, pgvector,
    serverless databases, multi-model.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:16-emergentes#rag]]`, `[[libro:08-backend#…]]`,
  `[[libro:13-rendimiento#…]]`, `[[libro:12-seguridad#…]]`.
- [ ] SQL real en bloques de código; tablas de comparación de motores.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; contenido vigente 2025-2026.
