# ISS-031 — Tarjetas de libro seleccionables (touch + mouse)

- **Fase:** 3 — Landing
- **Prioridad:** Alta
- **Depende de:** ISS-030
- **Bloquea:** ISS-032, ISS-040
- **Puntos:** 4

## Objetivo

Cada uno de los 18 puntos del índice es una **tarjeta-libro** seleccionable
tanto con el dedo (touch) como con el puntero (mouse), que al activarse abre
el índice de ese libro.

## Requisitos funcionales

- [ ] 18 tarjetas: número (01–18), título del tema, % de progreso propio
  (mini-barra), y estado visual (sin empezar / en curso / completo).
- [ ] Área táctil mínima **48×48 px** (WCAG 2.2 target size).
- [ ] Interacción unificada:
  - **touch:** `pointerdown`/`pointerup` con tolerancia a movimiento
    (para no disparar al hacer scroll).
  - **mouse:** `click` + estados `hover` y `:focus-visible`.
  - usar eventos **Pointer Events** para cubrir ambos con un solo código.
- [ ] Estados: normal, hover, foco, activo (presionado), cargando (si el
  índice del libro se precarga).
- [ ] Feedback visual inmediato (< 100 ms) al tocar.
- [ ] Accesibilidad: la tarjeta es un `<button>` o `<a>` (rol nativo),
  accesible por teclado (Tab + Enter), `aria-label` con título y %.

## Tareas

- [ ] Componente `BookCard` (JS vanilla o template reutilizable).
- [ ] Delegación de eventos en el contenedor (un solo listener).
- [ ] Al activar → emitir navegación a la vista índice del libro (ISS-040),
  con transición suave.
- [ ] Actualizar el % de la tarjeta sin recargar (tras marcar una sección).

## Criterios de aceptación

- [ ] Tocar la tarjeta en un teléfono (o emulador touch) abre el libro.
- [ ] Clic con mouse abre el libro; hover muestra elevación/sombra.
- [ ] Con teclado: Tab hasta la tarjeta, Enter abre.
- [ ] Hacer scroll sobre una tarjeta **no** la activa.
- [ ] El target size cumple 48 px en 360 px de ancho.
- [ ] Test E2E: activar 3 tarjetas distintas por cada modalidad.

## Fuera de alcance

- El contenido del índice (ISS-040).
- Buscador/filtrado (ISS-032).
