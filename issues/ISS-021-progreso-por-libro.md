# ISS-021 — Progreso por libro (%)

- **Fase:** 2 — API de progreso
- **Prioridad:** Alta
- **Depende de:** ISS-012, ISS-003
- **Bloquea:** ISS-022, ISS-047
- **Puntos:** 3

## Objetivo

Registrar qué secciones están leídas y calcular el porcentaje de
completado de cada libro (definición de P3: secciones leídas / totales).

## Contrato de API

```
GET    /api/progress?book=<slug>
  → 200 { bookId, totalSections, readSections, percent }   // 0–100, entero

POST   /api/progress              body: { bookId, sectionId }        // marcar leído
  → 204   (idempotente: marcar dos veces no duplica)

DELETE /api/progress              body: { bookId, sectionId }        // desmarcar
  → 204
```

## Tareas

- [ ] Endpoints protegidos con `requireAuth`.
- [ ] `totalSections` se deriva del frontmatter del libro (ISS-050/ADR-003),
  no de la DB — así el % es correcto aunque cambie el progreso guardado.
- [ ] Caché en memoria del conteo de secciones por libro (los Markdown no
  cambian durante el request).
- [ ] Validar que `bookId` y `sectionId` existan en el catálogo de libros
  (rechazar basura con `400`).
- [ ] Tests: marcar, desmarcar, doble marcar (sin duplicar), libro inexistente,
  sección inexistente, % con 0 y con 100.

## Criterios de aceptación

- [ ] `percent` siempre entero entre 0 y 100.
- [ ] Marcar la misma sección dos veces deja `readSections` igual.
- [ ] El cálculo usa las secciones **reales** del libro actual.
- [ ] Desmarcar reduce el % correctamente.
- [ ] Sin sesión → `401`.

## Fuera de alcance

- El total global (ISS-022) y la UI de barras (ISS-047).
