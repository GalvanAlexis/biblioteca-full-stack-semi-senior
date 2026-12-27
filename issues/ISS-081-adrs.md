# ISS-081 — Registro de decisiones (ADR)

- **Fase:** Documentación
- **Prioridad:** Media
- **Depende de:** ISS-002
- **Bloquea:** entrega
- **Puntos:** 2

## Objetivo

Completar y mantener el registro de decisiones de arquitectura para que el
proyecto sea auditable y mantenible.

## Contenido esperado en `docs/adr/`

- [ ] ADR-001: Arquitectura general (estático + serverless + DB ligera)
- [ ] ADR-002: Estrategia de sesión (cookie firmada, TTL)
- [ ] ADR-003: Formato de los libros (Markdown + frontmatter) y sintaxis de
      hipervínculos `[[libro:…]]`
- [ ] ADR-004: Estrategia de remarcado (quote + prefijo/sufijo con fallback
      a offsets)
- [ ] ADR-005: Motor de base de datos (decidido: Vercel KV; alternativas
      descartadas documentadas)
- [ ] ADR-006: Selección de librería de Markdown y sanitización
- [ ] ADR-007: Fórmula de cálculo del % total
- [ ] ADR-008: Definición de "completado" (sección leída)

Cada ADR con: **contexto · decisión · alternativas consideradas ·
consecuencias**.

## Criterios de aceptación

- [ ] Los 8 ADR existen y están enlazados desde el README.
- [ ] Ninguna decisión de las preguntas P1–P6 queda sin ADR.
- [ ] ADRs con fecha y estado (propuesto / aceptado / deprecado).
