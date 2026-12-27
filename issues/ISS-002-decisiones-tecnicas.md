# ISS-002 — Decisiones técnicas y ADR inicial

- **Fase:** 0 — Fundación
- **Prioridad:** Alta
- **Depende de:** ISS-001 (decisión P1–P6 ya cerrada en README)
- **Bloquea:** ISS-003, ISS-041, ISS-044, ISS-050
- **Puntos:** 3

## Objetivo

Registrar como ADR las decisiones ya cerradas (P1–P6) y las técnicas
derivadas, para que cada issue posterior tenga un marco único y verificable.

## Tareas

- [x] P1–P6 cerradas (ver tabla en README, 2026-12-27):
  - **P1 — Tercer color de remarque:** azul claro. Significado: amarillo =
    importante, verde claro = aprendido, azul claro = referencia.
  - **P2 — Motor de DB:** Vercel KV.
  - **P3 — "Completado":** sección marcada como leída; % = secciones leídas /
    totales (los remarques no afectan al %).
  - **P4 — Mínimo de secciones por libro:** 10.
  - **P5 — Framework frontend:** HTML/CSS/JS vanilla.
  - **P6 — Visibilidad para visitantes:** solo % y mapa de secciones, sin
    texto remarcado.
- [ ] ADR-001: arquitectura general (estático + serverless + DB ligera).
- [ ] ADR-002: estrategia de sesión (cookie httpOnly firmada con HMAC, TTL).
- [ ] ADR-003: formato de los libros (Markdown con frontmatter: id, título,
  secciones, número de página/sección para progreso).
- [ ] ADR-004: estrategia de remarcado (rangos de texto por offset/selector
  estable frente a *text quote* + XPath; ver ISS-045).
- [ ] Definir estrategia de versionado del contenido (¿los libros cambian
  después de publicados? → los remarques deben sobrevivir a ediciones).

## Criterios de aceptación

- [ ] Existe `docs/adr/` con ADR-001 a ADR-004 redactados (contexto,
  decisión, alternativas, consecuencias).
- [ ] Las decisiones P1–P6 quedan reflejadas en los ADRs (sin decisiones
  ambiguas en ningún issue posterior).
- [ ] Decisiones revisadas antes de implementar ISS-003.

## Fuera de alcance

- Implementación de la sesión o la DB (issues de Fase 1 y 2).
