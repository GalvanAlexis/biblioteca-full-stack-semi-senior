# ISS-070 — Tests E2E con Playwright

- **Fase:** 6 — QA
- **Prioridad:** Alta
- **Depende de:** Fase 4 completa
- **Bloquea:** cierre del proyecto
- **Puntos:** 4

## Objetivo

Cubrir con Playwright los flujos críticos de la biblioteca en **modo touch
(móvil 9:16) y modo mouse (escritorio)**.

## Flujos a cubrir (mínimo)

1. **Visitante:** abre la landing → ve 18 tarjetas y el % total → abre un
   libro → navega secciones → **no** ve controles de remarque ni de marcar.
2. **Login:** con credenciales válidas → modo editor visible; con
   credenciales inválidas → error genérico.
3. **Editor abre libro → marcar sección leída** → % del libro y % total
   suben → recargar → persiste.
4. **Selección + remarque (mouse):** seleccionar texto con el mouse →
   aparecen 3 círculos → elegir amarillo → texto resaltado → recargar →
   el resaltado reaparece.
5. **Selección + remarque (touch):** long-press en emulador touch → menú →
   elegir verde → persiste.
6. **Toggle:** remarcar con el mismo color dos veces → se quita.
7. **Hipervínculo cruzado:** seguir un `[[libro:…]]` → llega al libro
   destino en la sección correcta → "volver" regresa a la posición.
8. **Navegación global:** desde cualquier vista, ≤ 2 toques a otro libro.

## Tareas

- [ ] Config de Playwright: proyecto `mobile` (viewport 405×720, hasTouch)
  y `desktop` (1440×900).
- [ ] Helpers: login como admin, seed de progreso limpio entre tests.
- [ ] Ejecución en CI en cada PR (junto a ISS-004).
- [ ] Screenshots en fallo + trace on-first-retry.

## Criterios de aceptación

- [ ] Los 8 flujos pasan en ambos proyectos.
- [ ] Ningún test depende de datos de otro (aislamiento).
- [ ] El suite corre en < 5 min en CI.
- [ ] Cero tests flaky en 3 corridas consecutivas.
