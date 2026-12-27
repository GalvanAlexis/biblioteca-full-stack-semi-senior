# ISS-052 — Libro 2: Lenguajes y Paradigmas de Programación

- **Fase:** 5 — Contenido
- **Prioridad:** Alta
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/02-lenguajes.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §2)

1. JavaScript/TypeScript avanzado: tipos estáticos, genéricos, uniones,
   *narrowing*, `unknown` vs `any`.
2. Módulos, closures, ámbito léxico, hoisting.
3. Modelo de ejecución: event loop, microtareas vs. macrotareas, async/await.
4. Prototipos, clases, herencia vs. composición.
5. Type-level: *discriminated unions*, *type guards*, *mapped* y *utility types*.
6. Otros lenguajes: Python (tipado, dataclasses, asyncio, GIL), Java/C#
   (generics, streams, DI), Go (goroutines/channels), SQL como lenguaje.
7. Paradigmas: OOP, funcional (composición, currying, HOF), reactivo
   (RxJS, Flux/Redux), asíncrono no bloqueante.
8. Comparativa de lenguajes: cuándo elegir uno u otro en 2025-2026
   (tabla: ecosistema, rendimiento, casos de uso).
9. Tipado gradual y herramientas de análisis estático.
10. Tendencias: TypeScript como estándar de facto, runtimes modernos
    (Bun, Deno), convergencia de paradigmas.

## Requisitos de calidad

- [ ] Formato según ISS-050 (≥ 10 secciones, ideas clave, autoevaluación).
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:07-frontend#…]]`, `[[libro:08-backend#…]]`,
  `[[libro:03-estructuras-datos#…]]`.
- [ ] Código TypeScript/Python real y ejecutable en esencia.
- [ ] Tablas: paradigmas, lenguajes, event loop.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; secciones alimentan el % de progreso.
- [ ] Hipervínculos cruzados válidos.
- [ ] Contenido vigente 2025-2026, sin tecnologías obsoletas.
