# ISS-057 — Libro 7: Frontend

- **Fase:** 5 — Contenido
- **Prioridad:** Alta
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/07-frontend.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §7)

1. Fundamentos web: HTML semántico, modelo de documentos, DOM.
2. CSS: box model, flexbox, grid, cascade, especificidad, custom
   properties, layers (`@layer`).
3. Responsive design, mobile-first, unidades relativas, container queries.
4. HTTP/HTTPS, rendering pipeline, critical rendering path.
5. Web APIs: Storage, Fetch, IntersectionObserver, Web Workers,
   VisualViewport, Pointer Events.
6. Framework principal (React) a fondo: hooks, effects y dependencias,
   keys y listas, rendimiento (memo, virtualization), Suspense, error
   boundaries.
7. TanStack Query: caché de servidor, reintentos, dedupe, optimistic updates.
8. Router y rendering: SSR/SSG/ISR, React Server Components, meta-frameworks
   (Next.js, Remix/TanStack Start).
9. Estados de la UI: local, de servidor, de URL, compartido.
10. Calidad de frontend: ESLint hooks, bundle analysis, tree shaking,
    Core Web Vitals (LCP, INP, CLS).
11. Alternativas a conocer: Vue 3, Angular, Svelte — cuándo elegir.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:05-patrones-frontend#…]]`, `[[libro:13-rendimiento#…]]`,
  `[[libro:11-testing#…]]`.
- [ ] Tablas: rendering modes, Web Vitals, frameworks 2026.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; tecnología 2025-2026.
