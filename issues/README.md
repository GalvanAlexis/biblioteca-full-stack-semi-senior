# ISS — Biblioteca Full Stack Semi Senior · Índice de Issues

> **Proyecto:** Web lector de Markdown con remarques de texto, estilo biblioteca,
> 18 libros (uno por sección del índice académico), con login y progreso.
> **Despliegue:** Vercel.
> **Metodología:** Issues numerados `ISS-XXX`, cada uno con objetivo, tareas,
> criterios de aceptación y dependencias. Un LLM o un humano puede tomar
> **un issue a la vez** y generar/implementar el código a partir de él.

---

## Arquitectura decidida (opción B)

- **Frontend:** sitio estático (HTML/CSS/JS) — archivos Markdown del contenido se renderizan en el cliente.
- **Backend:** funciones serverless de Vercel (`/api/*`).
- **Base de datos:** DB ligera gestionada por Vercel (ver ISS-003; recomendación: Vercel KV).
- **Auth:** un único usuario administrador (tú), credenciales en variables de entorno; los visitantes ven el progreso en modo solo lectura.

---

## Flujo de trabajo

1. Las **decisiones P1–P6 ya están cerradas** (ver "Decisiones cerradas" abajo): no hay ambigüedad pendiente.
2. Ejecutar fases en orden (0 → 1 → 2 → 3 → 4 → 6); la **Fase 5 (contenido)** puede ir en paralelo desde el ISS-050.
3. Cada issue se implementa en una rama `tipo/ISS-XXX` y se cierra con PR.
4. Un issue está **terminado** solo si todos sus criterios de aceptación están verificados.

---

## Decisiones cerradas (2026-12-27)

| # | Pregunta | Decisión |
|---|----------|----------|
| P1 | **Tercer color del círculo.** | **Azul claro** (`#bfe3f7` / token `blue`). Significado: amarillo = importante, verde claro = aprendido, azul claro = referencia. |
| P2 | **Motor de base de datos.** | **Vercel KV** (Redis). Un solo usuario: se guarda JSON por libro/usuario. |
| P3 | **Qué significa "completado".** | Botón **"Marcar sección como leída"**. `%` del libro = secciones leídas / secciones totales (del frontmatter). Los remarques no afectan al `%`. |
| P4 | **Secciones por libro.** | Mínimo **10 secciones `##`** por libro (ver ISS-050). |
| P5 | **Framework frontend.** | **HTML/CSS/JS vanilla** (sin framework). Deploy estático simple. |
| P6 | **Qué ven los visitantes.** | Ven `%` total, `%` por libro y mapa secciones leídas/no leídas. **No** ven el texto remarcado ni fechas de remarques. |

Estas decisiones se documentan como ADRs en ISS-081 (ADR-005 motor DB, ADR-007 fórmula %, ADR-008 definición de completado).

---

## Grafo de dependencias

```
FASE 0 (fundación)
  ISS-001 Repo y estructura
  ISS-002 Decisiones técnicas (ADR)          [depende de ISS-001; P1–P6 ya cerradas]
  ISS-003 Esquema de base de datos            [depende de ISS-002]
  ISS-004 Deploy base en Vercel + CI          [depende de ISS-001]
        │
FASE 1 (auth)
  ISS-010 Login/logout API                    [depende de ISS-003]
  ISS-011 Sesión en cliente (editor/visitante)[depende de ISS-010]
  ISS-012 Endpoints protegidos                [depende de ISS-010]
        │
FASE 2 (API de progreso)
  ISS-020 CRUD de remarques                   [depende de ISS-012]
  ISS-021 Progreso por libro                  [depende de ISS-012]
  ISS-022 Progreso total Semi Senior          [depende de ISS-021]
  ISS-023 Lectura pública (visitantes)        [depende de ISS-021, ISS-022]
        │
FASE 3 (landing)
  ISS-030 Landing estilo biblioteca           [depende de ISS-001]
  ISS-031 Tarjetas de libro interactivas      [depende de ISS-030]
  ISS-032 Navegación global y buscador        [depende de ISS-031]
  ISS-033 Mobile-first 9:16 y táctil          [depende de ISS-030]
        │
FASE 4 (lector)
  ISS-040 Vista índice del libro              [depende de ISS-031]
  ISS-041 Renderizador Markdown académico     [depende de ISS-040]
  ISS-042 Navegación interna por secciones    [depende de ISS-041]
  ISS-043 Selección de texto (touch/mouse)    [depende de ISS-041]
  ISS-044 Menú de 3 círculos de color         [depende de ISS-043, P1]
  ISS-045 Persistencia de remarques           [depende de ISS-044, ISS-020]
  ISS-046 Hipervínculos cruzados entre libros [depende de ISS-041, ISS-042]
  ISS-047 Barras de progreso (libro + total)  [depende de ISS-021, ISS-022]
        │
FASE 5 (contenido) — paralela desde ISS-050
  ISS-050 Plantilla y guía de autoría         [depende de ISS-002]
  ISS-051 … ISS-068 → un issue por libro (18) [depende de ISS-050]
  ISS-069 Mapa de hipervínculos entre libros   [depende de ISS-051…068 parcial]
        │
FASE 6 (QA)
  ISS-070 Tests E2E (Playwright)              [depende de Fase 4]
  ISS-071 Tests de API                        [depende de Fase 2]
  ISS-072 Revisión de seguridad               [depende de Fase 1, 2]
  ISS-073 Accesibilidad y contraste           [depende de Fase 3, 4]
  ISS-074 Rendimiento / Core Web Vitals       [depende de Fase 4, 5]
        │
DOCS
  ISS-080 README y guía de uso
  ISS-081 Registro de decisiones (ADR)
```

---

## Registro de issues

### Fase 0 — Fundación
| ID | Título | Prioridad | Estado |
|----|--------|-----------|--------|
| [ISS-001](ISS-001-repo-y-estructura.md) | Repo, estructura de carpetas y convenciones | Alta | ✅ Terminado |
| [ISS-002](ISS-002-decisiones-tecnicas.md) | Decisiones técnicas y ADR inicial | Alta | ⬜ Pendiente |
| [ISS-003](ISS-003-esquema-de-db.md) | Esquema de base de datos | Alta | ⬜ Pendiente |
| [ISS-004](ISS-004-deploy-vercel-ci.md) | Deploy base en Vercel y CI | Alta | ⬜ Pendiente |

### Fase 1 — Autenticación
| ID | Título | Prioridad | Estado |
|----|--------|-----------|--------|
| [ISS-010](ISS-010-login-api.md) | API de login/logout con cookie firmada | Alta | ⬜ Pendiente |
| [ISS-011](ISS-011-sesion-cliente.md) | Estado de sesión en cliente (editor vs visitante) | Alta | ⬜ Pendiente |
| [ISS-012](ISS-012-endpoints-protegidos.md) | Protección de endpoints de escritura | Alta | ⬜ Pendiente |

### Fase 2 — API de progreso
| ID | Título | Prioridad | Estado |
|----|--------|-----------|--------|
| [ISS-020](ISS-020-crud-remarques.md) | CRUD de remarques (highlights) | Alta | ⬜ Pendiente |
| [ISS-021](ISS-021-progreso-por-libro.md) | Progreso por libro (%) | Alta | ⬜ Pendiente |
| [ISS-022](ISS-022-progreso-total.md) | Progreso total Semi Senior (%) | Alta | ⬜ Pendiente |
| [ISS-023](ISS-023-lectura-publica.md) | Endpoint público de solo lectura | Media | ⬜ Pendiente |

### Fase 3 — Landing (biblioteca)
| ID | Título | Prioridad | Estado |
|----|--------|-----------|--------|
| [ISS-030](ISS-030-landing-biblioteca.md) | Landing con estética de biblioteca | Alta | ⬜ Pendiente |
| [ISS-031](ISS-031-tarjetas-de-libro.md) | Tarjetas-libro seleccionables (touch + mouse) | Alta | ⬜ Pendiente |
| [ISS-032](ISS-032-navegacion-busqueda.md) | Navegación global y buscador de la biblioteca | Media | ⬜ Pendiente |
| [ISS-033](ISS-033-mobile-916.md) | Mobile-first 9:16 con botones grandes | Alta | ⬜ Pendiente |

### Fase 4 — Lector
| ID | Título | Prioridad | Estado |
|----|--------|-----------|--------|
| [ISS-040](ISS-040-indice-del-libro.md) | Vista índice del libro al seleccionarlo | Alta | ⬜ Pendiente |
| [ISS-041](ISS-041-renderizador-markdown.md) | Renderizador Markdown académico | Alta | ⬜ Pendiente |
| [ISS-042](ISS-042-navegacion-secciones.md) | Navegación interna por secciones | Alta | ⬜ Pendiente |
| [ISS-043](ISS-043-seleccion-texto.md) | Selección de texto con touch y mouse | Alta | ⬜ Pendiente |
| [ISS-044](ISS-044-menu-colores.md) | Menú de 3 círculos de color sobre la selección | Alta | ⬜ Pendiente |
| [ISS-045](ISS-045-persistencia-remarques.md) | Persistencia y re-aplicación de remarques | Alta | ⬜ Pendiente |
| [ISS-046](ISS-046-hipervinculos-cruzados.md) | Hipervínculos a otras partes de la biblioteca | Alta | ⬜ Pendiente |
| [ISS-047](ISS-047-barras-progreso.md) | Barra de progreso por libro y total | Alta | ⬜ Pendiente |

### Fase 5 — Contenido (18 libros)
| ID | Título | Prioridad | Estado |
|----|--------|-----------|--------|
| [ISS-050](ISS-050-plantilla-autoria.md) | Plantilla, estilo y guía de autoría de los libros | Alta | ⬜ Pendiente |
| [ISS-051](ISS-051-libro-fundamentos.md) | Libro 1 — Fundamentos de Ingeniería de Software | Alta | ⬜ Pendiente |
| [ISS-052](ISS-052-libro-lenguajes.md) | Libro 2 — Lenguajes y Paradigmas | Alta | ⬜ Pendiente |
| [ISS-053](ISS-053-libro-estructuras-datos.md) | Libro 3 — Estructuras de Datos y Algoritmos | Alta | ⬜ Pendiente |
| [ISS-054](ISS-054-libro-arquitectura.md) | Libro 4 — Arquitectura de Software | Alta | ⬜ Pendiente |
| [ISS-055](ISS-055-libro-patrones-frontend.md) | Libro 5 — Patrones de Diseño de Frontend | Alta | ⬜ Pendiente |
| [ISS-056](ISS-056-libro-bases-datos.md) | Libro 6 — Bases de Datos | Alta | ⬜ Pendiente |
| [ISS-057](ISS-057-libro-frontend.md) | Libro 7 — Frontend | Alta | ⬜ Pendiente |
| [ISS-058](ISS-058-libro-backend.md) | Libro 8 — Backend | Media | ⬜ Pendiente |
| [ISS-059](ISS-059-libro-apis.md) | Libro 9 — APIs e Integración | Media | ⬜ Pendiente |
| [ISS-060](ISS-060-libro-devops.md) | Libro 10 — DevOps e Infraestructura | Media | ⬜ Pendiente |
| [ISS-061](ISS-061-libro-testing.md) | Libro 11 — Calidad y Testing | Media | ⬜ Pendiente |
| [ISS-062](ISS-062-libro-seguridad.md) | Libro 12 — Seguridad | Media | ⬜ Pendiente |
| [ISS-063](ISS-063-libro-rendimiento.md) | Libro 13 — Rendimiento y Optimización | Media | ⬜ Pendiente |
| [ISS-064](ISS-064-libro-metodologias.md) | Libro 14 — Metodologías | Baja | ⬜ Pendiente |
| [ISS-065](ISS-065-libro-herramientas.md) | Libro 15 — Herramientas y Entorno | Baja | ⬜ Pendiente |
| [ISS-066](ISS-066-libro-emergentes.md) | Libro 16 — Conceptos Emergentes (IA, RAG, distribuidos) | Baja | ⬜ Pendiente |
| [ISS-067](ISS-067-libro-transversales.md) | Libro 17 — Competencias Transversales | Baja | ⬜ Pendiente |
| [ISS-068](ISS-068-libro-autoevaluacion.md) | Libro 18 — Matriz de Autoevaluación | Baja | ⬜ Pendiente |
| [ISS-069](ISS-069-mapa-hipervinculos.md) | Mapa de hipervínculos entre libros | Media | ⬜ Pendiente |

### Fase 6 — QA
| ID | Título | Prioridad | Estado |
|----|--------|-----------|--------|
| [ISS-070](ISS-070-tests-e2e.md) | Tests E2E con Playwright | Alta | ⬜ Pendiente |
| [ISS-071](ISS-071-tests-api.md) | Tests de la API | Alta | ⬜ Pendiente |
| [ISS-072](ISS-072-seguridad.md) | Revisión de seguridad | Alta | ⬜ Pendiente |
| [ISS-073](ISS-073-accesibilidad.md) | Accesibilidad y contraste | Media | ⬜ Pendiente |
| [ISS-074](ISS-074-rendimiento.md) | Rendimiento y Core Web Vitals | Media | ⬜ Pendiente |

### Documentación
| ID | Título | Prioridad | Estado |
|----|--------|-----------|--------|
| [ISS-080](ISS-080-readme.md) | README y guía de uso | Media | ⬜ Pendiente |
| [ISS-081](ISS-081-adrs.md) | Registro de decisiones (ADR) | Media | ⬜ Pendiente |

---

## Convenciones

- **Prioridad:** Alta (bloquea el producto) · Media (mejora importante) · Baja (deseable).
- **Estado:** ⬜ Pendiente · 🔵 En curso · ✅ Terminado · ⛔ Bloqueado.
- **Cada issue** debe poder implementarse sin leer otro issue completo (autocontenido), salvo que declare dependencias explícitas.
- **El generador de contenido (LLM)** recibirá: este README + el issue del libro + la plantilla ISS-050 + el índice académico (`../INDICE-TEMAS-FULL-STACK-SEMI-SENIOR.md`).
