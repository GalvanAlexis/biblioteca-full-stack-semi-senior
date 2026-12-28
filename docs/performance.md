# Rendimiento (ISS-074)

- **Fecha:** 2026-12-28
- **Metodología:** pruebas E2E (Playwright) sobre el servidor local
  (`scripts/serve.mjs`) con el contenido generado por `scripts/build.mjs`.
  El proyecto `desktop` (1440×900) se usó para las mediciones de
  apertura; el LCP se mide con red simulada 4G (latencia 400 ms,
  descarga 1,6 Mbps) mediante CDP.

## Presupuestos

| Métrica | Objetivo |
|---------|----------|
| LCP (landing) | ≤ 2.5 s en 4G simulada |
| INP | ≤ 200 ms |
| CLS | ≤ 0.1 |
| Peso del landing (gzip) | ≤ 200 KB sin contar Markdown |
| Apertura de libro | ≤ 1 s (con Markdown cacheado ≤ 300 ms) |
| Lighthouse móvil (landing) | ≥ 90 |
| Lighthouse móvil (lector/sección) | ≥ 85 |

## Mediciones (Playwright)

| Medida | Resultado | Objetivo | Estado |
|--------|-----------|----------|--------|
| Peso total del landing (gzip) | ≈ 14,6 KB | ≤ 200 KB | PASS |
| LCP en 4G simulada | ≈ 968 ms | ≤ 2.5 s | PASS |
| CLS | ≈ 0.04 | ≤ 0.1 | PASS |
| Apertura de libro (fría) | ≈ 132 ms | ≤ 1 s | PASS |
| Apertura de libro (cacheada) | ≈ 49 ms | ≤ 300 ms | PASS |
| Markdown solicitado solo al abrir un libro | Sí | — | PASS |

Los tests que miden estas cifras están en
`tests/e2e/rendimiento.spec.mjs` (peso gzip, LCP/CLS con red simulada,
carga bajo demanda del Markdown, apertura fría y cacheada).

## Lighthouse móvil (landing)

Configuración móvil (412×823, factor de escala 2), categoría
`performance`:

- Score de performance: 0.97 (≥ 90) — PASS.
- LCP: ≈ 1.5 s.
- CLS: 0.16 (sobre el presupuesto de 0.1; el cambio de layout al
  reemplazar el indicador de carga por la estantería es la causa).

## Lighthouse móvil (lector)

URL: `/leer?libro=01-fundamentos`.

- Score de performance: 0.92 (≥ 85) — PASS.
- LCP: ≈ 2.4 s.
- CLS: 0.

## Notas

- INP no se midió en estas pruebas locales (requiere una herramienta que
  reporte interacciones; se recomienda Lighthouse en CI para cubrirlo).
- El contenido medido es el generado por `scripts/build.mjs` (1 libro,
  10 secciones en el contenido real disponible).
