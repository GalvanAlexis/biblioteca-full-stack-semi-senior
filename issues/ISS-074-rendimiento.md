# ISS-074 — Rendimiento y Core Web Vitals

- **Fase:** 6 — QA
- **Prioridad:** Media
- **Depende de:** Fase 4 y 5 (contenido completo)
- **Bloquea:** publicación
- **Puntos:** 2

## Objetivo

Asegurar que la biblioteca cargue rápido en móvil (9:16) con 18 libros de
contenido extenso.

## Objetivos de presupuesto

| Métrica | Objetivo |
|---------|----------|
| LCP (landing) | ≤ 2.5 s en 4G simulada |
| INP | ≤ 200 ms |
| CLS | ≤ 0.1 |
| Peso landing (gzip) | ≤ 200 KB sin contar Markdown |
| Markdown por libro | se carga solo al abrirlo, con cache |
| Tiempo de apertura de libro | ≤ 1 s (con Markdown ya cacheado ≤ 300 ms) |

## Tareas

- [ ] Cargar Markdown **bajo demanda** + caché en cliente (ISS-041).
- [ ] Preload selectivo del libro recordado (ISS-032) si ahorra tiempo.
- [ ] Assets estáticos con `Cache-Control` adecuado + hash de versión.
- [ ] CSS/JS mínimo; sin librerías pesadas en el bundle inicial.
- [ ] Lighthouse móvil en landing, índice y sección: performance ≥ 90.
- [ ] Medir apertura real de libro en dispositivo (o emulación con red
  lenta).
- [ ] Revisar el impacto de los 18 libros en el fetch del agregado
  (cache por request — ISS-022).

## Criterios de aceptación

- [ ] Lighthouse móvil ≥ 90 en landing y ≥ 85 en una sección de libro.
- [ ] Presupuestos de tabla cumplidos.
- [ ] Sin regresiones de LCP en comparación con la medición anterior
  (guardar baseline en `docs/performance.md`).
- [ ] Ningún fetch redundante en la ruta landing → libro → sección.
