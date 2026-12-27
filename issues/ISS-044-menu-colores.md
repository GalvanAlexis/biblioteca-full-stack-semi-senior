# ISS-044 — Menú de 3 círculos de color sobre la selección

- **Fase:** 4 — Lector
- **Prioridad:** Alta
- **Depende de:** ISS-043, pregunta P1 (cerrada en ISS-002)
- **Bloquea:** ISS-045
- **Puntos:** 4

## Objetivo

Al terminar de seleccionar texto, mostrar un menú flotante con **3 círculos
de color** para remarcar la selección de un toque.

## Diseño

- Tres círculos grandes (diámetro ≥ 40 px, con padding táctil ≥ 48 px):
  - 🟡 **Amarillo** — *importante / clave*
  - 🟢 **Verde claro** — *aprendido / entendido*
  - 🔵 **Azul claro** — *referencia / para consultar* (confirmado, P1)
- Cada círculo con `aria-label` descriptivo y tooltip en escritorio.
- Forma: fila compacta con sombra, esquinas redondeadas, estilo acorde a la
  biblioteca (ISS-033).
- Posicionamiento junto a la selección, con colapso al viewport (ISS-043).

## Comportamiento

- [ ] Tocar un círculo → aplica el color a la selección **inmediatamente**
  (optimistic UI) y llama a `POST /api/highlights` (ISS-020).
- [ ] Si el texto ya estaba remarcado con ese mismo color → **quitar** el
  remarque (toggle), llamando a `DELETE`.
- [ ] Si estaba con otro color → cambia el color (`PATCH`).
- [ ] Cerrar el menú al aplicar, con feedback breve (p. ej. el texto queda
  resaltado y el menú se desvanece).
- [ ] Si la API falla → revertir el resaltado y mostrar aviso reintentable.
- [ ] Visitante → el menú no aparece (ISS-011/043).
- [ ] Estados de foco visibles en los círculos (teclado: Tab + Enter).

## Tareas

- [ ] Componente `HighlightMenu` (HTML/CSS/JS).
- [ ] Integración con la capa de datos (ISS-020/045).
- [ ] Paleta de los 3 colores como tokens (ISS-033) con contraste suficiente
  para que el texto encima siga siendo legible (verificar ≥ 4.5:1).
- [ ] Tests E2E: aplicar cada color, toggle off, cambio de color, API caída.

## Criterios de aceptación

- [ ] Tras seleccionar texto, los 3 círculos aparecen y son tocables.
- [ ] Cada círculo produce su color de resaltado correcto en el texto.
- [ ] Tocar el mismo color dos veces elimina el remarque.
- [ ] En un solo toque se remarcas y persiste (visible tras recargar, vía ISS-045).
- [ ] Visitante no ve el menú.
- [ ] Los 3 colores cumplen contraste con el texto encima.

## Fuera de alcance

- Re-aplicación de remarques existentes al cargar (ISS-045).
