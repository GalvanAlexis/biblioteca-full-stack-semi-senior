# ISS-073 — Accesibilidad y contraste

- **Fase:** 6 — QA
- **Prioridad:** Media
- **Depende de:** Fase 3 y 4
- **Bloquea:** publicación
- **Puntos:** 2

## Objetivo

Verificar WCAG 2.2 nivel AA en la landing y el lector.

## Checklist

- [ ] Contraste de texto ≥ 4.5:1; texto grande/UI components ≥ 3:1
  (verificar los 3 colores de remarque con el texto encima).
- [ ] Targets táctiles ≥ 48×48 px (WCAG 2.2 2.5.8).
- [ ] Navegación completa por teclado: Tab, Enter, Escape cierra menús.
- [ ] `:focus-visible` claro en todos los elementos interactivos.
- [ ] Orden de encabezados lógico (un `h1` por vista).
- [ ] ARIA: `role="progressbar"` con valores, `aria-label` en los círculos
  de color, menú de remarque como `role="menu"` o toolbar con labels.
- [ ] El menú de colores no tapa la selección ni se sale del viewport.
- [ ] Imágenes/iconos decorativos con `aria-hidden`; meaning-bearing con
  texto alternativo.
- [ ] Zoom al 200 % sin pérdida de funcionalidad.
- [ ] axe-core en CI (sin violaciones serias).

## Criterios de aceptación

- [ ] axe-core: 0 violaciones críticas/serias en landing e índice y en
  una sección de libro con remarques.
- [ ] Prueba manual con teclado de los 3 flujos principales.
- [ ] Checklist documentado en `docs/accesibilidad.md`.
