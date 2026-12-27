# ISS-064 — Libro 14: Metodologías y Proceso de Desarrollo

- **Fase:** 5 — Contenido
- **Prioridad:** Baja
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 3

## Objetivo

Generar `content/14-metodologias.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §14)

1. Ágil: Scrum (roles, artifacts, ceremonias), Kanban, WIP limits.
2. Historias de usuario, definition of done, acceptance criteria.
3. Estimación: story points, planning poker, tamaños pequeños de entrega.
4. Clean code: nombres descriptivos, funciones cortas, eliminación de
   duplicación.
5. Refactoring seguro con red de pruebas.
6. Dependencias y versionado semántico (semver).
7. Code ownership compartido y documentation as code.
8. Retrospectivas y mejora continua.
9. Flujo de trabajo con agentes de IA: revisiones, calidad, ownership
   humano (tendencia 2025-2026).
10. Entrega continua en productos pequeños; DORA metrics (concepto).

## Requisitos de calidad

- [ ] Formato según ISS-050 (≥ 10 secciones — si el alcance no llega,
  ampliar con: gestión de deuda técnica, RACI, flujos de bug triage).
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:01-fundamentos#…]]`, `[[libro:11-testing#…]]`,
  `[[libro:17-transversales#…]]`.
- [ ] Tablas: Scrum vs. Kanban, definition of done modelo.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; perspectiva 2025-2026.
