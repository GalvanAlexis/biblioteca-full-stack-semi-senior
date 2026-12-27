# ISS-050 — Plantilla, estilo y guía de autoría de los libros

- **Fase:** 5 — Contenido
- **Prioridad:** Alta
- **Depende de:** ISS-002 (ADR-003)
- **Bloquea:** ISS-051 … ISS-068
- **Puntos:** 4

## Objetivo

Definir el **formato exacto** que debe cumplir cada libro Markdown, para que
18 libros generados (por LLM o a mano) sean uniformes, navegables,
remarcables y con hipervínculos válidos.

## Formato de archivo

```markdown
---
bookId: 06-bases-datos
number: 6
title: Bases de Datos
subtitle: SQL, NoSQL, índices, transacciones y caché
estimatedMinutes: 90
---

# Bases de Datos

<introducción académica, 2–3 párrafos>

## 1. Fundamentos del modelo relacional
…contenido…

## 2. Diseño de esquemas
…contenido…
```

## Reglas (verificables en CI)

- [ ] **≥ 10 secciones `##`** por libro (P4); numeradas `## 1.`, `## 2.`…
- [ ] `bookId` coincide con el nombre del archivo (sin `.md`).
- [ ] Frontmatter completo y válido (validar con schema en build).
- [ ] **Un solo `#` (h1)** por archivo; `###` permitidos dentro de secciones.
- [ ] Cada sección ≥ 300 palabras; objetivo 600–1000 (extenso, académico).
- [ ] Contenido **actualizado a 2025-2026**: tecnologías y tendencias de
  mercado vigentes; nada obsoleto (ej. no recomendar AngularJS, CRA, jQuery
  como opción principal).
- [ ] Uso obligatorio de: **tablas comparativas**, **listas**, al menos un
  **bloque de código** con ejemplo real, y **bloques "Por qué importa"**.
- [ ] Tono: académico y profesional, en **español con ñ y tildes**,
  sin emojis.
- [ ] Cierre de cada sección con: "Ideas clave" (3–5 bullets) y
  "Autoevaluación rápida" (2–3 preguntas).
- [ ] **Hipervínculos internos:** ≥ 3 por libro a otros libros con la
  sintaxis de ISS-046 (`[[libro:<slug>#<seccion>]]`).
- [ ] Sin enlaces externos rotos (check en CI con validación de HEAD).
- [ ] Archivo 40–100 KB (extenso pero no interminable).

## Tareas

- [ ] Escribir `content/PLANTILLA.md` con la estructura de arriba.
- [ ] Escribir `docs/guia-autoria.md` con ejemplos de sección completa
  (buena y mala).
- [ ] Script `npm run validate:content` que verifique todas las reglas.
- [ ] Añadir la validación al CI (ISS-004).

## Criterios de aceptación

- [ ] `npm run validate:content` pasa con `content/PLANTILLA.md` de ejemplo.
- [ ] El script detecta (y falla ante): frontmatter inválido, < 10
  secciones, h1 duplicado, enlace cruzado roto.
- [ ] La guía de autoría contiene al menos una sección modelo completa.
- [ ] El LLM generador recibirá: este issue + la guía + el índice académico.

## Fuera de alcance

- Escribir los 18 libros (ISS-051…068).
