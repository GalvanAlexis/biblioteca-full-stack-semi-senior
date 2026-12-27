# ISS-068 — Libro 18: Matriz de Autoevaluación

- **Fase:** 5 — Contenido
- **Prioridad:** Baja
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 3

## Objetivo

Generar `content/18-autoevaluacion.md`: el libro final que convierte la
matriz del índice académico en una **herramienta interactiva de
autoevaluación** (con su propio % de progreso).

## Alcance del contenido (índice académico, §18)

1. Cómo usar la matriz: los 3 niveles de dominio (explicar, implementar,
   justificar frente a alternativas).
2. Tabla de las 17 áreas con los 3 niveles (reutilizar el índice).
3. Qué significa cada nivel con criterios observables por área
   (p. ej. "implementar SQL" = modelar, indexar, optimizar un query real).
4. Ruta de estudio recomendada: orden de lectura de los 18 libros según
   nivel actual (junior → semi senior).
5. Criterio de nivel Semi Senior alcanzado (del índice).
6. Preguntas de entrevista tipo por área (3–5 por área para las áreas
   principales).
7. Plan de 90 días de estudio sugerido.
8. Cómo mantener el nivel: fuentes, comunidad, práctica deliberada.
9. Errores comunes de autoevaluación (sesgo de sobreconfianza).
10. Cierre del plan: siguiente paso hacia Senior.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados: a **todos los libros** al menos una vez
  (es el libro índice) — cuidar que `validate:content` pase.
- [ ] La tabla de áreas debe reflejar el índice académico actualizado.
- [ ] Preguntas de entrevista con respuestas guía breves.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa (incluye enlaces a los 17 libros
  restantes).
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Sus secciones alimentan su propio % en la landing.
