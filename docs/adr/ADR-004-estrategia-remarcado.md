# ADR-004 — Estrategia de remarcado

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

Un resaltado se aplica sobre una selección de texto dentro de un libro.
El cliente conoce el rango (`startOffset`/`endOffset`) pero el texto
del libro puede cambiar; por tanto el resaltado debe ser identificable
y recuperable.

## Decisión

- Los colores son solo `yellow` (importante) y `green` (aprendido); el
  tercer color (azul claro) fue descartado (P1).
- Al crear un resaltado se envían `quote`, `prefix`, `suffix`,
  `startOffset` y `endOffset`; se exige
  `endOffset - startOffset === quote.length`.
- El remarcado se guarda en el servidor (`POST /api/highlights`) y se
  puede quitar re-tocando la misma selección con el mismo color
  (toggle).
- Al renderizar, el texto del libro se busca por quote + prefijo/sufijo;
  si hay varias coincidencias se usa `startOffset` como desempate; si no
  hay coincidencias, el resaltado se muestra como "no disponible"
  sin romper la vista.

## Alternativas consideradas

- Solo quote sin offsets: descartado (ambigüedad con texto repetido).
- Solo offsets sin quote: descartado (no sirve para mostrar el
  texto resaltado).

## Consecuencias

- Los rangos se calculan sobre el HTML renderizado de la sección.
- Los resaltados se validan en el servidor antes de persistir.
