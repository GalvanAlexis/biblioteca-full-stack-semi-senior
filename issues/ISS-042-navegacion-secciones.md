# ISS-042 — Navegación interna por secciones

- **Fase:** 4 — Lector
- **Prioridad:** Alta
- **Depende de:** ISS-041
- **Bloquea:** ISS-045, ISS-047
- **Puntos:** 4

## Objetivo

Poder recorrer toda la información del libro sección por sección, con
desplazamiento ágil y control de lectura.

## Requisitos funcionales

- [ ] **Vista por sección:** al abrir una sección, el scroll parte en su
  encabezado (sin saltos bruscos).
- [ ] **Navegación inferior:** botones grandes "← Anterior" / "Siguiente →"
  fijos en el tercio inferior (ISS-033).
- [ ] **Indicador de posición:** "Sección 4 de 12" + mini barra de avance
  del libro.
- [ ] **Índice flotante:** botón que abre la lista de secciones desde
  cualquier punto (overlay con targets grandes).
- [ ] **Marcar como leída:** botón visible por sección ("✓ Marcar leído" /
  "Desmarcar") — modo editor (ISS-011); en visitante, solo lectura.
- [ ] Al marcar leída → refrescar % de la sección y del libro (ISS-021) y la
  barra global (ISS-047) sin recargar.
- [ ] Al llegar al final de la sección, sugerir "Siguiente" (sin scroll
  automático agresivo).
- [ ] Historial: cada sección tiene su ancla (`#/libro/<slug>#<seccion>`),
  compartir/back funciona.

## Criterios de aceptación

- [ ] Desde cualquier sección, ≤ 2 toques para ir a cualquier otra.
- [ ] "Marcar leído" persiste tras recargar (y en otro dispositivo vía API).
- [ ] Visitante no ve el botón de marcar (verificado en E2E).
- [ ] El % del libro sube/baja inmediatamente al marcar/desmarcar.
- [ ] `back` del navegador vuelve a la sección anterior, no a la landing.
- [ ] Scroll suave respetando `prefers-reduced-motion`.

## Fuera de alcance

- Barras globales de progreso (ISS-047).
- Remarques de texto (ISS-044/045).
