# ADR-005 — Motor de base de datos

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

El progreso por usuario y los resaltados deben persistir entre
peticiones sin un servidor de bases de datos propio.

## Decisión

Se usa Vercel KV (Redis) en producción, con claves por usuario:

- `bib:u:<userId>:highlights` → array JSON de resaltados.
- `bib:u:<userId>:progress` → `{ [bookId]: { [sectionId]: readAt } }`.

En local se pueden usar adaptadores: memoria (`BIBLIOTECA_KV_MEMORIA=1`)
o archivo JSON (`BIBLIOTECA_KV_RUTA`).

## Alternativas consideradas

- SQLite/PostgreSQL: descartado (requiere infraestructura).
- Almacenamiento en localStorage del cliente: descartado (no persiste
  entre dispositivos).

## Consecuencias

- El despliegue necesita credenciales KV (`KV_REST_API_URL`,
  `KV_REST_API_TOKEN`).
- El cliente no toca el almacenamiento; la API es la única vía.
