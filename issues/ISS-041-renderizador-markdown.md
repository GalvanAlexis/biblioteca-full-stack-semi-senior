# ISS-041 — Renderizador Markdown académico

- **Fase:** 4 — Lector
- **Prioridad:** Alta
- **Depende de:** ISS-040
- **Bloquea:** ISS-042, ISS-043, ISS-046
- **Puntos:** 5

## Objetivo

Renderizar los libros Markdown con calidad tipográfica académica: títulos,
tablas, código, citas, ecuaciones simples y notas — y producir un DOM
**estable y anclado** para poder remarcar y enlazar.

## Requisitos funcionales

- [ ] Soporte: encabezados `#`…`######`, párrafos, listas (ordenadas y no),
  enlaces, imágenes, **tablas**, bloques de código con resaltado básico,
  citas (`>`), reglas horizontales, **negritas/cursivas/código inline**,
  tildes y `ñ` correctas (UTF-8).
- [ ] **Frontmatter** (`---`…`---`) leído como metadatos (título, slug,
  secciones) y NO renderizado como texto.
- [ ] Cada encabezado de sección recibe un `id` estable (`slug` del título)
  para anclas e hipervínculos (ISS-046).
- [ ] Separación visual por secciones (cada `h2` inicia una "página" lógica).
- [ ] Bloques de código: scroll interno, botón "copiar".
- [ ] Tablas: scroll horizontal propio (no rompe el layout) + sombra de
  indicador de scroll.
- [ ] Enlaces externos: `target="_blank" rel="noopener noreferrer"`.
- [ ] XSS: el Markdown viene de archivos propios, igualmente **sanitizar**
  el HTML generado (no inyectar scripts).

## Tareas

- [ ] Elegir librería de render (marked / markdown-it / micromark) con
  sanitización (DOMPurify) — documentar elección en ADR.
- [ ] CSS tipográfico académico: interlineado 1.6, jerarquía clara,
  ancho de línea limitado (ISS-033).
- [ ] Precarga/caché de Markdown ya descargado (evitar re-fetch).
- [ ] Generar índice de secciones desde los `h2` (fuente única de verdad).

## Criterios de aceptación

- [ ] Un libro real renderiza sin errores en consola.
- [ ] Cada `h2` tiene `id` único y estable entre recargas.
- [ ] El índice de secciones (ISS-040) coincide con los `h2` renderizados.
- [ ] Ningún `<script>` del Markdown se ejecuta (test con contenido hostil).
- [ ] Tablas y código no causan scroll horizontal en el cuerpo.
- [ ] Las `ñ`, tildes y signos `¿ ¡` se muestran correctos.

## Fuera de alcance

- Selección de texto y remarques (ISS-043/044).
- Hipervínculos cruzados entre libros (ISS-046, requiere el mapa ISS-069).
