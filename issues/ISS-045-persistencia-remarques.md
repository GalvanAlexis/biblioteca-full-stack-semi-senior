# ISS-045 — Persistencia y re-aplicación de remarques

- **Fase:** 4 — Lector
- **Prioridad:** Alta
- **Depende de:** ISS-044, ISS-020
- **Bloquea:** ISS-070
- **Puntos:** 5

## Objetivo

Que al volver a abrir un libro, **todos los remarques reaparezcan solos**
sobre el texto correcto, aunque la página se recargue o cambie el dispositivo.

## Estrategia (cerrar en ADR-004)

Recomendación: **búsqueda por quote + contexto** con fallback a offsets:

1. Buscar `quote` en la sección usando `prefix`/`suffix` para desambiguar
   repeticiones.
2. Si hay una coincidencia única → envolverla.
3. Si hay varias → usar `startOffset` como desempate; si no coincide,
   tomar la primera coincidencia con el prefijo correcto.
4. Si no hay coincidencias (el texto del libro cambió) → **no romper**:
   listar el remarque como "no disponible" en una zona de avisos, sin crash.

## Tareas

- [ ] Al renderizar cada sección (ISS-041), traer sus highlights
  (`GET /api/highlights?book=`) y envolver los rangos con `<mark data-hl-id>`.
- [ ] Aplicar la clase de color correspondiente (amarillo/verde/azul).
- [ ] Envoltura sobre nodos: manejar selecciones que abarcan varios nodos
  (negritas, código inline) usando `Range` + `surroundContents` con fallback
  manual de nodos.
- [ ] No remarcar dentro de bloques de código ni de enlaces (consistencia con
  ISS-043).
- [ ] Borrar desde la UI: mantener el menú al tocar un remarque existente
  → opción "Quitar" (o re-tocar con el mismo color, ver ISS-044).
- [ ] Caché de highlights por libro durante la sesión.
- [ ] Tests: aplicar → recargar → verificar; quote repetido; quote con
  formato (negrita) en medio; libro editado con el quote perdido.

## Criterios de aceptación

- [ ] Tras aplicar 3 remarques y recargar, los 3 aparecen en el mismo lugar.
- [ ] Funciona en un segundo dispositivo (todo vino de la API).
- [ ] Selección que cruza **negritas** se remarca completa.
- [ ] Quote duplicado en la sección se aplica en la posición correcta.
- [ ] Quote inexistente → aviso, sin error en consola ni UI rota.
- [ ] Visitante no ve ningún remarque (P6).
- [ ] Tests E2E de re-aplicación en Playwright.

## Fuera de alcance

- Exportar/importar remarques.
- Buscar dentro de los remarques.
