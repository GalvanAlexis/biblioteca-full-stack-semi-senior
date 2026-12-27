# ISS-063 — Libro 13: Rendimiento y Optimización

- **Fase:** 5 — Contenido
- **Prioridad:** Media
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/13-rendimiento.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §13)

1. Complejidad algorítmica aplicada a código de producción.
2. Frontend: bundle size, lazy loading, code splitting, image optimization
   (AVIF/WebP, `srcset`), virtualization, debounce/throttle, evitar
   re-renders, web vitals.
3. Backend: N+1 queries, eager/lazy loading, connection pooling, batching,
   pagination.
4. Base de datos: índices, query plans, slow query logs, particionamiento.
5. Caché: estrategias, invalidación, coherencia, cache stampede.
6. Red: HTTP/2 y HTTP/3, keep-alive, compresión (gzip/brotli), CDN,
   pagination, preconnect/prefetch.
7. Métricas: latencia p50/p95/p99, throughput, saturación; medir antes de
   optimizar (profiling, flamegraphs, DevTools).
8. Rendimiento en móvil 9:16: presupuesto de bytes y de tiempo.
9. Serverless: cold starts, tamaño de bundle de funciones.
10. Tendencias 2025-2026: INP como métrica central, edge computing,
    RUM (real user monitoring), optimización para IA/LLM streaming.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:07-frontend#…]]`, `[[libro:06-bases-datos#…]]`,
  `[[libro:10-devops#…]]`.
- [ ] Tablas: métricas de Web Vitals, estrategias de caché.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; contenido vigente 2025-2026.
