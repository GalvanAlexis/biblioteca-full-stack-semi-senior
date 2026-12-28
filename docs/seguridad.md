# Revisión de seguridad (ISS-072)

- **Fecha:** 2026-12-28
- **Revisor:** equipo de desarrollo
- **Alcance:** sitio estático (`public/`), backend serverless (`api/`,
  `lib/`) y servidor local (`scripts/serve.mjs`).

## Resumen

No se han encontrado hallazgos críticos. Los hallazgos medios/altos
conocidos están listados en el apartado de seguimiento.

## Checklist

### Secretos

- [x] `grep` de patrones (`sk-`, `api_key`, `password = "..."`) en el
  repositorio: sin coincidencias en código.
- [x] `.env` no está en el repositorio; solo `.env.example` está versionado.
- [x] Ninguna variable secreta en el bundle del cliente (`public/`).

### Auth / sesión

- [x] Cookie `HttpOnly`, `SameSite=Strict`, `Path=/`; `Secure` cuando la
  petición es segura o en producción. TTL 30 días.
- [x] Password hasheada con bcrypt (o SHA-256 legado) en `ADMIN_PASSWORD_HASH`.
- [x] Rate limit en login: 5 intentos / 15 min por IP; el login correcto
  reinicia el contador.
- [x] Mensajes de error genéricos para credenciales inválidas (sin
  user enumeration).
- [x] `SESSION_SECRET` de al menos 32 caracteres (ver `.env.example`).

### Inyección / XSS

- [x] Sin SQL concatenado (sin consultas crudas; KV por clave).
- [x] Markdown sanitizado con DOMPurify antes de renderizar en
  `public/js/reader.js`.
- [x] El cliente usa `textContent`/`innerHTML` solo con fragmentos ya
  sanitizados (`escaparHtml`).

### Autorización

- [x] Toda ruta de escritura (alta/baja de secciones y resaltados) exige
  sesión (`requireAuth`).
- [x] `GET /api/highlights` sin sesión → 401; los endpoints públicos de
  progreso (`GET /api/progress`, `GET /api/progress/total`) no exponen
  datos privados (solo porcentajes y contadores).

### Headers / red

- [x] CSP del servidor local, `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Resource-Policy`
  y `X-Frame-Options: DENY` en la capa HTTP local.
- [x] CORS no permite orígenes externos en peticiones con `Origin`.
- [x] Rate limit en endpoints públicos (300 req/min por IP).

### Dependencias

- [x] `npm audit` sin vulnerabilidades (después de retirar `lighthouse`,
  usado solo de forma aislada para la medición de ISS-074).

## Hallazgos conocidos

| # | Severidad | Descripción | Acción |
|---|-----------|-------------|--------|
| 1 | Media | En la medición de Lighthouse (ISS-074) la CLS del landing fue 0.16, sobre el presupuesto de 0.1, por el cambio de layout al reemplazar el indicador de carga por la estantería. | Pendiente de mejora en la carga de la portada. |

## Verificación

- `npm audit` → 0 vulnerabilidades.
- Tests unitarios/integración: `npm test` (69/69).
- E2E de seguridad: login inválido/válido, logout, `GET /api/auth/me`,
  endpoints de progreso y highlights con y sin sesión (cobertura en
  `tests/api.test.mjs`).
