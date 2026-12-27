# ISS-022 — Progreso total Semi Senior (%)

- **Fase:** 2 — API de progreso
- **Prioridad:** Alta
- **Depende de:** ISS-021
- **Bloquea:** ISS-023, ISS-047
- **Puntos:** 2

## Objetivo

Calcular el segundo número de porcentaje: el avance total del plan
"Semi Senior — Full Stack", agregando los 18 libros.

## Contrato de API

```
GET    /api/progress/total
  → 200 {
      percent,                 // 0–100, entero
      books: [ { bookId, title, totalSections, readSections, percent } ],
      readSections, totalSections
    }
```

## Fórmula (adoptada; fijar en ADR-007)

Ponderación uniforme por sección (todas las secciones pesan igual):

```
percent = round(100 * Σ readSections / Σ totalSections)
```

Alternativa descartada (documentar por qué): promedio simple de los % por
libro, que sobrerrepresenta libros cortos.

## Tareas

- [ ] Endpoint público (funciona sin sesión — ISS-023).
- [ ] Calcular con los frontmatters de los libros disponibles; tolerar que
  aún no existan los 18 (progreso parcial correcto).
- [ ] Incluir el desglose por libro en la respuesta (la landing lo muestra).
- [ ] Cachear el agregado por request (no re-leer 18 archivos por query).
- [ ] Tests: 0 libros, 1 libro completo, mezcla, redondeo (ej. 1/3 → 33).

## Criterios de aceptación

- [ ] La suma de secciones del desglose coincide con los totales individuales.
- [ ] Responde sin autenticación.
- [ ] El % nunca supera 100 ni es negativo.
- [ ] Funciona con 1, 5 o 18 libros presentes.

## Fuera de alcance

- UI (ISS-047) y cacheo en cliente.
