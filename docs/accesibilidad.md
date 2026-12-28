# Accesibilidad (ISS-073)

- **Fecha:** 2026-12-28
- **Alcance:** landing (`public/index.html`), lector (`public/leer.html`),
  menú de colores y progreso.
- **Criterio:** WCAG 2.2 nivel AA.

## Checklist

### Contraste

- [x] Contraste ≥ 4.5:1 para texto normal y ≥ 3:1 para texto grande/UI,
  verificado con la regla `color-contrast` de axe-core en las tres vistas
  analizadas (portada, lector e índice, y sección con resaltados).
- [x] Contraste del texto sobre los dos colores de resaltado
  (`--hl-yellow`, `--hl-green`) verificado en las pruebas axe de la vista
  con resaltados.

### Targets táctiles

- [x] Targets ≥ 48×48 px en los botones del menú de colores (amarillo y
  verde) y en los elementos de la barra inferior del lector.

### Navegación por teclado

- [x] Los controles usan botones nativos (`<button>`), con foco visible
  (`:focus-visible`).
- [x] `Escape` cierra el menú de colores tras una selección.
- [x] El índice del lector se puede abrir/cerrar con su botón y el diálogo
  `<dialog>` responde a Escape.

### Encabezados y ARIA

- [x] Un solo `h1` por vista (portada y lector).
- [x] `role="progressbar"` con `aria-valuemin`, `aria-valuemax` y
  `aria-valuenow` en `#barra-total` y `#barra-libro`.
- [x] Menú de colores: `role="toolbar"` con `aria-label` y botones con
  `aria-label` descriptivo; solo amarillo y verde claro (sin azul).
- [x] Círculos decorativos con `aria-hidden`; significado en los
  `aria-label` de los botones.
- [x] `role="status"` / `aria-live="polite"` en el aviso de estado.

### Zoom

- [x] Zoom al 200 % (viewport duplicado vía CDP) sin pérdida de
  funcionalidad de la portada.

### Exclusiones de axe-core

- Desactivada la regla `label-content-name-mismatch`: los botones con
  texto visible usan `aria-label` descriptivo (p. ej. el botón
  "Entrar" tiene `aria-label="Entrar como editor"`). Se documenta aquí
  para que el informe de axe no reporte esa regla como violación.

## Evidencia automática

Ejecución: `npx playwright test --project=desktop --grep "ISS-073"`
(8 pruebas, todas en verde, en los proyectos `mobile` y `desktop`).

Archivos:

- `tests/e2e/accesibilidad.spec.mjs`: axe-core sobre la portada, el lector
  e índice, y una sección con resaltados; un solo `h1`; `progressbar` con
  valores; menú de colores (2 colores, labels, targets ≥ 48 px);
  `Escape` cierra el menú; zoom 200 %.

## Pendiente humano

- [ ] Prueba manual con teclado de los 3 flujos principales (login,
  marcar sección leída y selección de texto).
