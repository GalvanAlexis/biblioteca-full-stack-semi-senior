# Biblioteca — Full Stack Semi Senior

Biblioteca web interactiva construida sobre el índice académico
[`INDICE-TEMAS-FULL-STACK-SEMI-SENIOR.md`](INDICE-TEMAS-FULL-STACK-SEMI-SENIOR.md):
18 libros en Markdown con lecto-escritura de remarques de 3 colores, progreso
por libro y progreso total, hipervínculos entre libros y acceso de solo lectura
para visitantes.

- **Arquitectura:** sitio estático (HTML/CSS/JS vanilla) + funciones
  serverless de Vercel (`/api`) + Vercel KV como almacén de datos.
- **Especificación:** las 50 issues en [`issues/`](issues/README.md).
- **Estado:** en construcción — iniciado por ISS-001 (estructura base).

## Requisitos

- Node.js 20+ y npm
- (Opcional) Vercel CLI para probar funciones serverless en local

## Puesta en marcha

```bash
npm install
cp .env.example .env   # rellenar con valores reales (nunca commitear)
npm run dev            # levanta el sitio + /api con Vercel CLI
```

## Comandos

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor local completo (estáticos + `/api`) con Vercel CLI |
| `npm run build` | El sitio es estático: no hay paso de compilación |
| `npm run lint` | ESLint |
| `npm run format` | Formatea con Prettier |
| `npm run format:check` | Verifica formato sin escribir |
| `npm test` | Tests unitarios (Node test runner) |
| `npm run test:e2e` | Tests E2E (Playwright, se configura en ISS-070) |

## Estructura

```
public/            # archivos estáticos (HTML, CSS, JS, imágenes)
  css/             # hojas de estilo
  js/              # lógica del cliente (vanilla ESM)
  img/             # imágenes y recursos
content/           # los 18 libros en Markdown (Fase 5)
api/               # funciones serverless de Vercel
  auth/            # login / logout / me
lib/               # código compartido (sesión, db, validación)
tests/             # tests unitarios, de API y E2E
docs/              # documentación técnica
  adr/             # decision records
issues/            # especificación del proyecto (ISS-001 … ISS-081)
vercel.json        # configuración de despliegue
.env.example       # variables de entorno documentadas (sin secretos)
INDICE-TEMAS-FULL-STACK-SEMI-SENIOR.md   # índice académico de referencia
```

## Convenciones

- Archivos y rutas en `kebab-case`; IDs de tareas `ISS-XXX`.
- Ramas: `feat/ISS-XXX`, `fix/ISS-XXX`; commits en infinitivo con el issue.
- Sin secretos en el repositorio: todo valor sensible va por variables de
  entorno (`.env.example` lo documenta, `.env` no se commitea).

## Decisiones de arquitectura ya cerradas

Ver [`issues/README.md`](issues/README.md) → "Decisiones cerradas":

- 3 colores de remarque: amarillo, verde claro, azul claro.
- DB: Vercel KV.
- "Completado" = secciones marcadas como leídas; % por libro y % total.
- Frontend vanilla. Visitantes ven solo porcentajes, nunca el texto remarcado.
