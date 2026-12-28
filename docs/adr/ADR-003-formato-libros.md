# ADR-003 — Formato de los libros

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

Los libros deben poder cargarse como texto plano y convertirse en
HTML, con identidad (bookId, título), secciones y enlaces
entre libros.

## Decisión

Cada libro es un archivo Markdown con frontmatter (`bookId`, `number`,
`título`, `subtitle`, `estimatedMinutes`) y secciones como encabezados
`##`. Los hipervínculos entre libros se escriben como
`[[libro:slug#seccion]]`.

## Alternativas consideradas

- JSON como formato: descartado (los libros son texto abierto y
  versionable).
- Sintaxis de enlaces Markdown `[texto](ruta)`: descartado, el
  enlace cruzado necesita el slug de sección.

## Consecuencias

- El renderizado usa `marked` con `gfm` y sanitización con DOMPurify.
- Los slugs de secciones se generan a partir del título.
