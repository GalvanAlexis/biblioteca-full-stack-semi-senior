# ISS-032 — Navegación global y buscador de la biblioteca

- **Fase:** 3 — Landing
- **Prioridad:** Media
- **Depende de:** ISS-031
- **Bloquea:** comodidad de uso cruzado entre libros
- **Puntos:** 3

## Objetivo

Poder viajar fácilmente entre la información de todos los libros: navegación
siempre presente y un buscador que encuentre libros y secciones.

## Tareas

- [ ] **Barra de navegación fija** (bottom bar en móvil / top en escritorio)
  con botones grandes:
  - "Biblioteca" (volver a la landing)
  - "Libro actual" (último visitado)
  - "Buscar"
  - "% total" (acceso al progreso global)
- [ ] **Buscador global:**
  - busca por título de libro, número y título de sección
  - resultados en lista grande, con % del libro
  - búsqueda sin acentos ("base de datos" encuentra "bases de datos")
  - abre en el índice del libro (ISS-040) o en la sección (ISS-042)
- [ ] **Historial de navegación:** back/forward del navegador respeta la
  vista (landing ↔ índice ↔ sección) usando History API / hash routing.
- [ ] **Último libro leído** recordado (localStorage) para retomar rápido.
- [ ] Índice completo del libro siempre accesible desde cualquier sección
  (botón "Índice" grande).

## Criterios de aceptación

- [ ] Desde cualquier punto del lector, en ≤ 2 toques se llega a cualquier
  otro libro.
- [ ] El buscador responde en < 100 ms con 18 libros indexados.
- [ ] Búsqueda sin acentos ni mayúsculas funciona.
- [ ] El botón "atrás" del navegador vuelve a la vista anterior (no sale
  de la app).
- [ ] La barra de navegación no tapa contenido (padding en el cuerpo).
- [ ] Todos los targets ≥ 48 px.

## Fuera de alcance

- Búsqueda dentro del **texto** de los libros (versión futura).
- Remarques en los resultados.
