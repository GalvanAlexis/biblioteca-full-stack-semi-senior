# ADR-006 — Selección de librería de Markdown y sanitización

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

El renderizado de Markdown en el cliente debe ser seguro (el contenido
de los libros es de dominio, no de usuario) y ligero.

## Decisión

Se usa `marked` con `gfm` para el parseo y DOMPurify con perfiles
fijos (`html`) para la sanitización. El resultado se inserta con
fragmentos ya sanitizados (`escaparHtml`); no se permite HTML sin
sanitizar.

## Alternativas consideradas

- `markdown-it`: descartado (misma función, más dependencias).
- Sanitizar después de insertar: descartado (XSS).

## Consecuencias

- Los vendor (`marked`, `DOMPurify`) se sirven desde `public/vendor/`.
- Las etiquetas peligrosas (`style`, `form`, `input`, `button`,
  `textarea`, `select`) y atributos `style` están prohibidas en el
  renderizado.
