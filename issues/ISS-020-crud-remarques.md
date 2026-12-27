# ISS-020 — CRUD de remarques (highlights)

- **Fase:** 2 — API de progreso
- **Prioridad:** Alta
- **Depende de:** ISS-012, ISS-003
- **Bloquea:** ISS-045
- **Puntos:** 4

## Objetivo

Exponer la API que guarda, lista, colorea y borra los remarques de texto
seleccionados en los libros.

## Contrato de API

```
GET    /api/highlights?book=<slug>
  → 200 { highlights: [ { id, sectionId, color, quote, prefix, suffix,
                          startOffset, endOffset, createdAt } ] }

POST   /api/highlights
  body: { bookId, sectionId, color, quote, prefix, suffix,
          startOffset, endOffset }
  → 201 { highlight }   (id generado)
  → 400 validación fallida

PATCH  /api/highlights/:id     body: { color }   → 200
DELETE /api/highlights/:id                    → 204
```

## Reglas de negocio

- `color` ∈ {`yellow`, `green`, `blue`} (azul claro; decisión P1 cerrada).
- `quote` obligatorio, máx. 500 caracteres; validar longitud de offsets.
- Mismo texto remarcado dos veces en la misma sección: si el color es el
  mismo → **toggle off** (se elimina); si es otro color → `PATCH` que
  reemplaza el color (nunca duplica). Comportamiento detallado en ISS-044.
- Borrar un remarque es idempotente: borrar dos veces → `204` en ambos casos.

## Tareas

- [ ] Implementar los 4 endpoints con `requireAuth` en escritura.
- [ ] Validación de entrada con Zod; errores con `{ error: { code, message } }`.
- [ ] Límite global de remarques por usuario (ej. 5000) para evitar abuso.
- [ ] Tests: crear, listar por libro, cambiar color, borrar, doble borrar,
  color inválido, sin sesión, quote demasiado largo.

## Criterios de aceptación

- [ ] Los 6 tests principales pasan en CI.
- [ ] Listar por libro devuelve solo ese libro.
- [ ] Sin sesión → `401` en POST/PATCH/DELETE.
- [ ] Respuesta de validación incluye el campo problemático.
- [ ] El contrato queda documentado (JSDoc o OpenAPI mínimo).

## Fuera de alcance

- Aplicación visual de los remarques en el lector (ISS-045).
