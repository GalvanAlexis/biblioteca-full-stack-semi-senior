# ISS-055 — Libro 5: Patrones de Diseño de Frontend

- **Fase:** 5 — Contenido
- **Prioridad:** Alta
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/05-patrones-frontend.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §5)

1. Componentes: presentación vs. contenedor, composición sobre herencia.
2. Estado global: Context, Redux, Zustand, Signals — cuándo usar cada uno
   (tabla comparativa 2026).
3. Patrones de datos: container/query component, custom hooks.
4. Renderizado: virtual DOM, reconciliación, memoización — y alternativas
   (signals, Svelte runes, Solid) en 2025-2026.
5. Server Components vs. Client Components; frontera de serialización.
6. Formularios: controlado vs. no controlado, validación con schemas
   (Zod/React Hook Form), form libraries.
7. Accesibilidad (a11y): ARIA, teclado, contraste, foco — patrones de
   componente accesible.
8. Navegación: routing basado en archivos, lazy loading, code splitting.
9. Gestión de datos remotos: TanStack Query, caché, optimistic updates.
10. Tendencias: React 19+ (hooks nuevos, `use`), meta-frameworks,
    islands/hydration, diseño de sistemas de componentes.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:07-frontend#…]]`, `[[libro:11-testing#…]]`,
  `[[libro:13-rendimiento#…]]`.
- [ ] Tablas comparativas de librerías de estado y de render.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; tecnología 2025-2026.
