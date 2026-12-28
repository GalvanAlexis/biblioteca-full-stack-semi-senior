# ADR-002 — Estrategia de sesión

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

El modo editor debe identificarse de forma segura entre peticiones sin
exponer credenciales ni exponer el token al JavaScript del cliente.

## Decisión

La sesión se guarda en una cookie `session` (`HttpOnly`,
`SameSite=Strict`, `Path=/`), con `Secure` en peticiones seguras y en
producción. El token es `base64url(payload).base64url(HMAC-SHA256)`
firmado con `SESSION_SECRET`, con TTL de 30 días
(`Max-Age=2592000`). El login acepta como máximo 5 intentos fallidos
en 15 minutos por IP.

## Alternativas consideradas

- `localStorage` con JWT: descartado (vulnerable a XSS).
- Sesión server-side con Redis: descartado (el proyecto ya usa KV).

## Consecuencias

- El cliente no maneja credenciales; el servidor firma el token.
- El secreto `SESSION_SECRET` debe mantenerse en el entorno.
