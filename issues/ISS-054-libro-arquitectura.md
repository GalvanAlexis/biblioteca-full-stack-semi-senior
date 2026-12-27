# ISS-054 — Libro 4: Arquitectura de Software

- **Fase:** 5 — Contenido
- **Prioridad:** Alta
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/04-arquitectura.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §4)

1. Patrones GoF — creacionales (con reservas al Singleton), estructurales,
   de comportamiento (tabla con contexto de uso).
2. Patrones de aplicación: Repository, Unit of Work, Service Layer, DAO.
3. Dependency Injection e IoC (ejemplos en NestJS/Spring/ASP.NET).
4. Facade, Gateway, Anti-Corruption Layer en integraciones.
5. Feature flags, branch by abstraction.
6. Monolito modular → microservicios: strangler fig, sagas,
   choreography vs. orchestration.
7. DDD táctico: bounded context, lenguaje ubicuo, entidades, value
   objects, agregados (nivel intermedio).
8. Mensajería: colas, exchange, dead-letter, garantías de entrega
   (at-least-once, exactly-once, idempotencia).
9. Contratos de API y compatibilidad hacia atrás.
10. Tendencias 2025-2026: platform engineering, arquitecturas modulares
    monolíticas, event-driven en el edge, IA en decisiones arquitectónicas.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:09-apis#…]]`, `[[libro:10-devops#…]]`,
  `[[libro:01-fundamentos#…]]`, `[[libro:16-emergentes#…]]`.
- [ ] Tablas: GoF por categoría, monolito vs. microservicios, messaging
  guarantees.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos.
- [ ] Vigencia 2025-2026 verificada.
