# ISS-061 — Libro 11: Calidad de Software y Testing

- **Fase:** 5 — Contenido
- **Prioridad:** Media
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/11-testing.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §11)

1. Pirámide de testing: unitario, integración, E2E, contratos, carga —
   qué aporta cada uno y coste/beneficio.
2. Mocks vs. stubs vs. fakes; cuándo mockear y cuándo no.
3. Tests E2E con Playwright: fixtures, page objects, estabilidad anti-flaky.
4. Tests de contrato (pact), tests de carga (k6, Artillery).
5. TDD: ciclo rojo-verde-refactor; cobertura como métrica incompleta
   (criterio: casos de negocio).
6. Tests deterministas: sin tiempo/red/orden; snapshot y property-based
   testing (concepto).
7. Estática: linters, formateadores, type checkers en CI; análisis de
   dependencias (npm audit, Dependabot).
8. Code review: qué buscar (corrección, legibilidad, seguridad,
   rendimiento, pruebas); convención de comentarios (qué/por qué).
9. Testing de IA: evals, golden datasets, regresión de prompts — nivel
   introductorio 2026.
10. Tendencias: testing en la era de agentes de código, flaky test
    management, coverage en monorepos.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:01-fundamentos#…]]`, `[[libro:10-devops#…]]`,
  `[[libro:16-emergentes#…]]`.
- [ ] Código de tests real (Vitest/Jest/Playwright).

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; contenido vigente 2025-2026.
