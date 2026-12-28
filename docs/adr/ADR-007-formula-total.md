# ADR-007 — Fórmula de cálculo del % total

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

El progreso total de la biblioteca debe combinar los % de cada libro
sin redondear por separado.

## Decisión

La fórmula es
`round(100 * ΣreadSections / ΣtotalSections)`, calculada sobre el
total de secciones leídas y el total de secciones de todos los
libros del catálogo.

## Alternativas consideradas

- Media aritmética de los % por libro: descartado (sobreestima y
  mezcla redondeos).

## Consecuencias

- El % total puede no coincidir con el promedio de los % por libro.
- Se definen "leídas" como secciones cuyo slug aparece en
  `readSectionIds`.
