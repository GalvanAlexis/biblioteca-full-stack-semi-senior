# ISS-051 — Libro 1: Fundamentos de Ingeniería de Software

- **Fase:** 5 — Contenido
- **Prioridad:** Alta
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/01-fundamentos.md` siguiendo la guía ISS-050, extenso y
académico, con tecnología y tendencias de mercado 2025-2026.

## Alcance del contenido (desde el índice académico, §1)

1. Principios SOLID con ejemplos de código reales (TS/JS) y anti-patrones.
2. DRY, KISS, YAGNI, principio de menor asombro; cuándo aplicarlos.
3. Acoplamiento y cohesión; separación de capas.
4. Programación orientada a tipos y diseño por contrato.
5. Inmutabilidad y programación funcional pura.
6. Manejo de errores: excepciones vs. result types; propagación vs.
   supresión.
7. Logging estructurado y observabilidad (métricas, trazas, logs) —
   con OpenTelemetry en mente.
8. Patrones arquitectónicos de código: capas, hexagonal (*ports &
   adapters*), modular monolito vs. microservicios (criterios de decisión).
9. Event-driven architecture, CQRS y Event Sourcing (nivel intermedio).
10. Documentación técnica: ADRs, diagramas C4, README, changelog.

## Requisitos de calidad

- [ ] ≥ 10 secciones `##`, 600–1000 palabras por sección (ISS-050).
- [ ] Tablas: SOLID (principio → problema → ejemplo), monolito vs.
  microservicios, excepciones vs. result types.
- [ ] ≥ 1 bloque de código por sección donde aplique (TypeScript).
- [ ] Cierre por sección: "Ideas clave" + "Autoevaluación rápida".
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:04-arquitectura#…]]`, `[[libro:14-metodologias#…]]`,
  `[[libro:11-testing#…]]`.
- [ ] Tendencias 2025-2026: IA asistiendo en revisiones, arquitecturas
  modulares, observabilidad desde el diseño.
- [ ] Español académico con ñ y tildes; sin emojis.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] El libro renderiza en el lector sin errores (ISS-041).
- [ ] Su índice (≥ 10 secciones) alimenta correctamente el % de progreso.
- [ ] Los 3+ hipervínculos cruzados apuntan a secciones existentes.
- [ ] Revisión de contenido: sin información obsoleta ni enlaces externos rotos.
