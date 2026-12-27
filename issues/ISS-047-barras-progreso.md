# ISS-047 — Barras de progreso (libro y total)

- **Fase:** 4 — Lector
- **Prioridad:** Alta
- **Depende de:** ISS-021, ISS-022
- **Bloquea:** ISS-074 (medición final)
- **Puntos:** 3

## Objetivo

Mostrar siempre a la vista los dos números de porcentaje:
1. **% del libro actual** (en el lector e índice del libro).
2. **% total del plan Semi Senior** (landing + barra global persistente).

## Requisitos

- [ ] **En el lector:** barra compacta superior con % del libro + "Sección
  X de Y"; actualización inmediata al marcar leída (ISS-042).
- [ ] **Global persistente:** chip/badge con el % total visible en la
  navegación (ISS-032) desde cualquier vista.
- [ ] **Landing:** % total grande (ISS-030) + mini barra por tarjeta (ISS-031).
- [ ] Animación de transición suave del valor (sin conteos largos
  distractores; respetar `prefers-reduced-motion`).
- [ ] Estado accesible: `role="progressbar"` con `aria-valuenow/min/max` y
  `aria-label` descriptivo.
- [ ] Consistencia: el mismo número en landing, tarjeta, lector y badge
  (misma fuente de datos: ISS-021/022).
- [ ] Tras marcar una sección, actualizar **ambos** porcentajes sin
  recargar y sin doble fetch (un solo refetch o actualización optimista
  con reconciliación).

## Tareas

- [ ] Componente `ProgressBar` reutilizable (libro/total/tarjeta).
- [ ] Módulo de estado de progreso (`store`) con suscripción de vistas.
- [ ] Tests: marcar → % libro y % total suben; desmarcar → bajan; recargar
  → mismos valores.

## Criterios de aceptación

- [ ] El % total es visible en todas las vistas principales.
- [ ] Al marcar una sección, ambos % cambian en < 300 ms.
- [ ] Los valores coinciden siempre con la API (sin drift).
- [ ] Barra legible en 9:16 sin ocupar > 12 % de la altura.
- [ ] Cumple `aria` y contraste.

## Fuera de alcance

- Recordatorios de estudio o streaks (futuro).
