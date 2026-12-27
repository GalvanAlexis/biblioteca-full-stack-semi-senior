# ISS-043 — Selección de texto con touch y mouse

- **Fase:** 4 — Lector
- **Prioridad:** Alta
- **Depende de:** ISS-041
- **Bloquea:** ISS-044
- **Puntos:** 5

## Objetivo

Implementar la selección de texto confiable en **mobile (touch)** y
**escritorio (mouse)**, y detectar cuándo termina para mostrar el menú de
colores (ISS-044).

## Desafíos técnicos clave

- En mobile, la selección nativa compite con el scroll: usar la selección
  nativa (`window.getSelection()`) y detectar el fin por `pointerup`,
  `touchend` y `selectionchange` con *debounce*.
- Diferenciar **toque simple** (navegar) de **mantener para seleccionar**
  (long-press ~350 ms) y de **arrastre de selección**.
- El menú no debe aparecer al tocar enlaces, código ni botones.

## Tareas

- [ ] Detectar selección no vacía dentro del área de contenido del libro.
- [ ] Extraer de la selección: `quote` (texto exacto), `startOffset`,
  `endOffset` relativos al contenedor de la sección, y `prefix`/`suffix`
  (≈30 chars de contexto) para re-aplicación (ADR-04).
- [ ] Elemento que cruza dos secciones: **recortar al rango dentro de la
  sección** (no se permite un remarque a caballo de dos secciones).
- [ ] Posicionar el menú junto a la selección, con colapso a la parte
  visible (que no se salga del viewport 9:16).
- [ ] En escritorio: aparecer al soltar el botón del mouse; también con
  click derecho (context menu custom) — opcional.
- [ ] En móvil: aparecer tras long-press + levantar el dedo; evitar que
  el teclado/selector nativo lo tape (usar `VisualViewport` si existe).
- [ ] Cerrar al tocar fuera, al scrollear o al empezar otra selección.
- [ ] Modo visitante: no mostrar el menú (ISS-011).

## Criterios de aceptación

- [ ] Seleccionar una frase con mouse muestra el menú en ≤ 100 ms.
- [ ] Seleccionar con long-press en emulador touch muestra el menú.
- [ ] Hacer scroll durante la selección no deja el menú flotando mal ubicado.
- [ ] Seleccionar un enlace o un bloque de código **no** abre el menú.
- [ ] El `quote` extraído coincide exactamente con el texto visible.
- [ ] Visitante: nunca aparece el menú.
- [ ] Test E2E en ambas modalidades (mouse y touch del Playwright).

## Fuera de alcance

- Aplicar el color y persistir (ISS-044, ISS-045).
