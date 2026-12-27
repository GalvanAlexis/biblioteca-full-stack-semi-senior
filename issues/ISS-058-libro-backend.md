# ISS-058 — Libro 8: Backend

- **Fase:** 5 — Contenido
- **Prioridad:** Media
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/08-backend.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §8)

1. HTTP y servidor: semántica de métodos, idempotencia, ciclo de vida de
   una petición (middleware, filters, interceptors).
2. Resiliencia: timeouts, reintentos, circuit breaker, backoff exponencial
   con jitter.
3. Streaming de respuestas, WebSockets, Server-Sent Events; cuándo usar
   cada uno.
4. CORS, preflight, límites de tamaño de cuerpo.
5. Patrones de diseño de backend: capas, DI, DTOs, mappers, validación con
   schemas (Zod/Pydantic), manejo centralizado de errores.
6. Idempotencia keys en escrituras; procesamiento asíncrono: workers,
   colas, job schedulers, reintentos.
7. Auth y autorización: sesiones vs. JWT, refresh tokens y rotación,
   OAuth 2.0, OIDC, RBAC/ABAC, MFA, rate limiting.
8. Frameworks: Express/Fastify/NestJS, FastAPI/Django, Spring Boot,
   ASP.NET Core — tabla comparativa y cuándo elegir.
9. APIs de terceros: manejo de errores, degradación, webhooks entrantes.
10. Tendencias 2025-2026: runtimes modernos, tRPC/RPC tipado, IA como
    dependencia del backend (LLM APIs, streaming), platform-agnostic.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:09-apis#…]]`, `[[libro:12-seguridad#…]]`,
  `[[libro:10-devops#…]]`.
- [ ] Código real (TS/Python) y tablas comparativas.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; contenido vigente 2025-2026.
