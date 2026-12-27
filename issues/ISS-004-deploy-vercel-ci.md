# ISS-004 — Deploy base en Vercel y CI

- **Fase:** 0 — Fundación
- **Prioridad:** Alta
- **Depende de:** ISS-001
- **Bloquea:** validación en producción de todas las fases
- **Puntos:** 2

## Objetivo

Tener el sitio desplegado en Vercel desde el primer día, con pipeline de
integración que ejecute lint y tests en cada PR.

## Tareas

- [ ] Configurar `vercel.json` (rutas de `api/`, headers de caché para
  estáticos, redirecciones).
- [ ] Conectar el repo a Vercel (preview en PR, producción en `main`).
- [ ] Configurar variables de entorno en Vercel: `SESSION_SECRET`,
  credenciales de admin, credenciales de DB — **nunca** en el repo.
- [ ] GitHub Actions (o equivalente): en cada PR → `lint` + `typecheck` +
  `test`; fallo bloquea el merge.
- [ ] Despliegue de una página de salud (`/api/health`) que responda `200`.
- [ ] Configurar dominio/URL base documentada en README.

## Criterios de aceptación

- [ ] Un PR mergeado genera deploy de preview automáticamente.
- [ ] `main` despliega a producción.
- [ ] La app responde `200` en `/api/health` en producción.
- [ ] Ninguna variable sensible está en el repo ni en el bundle del cliente
  (verificado: buscar claves en `public/`).
- [ ] El pipeline falla si hay errores de lint o tests.

## Fuera de alcance

- Monitoreo y alertas (posterior).
- Optimización de rendimiento (ISS-074).
