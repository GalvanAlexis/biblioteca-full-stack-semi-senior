# ISS-012 — Protección de endpoints de escritura

- **Fase:** 1 — Autenticación
- **Prioridad:** Alta
- **Depende de:** ISS-010
- **Bloquea:** ISS-020, ISS-021
- **Puntos:** 2

## Objetivo

Garantizar que **solo** el usuario admin puede escribir, verificando la sesión
en el servidor en cada endpoint de escritura (no confiar en el cliente).

## Tareas

- [ ] Middleware/helper `requireAuth(req)` que valida la cookie de sesión y
  devuelve el usuario o lanza `401`.
- [ ] Aplicarlo en: `POST/PATCH/DELETE /api/highlights`,
  `POST /api/progress/*` (y cualquier escritura futura).
- [ ] Los endpoints de lectura pública (ISS-023) quedan separados y sin auth.
- [ ] Respuestas uniformes:
  - `401` sin sesión o inválida
  - `403` sesión válida pero sin permiso (si aplica)
- [ ] Verificación de *ownership*: todos los registros pertenecen al usuario
  admin (con un solo usuario basta, pero el `user_id` queda en el esquema).

## Criterios de aceptación

- [ ] `curl` sin cookie a un endpoint de escritura → `401`.
- [ ] Cookie falsificada/firmada con otro secreto → `401`.
- [ ] Cookie expirada → `401`.
- [ ] Con sesión válida → `200/201`.
- [ ] Tests automatizados de cada caso (positivo y negativo).
- [ ] Revisión: ninguna ruta de escritura olvida `requireAuth` (grep de rutas).

## Fuera de alcance

- UI (ISS-011) y lógica de negocio de highlights/progreso (ISS-020/021).
