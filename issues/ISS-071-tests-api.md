# ISS-071 — Tests de la API

- **Fase:** 6 — QA
- **Prioridad:** Alta
- **Depende de:** Fase 2
- **Bloquea:** cierre del proyecto
- **Puntos:** 3

## Objetivo

Suite de tests de integración de todos los endpoints, con DB de prueba.

## Cobertura mínima

**Auth (ISS-010):** login OK · login mal → 401 genérico · logout ·
`/api/auth/me` con y sin sesión · rate limit → 429.

**Protección (ISS-012):** sin cookie → 401 · cookie firmada con secreto
distinto → 401 · cookie expirada → 401.

**Highlights (ISS-020):** crear · listar por libro · cambiar color ·
borrar · doble borrar → 204 · color inválido → 400 · quote > 500 → 400.

**Progreso (ISS-021/022):** marcar · desmarcar · doble marcar sin
duplicar · % 0 y 100 · total con 0/1/18 libros · libro inexistente → 400.

**Público (ISS-023):** total sin sesión → 200 · highlights sin sesión → 401.

## Tareas

- [ ] Runner (Vitest/Jest) con setup/teardown de DB de prueba.
- [ ] Fábrica de datos reutilizable.
- [ ] Correr en CI antes de los E2E.
- [ ] Reporte de cobertura con umbral mínimo (propuesta: 80 % de `lib/` y `api/`).

## Criterios de aceptación

- [ ] Todos los casos anteriores pasan.
- [ ] Cobertura de `api/` y `lib/` ≥ 80 %.
- [ ] La suite no usa servicios externos reales (todo aislado).
- [ ] Falla en CI si algún endpoint se rompe.
