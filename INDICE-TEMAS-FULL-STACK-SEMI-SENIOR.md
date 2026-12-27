# Índice de Temas — Desarrollador Full Stack Nivel Semi Senior

> **Nivel objetivo:** Semi Senior (2–4 años de experiencia)
> **Propósito:** Marco de estudio y autoevaluación académica. Cada tema debe poder explicarse, implementarse y justificarse técnicamente en una entrevista o revisión de código.
> **Criterio de dominio:** El candidato no solo *usa* la tecnología, sino que conoce sus alternativas, sus límites y las razones de su elección.

---

## Índice

1. [Fundamentos de Ingeniería de Software](#1-fundamentos-de-ingeniería-de-software)
2. [Lenguajes y Paradigmas de Programación](#2-lenguajes-y-paradigmas-de-programación)
3. [Estructuras de Datos y Algoritmos](#3-estructuras-de-datos-y-algoritmos)
4. [Arquitectura de Software](#4-arquitectura-de-software)
5. [Patrones de Diseño](#5-patrones-de-diseño)
6. [Bases de Datos](#6-bases-de-datos)
7. [Frontend](#7-frontend)
8. [Backend](#8-backend)
9. [APIs e Integración](#9-apis-e-integración)
10. [DevOps e Infraestructura](#10-devops-e-infraestructura)
11. [Calidad de Software y Testing](#11-calidad-de-software-y-testing)
12. [Seguridad](#12-seguridad)
13. [Rendimiento y Optimización](#13-rendimiento-y-optimización)
14. [Metodologías y Proceso de Desarrollo](#14-metodologías-y-proceso-de-desarrollo)
15. [Herramientas y Entorno de Trabajo](#15-herramientas-y-entorno-de-trabajo)
16. [Conceptos Emergentes y Conocimiento Aspiracional](#16-conceptos-emergentes-y-conocimiento-aspiracional)
17. [Competencias Transversales](#17-competencias-transversales)
18. [Matriz de Autoevaluación](#18-matriz-de-autoevaluación)

---

## 1. Fundamentos de Ingeniería de Software

### 1.1 Principios y conceptos base
- SOLID (SRP, OCP, LSP, ISP, DIP)
- DRY, KISS, YAGNI, principio de menor asombro
- Acoplamiento y cohesión; separación de capas
- Programación orientada a tipos y diseño por contrato
- Inmutabilidad y programación funcional pura
- Manejo de errores: excepciones, *result types*, propagación vs. supresión
- Logging estructurado y observabilidad (métricas, trazas, logs)

### 1.2 Patrones arquitectónicos de código
- Capas (n-tiers) y arquitectura hexagonal (*ports & adapters*)
- Modular monolito vs. microservicios: criterios de decisión
- Event-driven architecture (cola de mensajes, *event bus*, *pub/sub*)
- CQRS y Event Sourcing (nivel conceptual e intermedio)

### 1.3 Documentación técnica
- ADR (*Architecture Decision Records*)
- Diagramas C4, UML básico (secuencia, clases, casos de uso)
- README, guías de contribución, changelog

---

## 2. Lenguajes y Paradigmas de Programación

> Profundizar al menos en **un lenguaje de backend** y **uno de frontend** a nivel avanzado.

### 2.1 JavaScript / TypeScript (obligatorio)
- Tipos estáticos, genéricos, *union/intersection types*, *narrowing*
- `unknown` vs `any`; manejo seguro de errores
- Módulos, *closures*, ámbito léxico, *hoisting*
- Modelo de ejecución: *event loop*, microtareas vs. macrotareas, `async/await`
- Prototipos, clases, herencia, composición vs. herencia
- Maniobras de tipos: *discriminated unions*, *type guards*, *mapped types*, *utility types*

### 2.2 Otros lenguajes (según stack)
- **Python**: tipado opcional, *dataclasses*, *asyncio*, GIL
- **Java / C#**: JVM/CLR, *generics*, *streams*, inyección de dependencias
- **Go**: concurrencía con *goroutines* y *channels*
- **SQL** como lenguaje de primer nivel

### 2.3 Paradigmas
- Orientado a objetos (herencia, polimorfismo, encapsulación)
- Funcional (composición, inmutabilidad, *higher-order functions*, *currying*)
- Reactivo (*reactive programming*: RxJS, Flux/Redux)
- Asíncrono y no bloqueante

---

## 3. Estructuras de Datos y Algoritmos

### 3.1 Estructuras de datos
- Arrays, listas enlazadas, pilas, colas, *deques*
- Tablas hash: colisiones, *resize*, funciones de hash
- Árboles (BST, AVL,红-黑 / rojo-negro, *heaps*)
- Grafos: representación, BFS, DFS, dijkstra (nivel conceptual)
- Estructuras especializadas: *tries*, *skip lists*, *B-trees* (concepto)

### 3.2 Algoritmos
- Complejidad Big-O: tiempo y espacio
- Ordenamiento: quicksort, mergesort, radix (cuándo aplicar cada uno)
- Búsqueda: lineal, binaria, búsqueda en grafos
- *Two pointers*, *sliding window*, *divide and conquer*, *greedy*, DP básica
- Recursión y su equivalencia iterativa

### 3.3 Práctica
- Resolución de problemas tipo LeetCode *Easy/Medium* (patrones, no memorización)
- Análisis de complejidad de código existente

---

## 4. Arquitectura de Software

### 4.1 Patrones de diseño (GoF)
- **Creacionales:** Singleton (con reservas), Factory, Abstract Factory, Builder, Prototype
- **Estructurales:** Adapter, Decorator, Facade, Proxy, Composite
- **Comportamiento:** Strategy, Observer, Command, State, Template Method, Iterator, Mediator

### 4.2 Patrones de aplicación
- Repository, Unit of Work, Service Layer, DAO
- Dependency Injection e IoC
- Facade, Gateway, Anti-Corruption Layer en integraciones
- *Feature flags*, *branch by abstraction*

### 4.3 Arquitectura de sistemas
- Monolito modular → microservicios: *strangler fig*, *saga*, *choreography vs. orchestration*
- Dominio acotado (*bounded context*) y lenguaje ubicuo (DDD táctico: entidades, VOs, agregados)
- Mensajería: colas, *exchange*, *dead-letter*, garantías (at-least-once, exactly-once, idempotencia)
- Contratos de API y compatibilidad hacia atrás

---

## 5. Patrones de Diseño de Frontend

- Componentes: presentación vs. contenedor, composición sobre herencia
- Estado global: Context, Redux, Zustand, NgRx (elección justificada)
- Patrones de datos: *container/query component*, *custom hooks*
- Renderizado: *virtual DOM*, *reconciliation*, *memoización*
- Server Components vs. Client Components (React Server Components)
- Formularios: controlado vs. no controlado, validación, *schema-based forms*
- Accesibilidad (a11y): ARIA, navegación por teclado, contraste, foco visible
- Patrones de navegación: *routing* basado en archivos, *lazy loading*, *code splitting*

---

## 6. Bases de Datos

### 6.1 Relacionales (SQL)
- Modelo relacional, normalización (1FN–3FN, BCNF a nivel conceptual)
- Diseño de esquemas, claves primarias/foráneas, *cardinalidad*
- Índices: B-tree, índice compuesto, *covering index*, índices parciales
- Transacciones ACID, niveles de aislamiento, *dirty read*, *phantom*
- *Joins* (inner, left, full), *subqueries*, CTEs, *window functions*
- *Query plans*, *EXPLAIN*, detección de N+1
- *Migraciones* y control de versiones de esquema (*expand-contract*)
- Seguridad: *prepared statements*, permisos, RLS

**Relacionales habituales:** PostgreSQL, MySQL, SQL Server, SQLite

### 6.2 NoSQL
- Documentos (MongoDB, Firestore): modelado, agregaciones, referencias vs. embutido
- Clave-valor (Redis): usos, *TTL*, patrones de caché, *distributed locks*
- Columnas (Cassandra, HBase): modelo de *wide column*, particionamiento
- Grafos (Neo4j): casos de uso (relaciones densas)

### 6.3 Caché
- Estrategias: *cache-aside*, *write-through*, *write-behind*, *read-through*
- Invalidación: por tiempo, por evento, *tag-based*
- *Stampede*, *thundering herd*, *cache penetration*
- CDN y caché HTTP (*ETag*, `Cache-Control`, *stale-while-revalidate*)

### 6.4 Bases de datos vectoriales (nivel introductorio)
- *Embeddings*, similitud coseno, *ann* (HNSW, IVF)
- Casos: búsqueda semántica, RAG, detección de duplicados

---

## 7. Frontend

### 7.1 Fundamentos web
- HTML semántico, modelo de documentos, *DOM*
- CSS: *box model*, flexbox, grid, *cascade*, especificidad, *custom properties*
- *Responsive design*, *mobile-first*, unidades relativas
- HTTP/HTTPS, *rendering pipeline*, *critical rendering path*
- *Web APIs*: *Storage*, *Fetch*, *IntersectionObserver*, *Web Workers*

### 7.2 Framework principal (dominar uno a fondo)
**React (recomendado):**
- Hooks: `useState`, `useEffect`, `useMemo`, `useCallback`, `useReducer`, `useRef`
- Ciclo de vida, *effects* y dependencias, limpieza de efectos
- *Keys*, listas, rendimiento (*memo*, *virtualization* con TanStack Virtual)
- *Suspense*, *lazy*, *error boundaries*
- *React Query / TanStack Query*: caché de servidor, reintentos, *deduping*
- Router (React Router, Next.js App Router), SSR/SSG/ISR

**Alternativas a conocer:** Vue 3 (Composition API), Angular (inyección, RxJS), Svelte

### 7.3 Estados de la UI
- Estado local, estado de servidor, estado de URL, estado compartido
- *Optimistic updates*, *rollback*, sincronización

### 7.4 Calidad de frontend
- *Linters* (ESLint), formateo (Prettier), reglas de *hooks*
- *Bundle analysis*, *tree shaking*, carga diferida de recursos
- *Core Web Vitals*: LCP, INP (antes FID), CLS

---

## 8. Backend

### 8.1 HTTP y servidor
- Métodos HTTP y semántica (idempotencia, *safe methods*)
- Ciclo de vida de una petición: *middleware*, *filters*, *interceptors*
- Manejo de *timeouts*, reintentos, *circuit breaker*, *backoff* exponencial
- *Streaming* de respuestas, *WebSockets*, *Server-Sent Events*
- CORS, *preflight*, límites de tamaño de cuerpo

### 8.2 Patrones de diseño de backend
- Capas: *controller → service → repository*
- Inyección de dependencias y ciclos de vida
- *DTOs*, *mappers*, validación de entrada con *schemas* (Zod, Pydantic, Joi)
- Manejo centralizado de errores y respuestas consistentes
- *Idempotencia keys* en operaciones de escritura
- Procesamiento asíncrono: *workers*, colas, *job schedulers*, reintentos con *backoff*

### 8.3 Autenticación y autorización
- Sesiones vs. *tokens* (JWT), *refresh tokens* y rotación
- OAuth 2.0, *flows*, OpenID Connect
- RBAC, ABAC, *scoped permissions*
- MFA, *rate limiting*, protección contra *brute force*

### 8.4 Frameworks habituales
- **Node:** Express, Fastify, NestJS, tRPC
- **Python:** FastAPI, Django, Flask
- **Java:** Spring Boot
- **.NET:** ASP.NET Core

---

## 9. APIs e Integración

### 9.1 Diseño REST
- Recursos, pluralización, versionado (`/v1`)
- Códigos de estado, *envelopes*, formato de error uniforme
- Paginación (offset vs. cursor), filtrado, ordenamiento, *sparse fieldsets*
- HATEOAS (nivel conceptual), *idempotencia* en `POST`/`PUT`

### 9.2 Alternativas a REST
- **GraphQL:** esquema, resolvers, *N+1* y *DataLoader*, *query cost*
- **gRPC:** *protobuf*, HTTP/2, *streaming*, *codegen*
- **tRPC:** tipado extremo a extremo en TypeScript
- Webhooks: firmas, reintentos, verificación, *replay protection*

### 9.3 Integración
- *API contracts* y *schema-first* (OpenAPI, AsyncAPI)
- Compatibilidad hacia atrás y degradación elegante
- Patrones de integración: *strangler*, *anti-corruption layer*, *adapter*
- Procesamiento de pagos (Stripe), proveedores de correo, almacenamiento (S3)
- *Rate limiting*, cuotas y manejo de errores de terceros

---

## 10. DevOps e Infraestructura

### 10.1 Control de versiones (Git)
- Flujo de ramas: `feature/*`, `fix/*`, PR + *squash merge*, *rebase*
- `merge` vs. `rebase`, resolución de conflictos
- Historia limpia: *amend* local, *cherry-pick*, *bisect*, *blame*
- *Hooks* de pre-commit, revisión de PR

### 10.2 Contenedores
- **Docker:** imágenes, capas, *multi-stage builds*, `.dockerignore`, *volumenes*, redes
- **Docker Compose:** orquestación local de múltiples servicios
- Buenas prácticas: usuario no-root, imágenes mínimas, *healthchecks*

### 10.3 Orquestación y nube (nivel intermedio)
- **Kubernetes** (conceptos): *Pod*, *Deployment*, *Service*, *Ingress*, *ConfigMap/Secret*, *probes*, *autoscaling*
- Proveedor cloud principal (AWS / Azure / GCP): cómputo, almacenamiento, red, IAM
- *Serverless*: funciones, *cold start*, *event-driven*, límites
- *Infrastructure as Code*: Terraform o Pulumi (conceptos)

### 10.4 CI/CD
- *Pipeline* por defecto: lint → typecheck → test → build → deploy
- *Trunk-based* vs. *git-flow*
- *Feature flags*, despliegue azul/verde, *canary*, *rolling update*
- *Rollback* y versionado de artefactos
- *Secret management* y variables de entorno por entorno

### 10.5 Observabilidad
- **Logs** estructurados (JSON), niveles, correlación por *request-id*
- **Métricas:** contadores, *gauges*, histogramas, percentiles (p50/p95/p99)
- **Trazas:** *distributed tracing*, *spans*, propagación de contexto
- Herramientas: Prometheus + Grafana, OpenTelemetry, Sentry, ELK/Loki
- *SLIs*, *SLOs*, *SLAs*, *error budgets*

---

## 11. Calidad de Software y Testing

### 11.1 Pirámide de testing
- **Unitario:** pureza, aislamiento, *mocks* vs. *stubs* vs. *fakes*
- **Integración:** base de datos, servicios externos, contenedores de test
- **E2E:** Playwright / Cypress, flujos críticos
- **Contratos:** tests de contrato entre servicios
- **Carga:** k6, Artillery, JMeter (conceptos)

### 11.2 TDD y buenas prácticas
- Ciclo rojo-verde-refactor
- Cobertura como métrica incompleta (criterio: casos de negocio, no %)
- Tests deterministas: sin dependencia de tiempo, red u orden
- *Snapshot tests*, *property-based testing* (nivel conceptual)

### 11.3 Estática y automatización
- *Linters*, formateadores, *type checkers* en CI
- Análisis de dependencias (*npm audit*, Snyk, Dependabot)
- Análisis de cobertura y umbrales

### 11.4 Code review
- Qué buscar: corrección, legibilidad, seguridad, rendimiento, pruebas
- Convención de comentarios: *qué* y *por qué*, no *cómo*

---

## 12. Seguridad

### 12.1 Principios
- Defensa en profundidad, mínimo privilegio, *fail securely*
- OWASP Top 10 (conocer y saber prevenir cada ítem)

### 12.2 Amenazas y mitigación
| Amenaza | Mitigación |
|---|---|
| Inyección SQL | Consultas parametrizadas / ORM |
| XSS | Sanitización, CSP, escaping |
| CSRF | Tokens, `SameSite` cookies |
| *Broken auth* | Sesiones seguras, MFA, *rate limiting* |
| Exposición de datos | Cifrado en tránsito (TLS) y en reposo |
| Deserialización insegura | Validación de esquemas, firmas |
| Dependencias vulnerables | Auditoría y actualización continua |

### 12.3 Buenas prácticas
- Gestión de secretos: vaults, variables de entorno, nunca en el repositorio
- *CORS* estricto, cabeceras de seguridad (CSP, HSTS, X-Content-Type-Options)
- Validación de entrada y salida (Zod, Pydantic)
- Cifrado: hash de contraseñas (bcrypt, argon2), JWT firmados
- Principio de *zero trust* y segmentación de red (nivel conceptual)

---

## 13. Rendimiento y Optimización

- Complejidad algorítmica aplicada al código de producción
- **Frontend:** *bundle size*, *lazy loading*, *code splitting*, *image optimization*, *virtualization* de listas, *debounce/throttle*, evitar re-renders
- **Backend:** *N+1 queries*, *eager/lazy loading*, *connection pooling*, *batching*, *pagination*
- **Base de datos:** índices, *query plans*, *slow query logs*, particionamiento
- **Caché:** estrategias (sección 6.3), *invalidation*, coherencia
- **Red:** HTTP/2, *keep-alive*, compresión (gzip/brotli), *CDN*, *pagination*
- Métricas: *latencia p50/p95/p99*, *throughput*, *saturation*
- Optimización *medir primero*: perfiles, *flamegraphs*, herramientas del navegador

---

## 14. Metodologías y Proceso de Desarrollo

- **Ágil:** Scrum (roles, *artifacts*, ceremonias), Kanban, *WIP limits*
- Historias de usuario, *definition of done*, *acceptance criteria*
- Estimación: *story points*, *planning poker*, tamaños pequeños de entrega
- *Clean code*: nombres descriptivos, funciones cortas, eliminación de duplicación
- *Refactoring* seguro con red de pruebas
- Gestión de dependencias y *versionado semántico* (*semver*)
- *Code ownership* compartido y *documentation as code*
- Retrospectivas y mejora continua

---

## 15. Herramientas y Entorno de Trabajo

- **Terminal:** *shell* (bash/zsh), *pipes*, *redirección*, `grep`, `find`, `xargs`
- **Editores:** VS Code / JetBrains, atajos, *refactorización* integrada
- **Paquetes:** npm, pnpm, yarn; *lockfiles*, *workspaces*, *monorepos* (Turborepo, Nx)
- **API clients:** Postman, Insomnia, *HTTPie*, *Bruno*
- **Debugging:** *devtools*, *logging* remoto, *breakpoints* condicionales
- **Base de datos:** clientes GUI (TablePlus, DBeaver, Compass), *migrations* CLI
- **Linux básico:** permisos, procesos, `systemd`, `crontab`, SSH

---

## 16. Conceptos Emergentes y Conocimiento Aspiracional

> Nivel de conciencia: saber **qué es**, **para qué sirve** y **cuándo NO aplicarlo**. No se espera dominio profundo en Semi Senior.

- **IA para desarrolladores:** *prompting*, *LLMs*, *RAG* (pipeline completo), *embeddings*, agentes con herramientas
- **Copilotos de código:** limitaciones, validación de código generado
- **Sistemas distribuidos:** consistencia (CAP, PACELC), replicación, particionamiento, tolerancia a fallos
- **Patrones de resiliencia:** *circuit breaker*, *bulkhead*, *retry con jitter*, *timeout escalonado*
- **Colas y streaming:** Kafka, RabbitMQ, *particionamiento*, *replay*, *consumer groups*
- **Mensajería asíncrona:** *event sourcing*, *outbox pattern*, *sagas*
- **Búsqueda semántica y RAG:** indexación → recuperación → generación
- **Web moderna:** PWA, *service workers*, *edge computing*, HTTP/3
- **Open source:** licencias, *contribution workflow*, *code of conduct*
- **Ética y datos:** LGPD/GDPR, anonimización, sesgo algorítmico

---

## 17. Competencias Transversales

- **Comunicación técnica:** explicar una decisión a negocio y a ingeniería
- **Documentación:** ADRs, diagramas, *runbooks*
- **Trabajo en equipo:** PRs pequeñas, revisión constructiva, *pair programming*
- **Gestión del tiempo:** *timeboxing*, priorización, identificar bloqueos
- **Pensamiento crítico:** cuestionar requisitos, plantear alternativas y trade-offs
- **Aprendizaje:** leer documentación oficial, evaluar fuentes, experimentar
- **Mentalidad de producto:** entender el *por qué* del negocio, métricas de éxito

---

## 18. Matriz de Autoevaluación

| Área | Puedo explicarlo | Puedo implementarlo | Puedo justificar su elección frente a alternativas |
|---|:---:|:---:|:---:|
| Fundamentos y principios SOLID | ☐ | ☐ | ☐ |
| JavaScript / TypeScript avanzado | ☐ | ☐ | ☐ |
| Estructuras de datos y algoritmos | ☐ | ☐ | ☐ |
| Patrones de diseño (GoF) | ☐ | ☐ | ☐ |
| SQL y modelado de datos | ☐ | ☐ | ☐ |
| NoSQL y caché | ☐ | ☐ | ☐ |
| Framework frontend principal | ☐ | ☐ | ☐ |
| Backend HTTP y capas | ☐ | ☐ | ☐ |
| APIs REST (+ GraphQL/gRPC conceptos) | ☐ | ☐ | ☐ |
| Git avanzado | ☐ | ☐ | ☐ |
| Docker y CI/CD | ☐ | ☐ | ☐ |
| Observabilidad | ☐ | ☐ | ☐ |
| Testing (pirámide completa) | ☐ | ☐ | ☐ |
| Seguridad y OWASP Top 10 | ☐ | ☐ | ☐ |
| Rendimiento y optimización | ☐ | ☐ | ☐ |
| Metodologías ágiles | ☐ | ☐ | ☐ |
| IA / RAG / conceptos emergentes | ☐ | ☐ | ☐ |

**Nivel Semi Senior alcanzado cuando:**
- La columna 1 y 2 están completas en todas las áreas.
- La columna 3 está completa en al menos el 70 % de las áreas.
- Puedes diseñar y entregar una *feature* completa (frontend + backend + base de datos + tests + despliegue) de forma autónoma.

---

*Documento de referencia — Full Stack Semi Senior. Actualizar conforme evolucionen los estándares de la industria.*
