# ISS-072 — Revisión de seguridad

- **Fase:** 6 — QA
- **Prioridad:** Alta
- **Depende de:** Fase 1 y 2
- **Bloquea:** publicación
- **Puntos:** 3

## Objetivo

Revisión de seguridad del sitio antes de publicar (checklist OWASP +
revisión manual del código propio).

## Checklist

### Secretos
- [ ] `grep` de patrones (`sk-`, `password`, `api_key`, tokens) en todo el
  repo y en el historial de git.
- [ ] `.env` fuera del repo; solo `.env.example`.
- [ ] Ninguna variable secreta en el bundle del cliente (`public/`).

### Auth / sesión
- [ ] Cookie `HttpOnly`, `Secure`, `SameSite=Strict`.
- [ ] Password hasheada con argon2/bcrypt (no texto plano, no MD5/SHA1).
- [ ] Rate limit en login probado.
- [ ] Sin *user enumeration* (mensaje idéntico).
- [ ] `SESSION_SECRET` fuerte (≥ 256 bits) y solo en entorno.

### Inyección / XSS
- [ ] Sin SQL concatenado (o sin consultas crudas si KV).
- [ ] Markdown sanitizado (DOMPurify) — test con `<script>` e `onerror=`.
- [ ] Sin `innerHTML` con datos no sanitizados en el cliente.

### Autorización
- [ ] Toda ruta de escritura exige sesión (grep + tests).
- [ ] El endpoint público no filtra datos privados (remarques).

### Headers / red
- [ ] Cabeceras de seguridad: CSP, X-Content-Type-Options,
  Referrer-Policy, frame-ancestors.
- [ ] CORS restringido si aplica.
- [ ] Rate limit en endpoints públicos (evitar abuso).

### Dependencias
- [ ] `npm audit` sin vulnerabilidades críticas; Dependabot activo.

## Criterios de aceptación

- [ ] Checklist completa en verde.
- [ ] Cero hallazgos críticos; los medios tienen plan y fecha.
- [ ] Informe en `docs/seguridad.md` con fecha y revisor.
