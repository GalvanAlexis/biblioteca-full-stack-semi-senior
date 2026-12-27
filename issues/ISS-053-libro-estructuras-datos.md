# ISS-053 — Libro 3: Estructuras de Datos y Algoritmos

- **Fase:** 5 — Contenido
- **Prioridad:** Alta
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 5

## Objetivo

Generar `content/03-estructuras-datos.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §3)

1. Arrays, listas enlazadas, pilas, colas, deques.
2. Tablas hash: colisiones, resize, funciones de hash.
3. Árboles: BST, AVL, rojo-negro, heaps.
4. Grafos: representación, BFS, DFS, Dijkstra (nivel Semi Senior).
5. Estructuras especializadas: tries, skip lists, B-trees (concepto).
6. Complejidad Big-O: tiempo y espacio, cómo analizar código real.
7. Ordenamiento: quicksort, mergesort, radix — cuándo aplicar cada uno.
8. Búsqueda: lineal, binaria, en grafos.
9. Patrones de resolución: two pointers, sliding window, divide &
   conquer, greedy, DP básica, recursión vs. iteración.
10. Práctica tipo LeetCode Easy/Medium: enfoque por patrones (no
    memorización) y su rol en entrevistas 2025-2026.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:06-bases-datos#indexes]]` (índices B-tree),
  `[[libro:13-rendimiento#…]]`, `[[libro:16-emergentes#…]]`.
- [ ] Tablas: Big-O de estructuras, ordenamientos, patrones.
- [ ] Pseudocódigo o TS en los algoritmos clave.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos.
- [ ] Contenido vigente y aplicado al desarrollo full stack real.
