# ISS-046 — Hipervínculos a otras partes de la biblioteca

- **Fase:** 4 — Lector
- **Prioridad:** Alta
- **Depende de:** ISS-041, ISS-042
- **Bloquea:** ISS-069
- **Puntos:** 4

## Objetivo

Que los libros estén **interconectados**: palabras/frases con hipervínculo
que viajan a otras secciones o a otros libros de la biblioteca entera.

## Tipos de enlace

| Tipo | Ejemplo | Destino |
|------|---------|---------|
| **Interno al libro** | `[índice de tablas](#seccion-tablas)` | `h2` de la misma sección/libro |
| **Entre libros** | `[[libro:06-bases-datos#indexes]]` o sintaxis equivalente | otra sección de otro libro |
| **Externo** | `[MDN](https://…)` | nueva pestaña (ISS-041) |

## Tareas

- [ ] Definir la sintaxis de enlace cruzado en los libros (ADR-003):
  propuesta `[[libro:<slug>#<seccion>]]` renderizada como enlace interno.
- [ ] Interceptar la navegación de enlaces internos → router de la app
  (ISS-032/042) sin recargar la página.
- [ ] Al navegar por enlace cruzado: abrir el libro destino en la sección
  correcta y **resaltar brevemente** el encabezado de llegada.
- [ ] Botón "Volver al origen" tras seguir un enlace cruzado (no perder el
  contexto de lectura).
- [ ] Validación en build: todo `[[libro:…]]` apunta a un slug/sección que
  existe → fallar el build si hay enlace roto (guardia en CI).
- [ ] Los enlaces internos funcionan también desde el modo visitante.

## Criterios de aceptación

- [ ] Un enlace cruzado lleva del libro A al libro B en ≤ 1 toque, sin
  recarga completa.
- [ ] "Volver" regresa exactamente a la posición de lectura anterior.
- [ ] Enlace roto detectado por la guardia de CI (test con un enlace malo).
- [ ] Los enlaces se ven como enlaces (subrayado/color + foco visible).
- [ ] Teclado: Tab hasta el enlace, Enter navega.
- [ ] En móvil, el destino abre con el encabezado visible (sin scroll raro).

## Fuera de alcance

- Generar automáticamente el mapa de enlaces (ISS-069, Fase 5).
- Sugerencias "relacionado" automáticas.
