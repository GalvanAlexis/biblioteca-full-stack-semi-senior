# ISS-059 — Libro 9: APIs e Integración

- **Fase:** 5 — Contenido
- **Prioridad:** Media
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/09-apis.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §9)

1. Diseño REST: recursos, pluralización, versionado, códigos de estado,
   envelopes, errores uniformes.
2. Paginación (offset vs. cursor), filtrado, ordenamiento, sparse fieldsets.
3. HATEOAS (concepto), idempotencia en POST/PUT.
4. GraphQL: esquema, resolvers, N+1 y DataLoader, query cost, cuando
   elegirlo sobre REST.
5. gRPC: protobuf, HTTP/2, streaming, codegen; tRPC: tipado E2E en TS.
6. Webhooks: firmas (HMAC), reintentos, verificación, replay protection.
7. Contratos de API: OpenAPI, AsyncAPI, schema-first, consumer-driven
   contracts.
8. Compatibilidad hacia atrás y degradación elegante.
9. Integración de servicios: pagos (Stripe), correo, almacenamiento
   (S3), rate limiting y errores de terceros.
10. Tendencias 2025-2026: OpenAPI 3.1, APIs para agentes de IA, RPC
    tipado, versionado por contenido.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:08-backend#…]]`, `[[libro:04-arquitectura#…]]`,
  `[[libro:12-seguridad#…]]`.
- [ ] Ejemplos OpenAPI/JSON real; tablas de códigos HTTP.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; contenido vigente 2025-2026.
