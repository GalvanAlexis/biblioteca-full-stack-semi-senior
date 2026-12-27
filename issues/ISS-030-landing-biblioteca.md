# ISS-030 — Landing con estética de biblioteca

- **Fase:** 3 — Landing
- **Prioridad:** Alta
- **Depende de:** ISS-001
- **Bloquea:** ISS-031, ISS-033, ISS-040
- **Puntos:** 4

## Objetivo

Crear la página principal: una **biblioteca** donde los 18 puntos del índice
académico están representados como **libros**, y donde se muestra el progreso
global.

## Estructura de la landing

1. **Cabecera de biblioteca:** título "Biblioteca — Full Stack Semi Senior",
   subtítulo académico, y el **% total** grande y visible (ISS-022).
2. **Barra de sesión:** botón "Entrar" (visitante) / etiqueta "Tú" + "Salir"
   (editor) — ISS-011.
3. **Estantería:** grid de 18 tarjetas-libro (ISS-031), numeradas 01…18,
   cada una con: número del índice, título, % propio y estado.
4. **Pie:** enlace al índice académico original y créditos.

## Tareas

- [ ] HTML semántico (`header`, `main`, `nav`, `footer`).
- [ ] Paleta de biblioteca: maderas/oscuras cálidas con contraste AA en texto
  (verificar con ISS-073). Botones grandes y visibles (ISS-033).
- [ ] Cargar el desglose de libros desde `GET /api/progress/total` al montar.
- [ ] Estados de carga (skeleton) y de error (reintento) del fetch.
- [ ] Diseño responsive: mobile-first con soporte 9:16 y escritorio.
- [ ] Cachear el desglose en el cliente durante la sesión (no refetch por
  cada navegación).

## Criterios de aceptación

- [ ] La landing carga con 18 tarjetas (mientras existan; tolera faltantes).
- [ ] El % total se muestra en primer plano, sin hacer scroll.
- [ ] Sin conexión a la API → mensaje de error con botón "Reintentar".
- [ ] HTML semántico y un solo `h1`.
- [ ] Funciona a 360×640 (móvil) y a 1440×900 (escritorio) sin scroll
  horizontal.
- [ ] Lighthouse móvil: performance ≥ 85, a11y ≥ 90.

## Fuera de alcance

- Comportamiento de las tarjetas (ISS-031).
- Buscador (ISS-032).
