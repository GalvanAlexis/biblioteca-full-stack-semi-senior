# ISS-040 — Vista índice del libro al seleccionarlo

- **Fase:** 4 — Lector
- **Prioridad:** Alta
- **Depende de:** ISS-031
- **Bloquea:** ISS-041, ISS-042
- **Puntos:** 3

## Objetivo

Al tocar/clickear una tarjeta, abrir el **índice de ese libro**: título,
descripción, % de progreso y la lista de secciones navegables.

## Tareas

- [ ] Ruta por libro: `#/libro/<slug>` (hash routing, ver ISS-032).
- [ ] Cabecera: número y título del libro, botón "← Biblioteca" grande.
- [ ] Barra de progreso del libro (%) + contador "X de Y secciones leídas".
- [ ] Lista de secciones con:
  - número de sección y título
  - indicador leído/no leído (check o círculo)
  - target táctil ≥ 48 px
  - al tocar → abrir esa sección (ISS-042)
- [ ] Estado de carga al traer el Markdown (skeleton de filas).
- [ ] Estado de error (archivo no disponible) con botón reintentar/volver.
- [ ] Botón grande "Empezar a leer" o "Continuar" que abra la primera
  sección no leída.

## Criterios de aceptación

- [ ] Desde la landing, ≤ 1 toque abre el índice del libro.
- [ ] El índice muestra las secciones **reales** del Markdown (no hardcodeado).
- [ ] El % del libro coincide con `GET /api/progress?book=`.
- [ ] "Continuar" lleva a la primera sección no leída; si está completo,
  dice "Libro completado".
- [ ] Funciona con teclado y con touch.
- [ ] Botón "←" siempre visible sin scroll.

## Fuera de alcance

- Renderizado del contenido (ISS-041).
- Remarques (ISS-044/045).
