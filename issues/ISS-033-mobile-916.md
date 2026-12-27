# ISS-033 — Mobile-first 9:16 vertical con botones grandes

- **Fase:** 3 — Landing
- **Prioridad:** Alta
- **Depende de:** ISS-030
- **Bloquea:** toda la UI (se verifica en Fase 6)
- **Puntos:** 4

## Objetivo

Fijar el sistema de diseño responsive: el formato principal es **vertical
9:16 (móvil)**, con escritorio como adaptación, y controles grandes y
visibles.

## Especificación de layout

- [ ] **Mobile-first real:** CSS base para 360–430 px; media queries hacia arriba.
- [ ] Viewport objetivo: 9:16 (ej. 405×720). Todo el contenido principal
  cabe sin scroll horizontal.
- [ ] Altura de fila/tarjeta: ≥ 64 px; botones primarios: alto ≥ 48 px,
  ancho preferente ≥ 160 px.
- [ ] Tipografía: cuerpo ≥ 16 px (evita zoom automático en iOS), títulos
  escalados con `clamp()`.
- [ ] Área de lectura: columna de texto ≤ 70 caracteres por línea en
  escritorio; ancho completo con padding en móvil.
- [ ] Zonas de toque en el tercio inferior de la pantalla cuando sea
  posible (alcance del pulgar).
- [ ] Soporte de orientación: vertical optimizada; horizontal funcional
  (no roto).
- [ ] Modo escritorio: contenedor centrado máx. ~1100 px, misma jerarquía.

## Tareas

- [ ] Tokens de diseño (CSS custom properties): espaciado, radios, sombras,
  colores de la paleta de biblioteca + 3 colores de remarque (P1).
- [ ] Componentes base: botón primario/secundario, tarjeta, barra de
  progreso, chip de estado.
- [ ] Safe areas (`env(safe-area-inset-bottom)`) para barras fijas.
- [ ] `prefers-reduced-motion`: desactivar animaciones decorativas.

## Criterios de aceptación

- [ ] Sin scroll horizontal en 360×640, 405×720, 414×896 y 1440×900.
- [ ] Ningún target táctil < 48 px.
- [ ] Contraste de texto ≥ 4.5:1 (verificado con herramienta o ISS-073).
- [ ] La barra de navegación fija no tapa el último elemento con scroll.
- [ ] Animaciones respetan `prefers-reduced-motion`.
- [ ] Prueba manual en navegador móvil real o DevTools device mode.

## Fuera de alcance

- Estilos específicos del lector de texto (ISS-041).
