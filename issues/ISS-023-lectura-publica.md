# ISS-023 — Endpoint público de solo lectura (visitantes)

- **Fase:** 2 — API de progreso
- **Prioridad:** Media
- **Depende de:** ISS-021, ISS-022
- **Bloquea:** ISS-030 (mostrar % en la landing para visitantes)
- **Puntos:** 2

## Objetivo

Definir exactamente qué pueden ver los visitantes (los demás) sin
autenticación. **P6 cerrada (2026-12-27).**

## Alcance decidido (P6)

**Los visitantes SÍ ven:**
- % total de progreso (ISS-022)
- % por libro y contador de secciones leídas/no leídas (sin detalle de
  fechas)

**Los visitantes NO ven:**
- el texto remarcado (highlights)
- la fecha de cada remarque
- ninguna operación de escritura

## Tareas

- [ ] Confirmar que `GET /api/progress/total` no filtra datos privados
  (revisar la respuesta: sin `userId`, sin citas de texto).
- [ ] `GET /api/progress?book=` es **público** (opción A adoptada): devuelve
  solo % y contadores, nunca `highlights`.
- [ ] Asegurar que ningún endpoint de lectura público devuelva `highlights`.
- [ ] Documentar el contrato público en el README de la API.

## Criterios de aceptación

- [ ] Con `curl` sin cookies se obtiene el % total y los % por libro.
- [ ] Con `curl` sin cookies, `/api/highlights` → `401`.
- [ ] Test E2E: en ventana anónima, la landing muestra los % pero ningún
  texto remarcado.
- [ ] El contrato público queda escrito en `docs/api.md`.

## Fuera de alcance

- Control anti-bots/abuso del endpoint público (si se necesita, ISS-074).
