# ADR-008 — Definición de "completado"

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

"Completado" se usa para decidir qué secciones se muestran como leídas
y cómo se calculan los porcentajes.

## Decisión

"Completado" = sección marcada como leída (botón "Marcar sección como
leída" o toggle). Los resaltados (colores) no afectan al %: una
sección se considera leída por separado de tener resaltados.

## Alternativas consideradas

- Completado = al menos un resaltado en la sección: descartado.
- Completado = % del libro = 100 %: descartado (la definición explícita
  de la sección es más precisa).

## Consecuencias

- El botón de marcar/desmarcar actualiza el progreso del libro y el
  total.
