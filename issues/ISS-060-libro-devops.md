# ISS-060 — Libro 10: DevOps e Infraestructura

- **Fase:** 5 — Contenido
- **Prioridad:** Media
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/10-devops.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §10)

1. Git avanzado: ramas (feature/fix, PR + squash, rebase), merge vs.
   rebase, conflictos, historia limpia, amend, cherry-pick, bisect, blame.
2. Hooks de pre-commit y revisión de PR.
3. Docker: imágenes, capas, multi-stage builds, .dockerignore, volúmenes,
   redes, usuario no-root, healthchecks.
4. Docker Compose: orquestación local multi-servicio.
5. Kubernetes conceptos: Pod, Deployment, Service, Ingress,
   ConfigMap/Secret, probes, autoscaling.
6. Nube (AWS/Azure/GCP): cómputo, almacenamiento, red, IAM; serverless:
   funciones, cold start, event-driven.
7. Infrastructure as Code: Terraform/Pulumi (conceptos).
8. CI/CD: pipeline por defecto, trunk-based vs. git-flow, feature flags,
   azul/verde, canary, rolling update, rollback.
9. Observabilidad: logs estructurados, métricas (p50/p95/p99), distributed
   tracing con OpenTelemetry, SLIs/SLOs/SLAs, error budgets.
10. Tendencias 2025-2026: platform engineering, GitOps, OpenTelemetry como
    estándar, CD continuo en edge/Vercel-like.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:11-testing#…]]`, `[[libro:13-rendimiento#…]]`,
  `[[libro:04-arquitectura#…]]`.
- [ ] Comandos reales en bloques de código; tablas comparativas.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; contenido vigente 2025-2026.
