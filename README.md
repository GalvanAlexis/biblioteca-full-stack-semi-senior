# Biblioteca — Full Stack Semi Senior

Biblioteca web interactiva construida sobre el índice académico
[`INDICE-TEMAS-FULL-STACK-SEMI-SENIOR.md`](INDICE-TEMAS-FULL-STACK-SEMI-SENIOR.md):
18 libros en Markdown con lecto-escritura de remarques de 2 colores,
progreso por libro y progreso total, hipervínculos entre libros y acceso de
solo lectura para visitantes.

- **Arquitectura:** sitio estático (HTML/CSS/JS vanilla) desplegado en
  Vercel; el backend serverless (`/api`) y Vercel KV se incorporan en la
  fase de producción (ver `docs/api.md` y `docs/seguridad.md`).
- **Especificación:** las 50 issues en [`issues/`](issues/README.md).
- **Estado:** el contenido completo (18 libros) está disponible; el backend
  serverless (`/api`) y el almacén KV se integran en producción y en local.

## Requisitos

- Node.js 20+ y npm
- (Opcional) Vercel CLI para desplegar

## Puesta en marcha

```bash
npm install
npm run preview      # construye public/ y levanta el servidor local
```

El despliegue en Vercel usa `node scripts/build.mjs` como comando de build y
genera `public/content/libros.json`, los vendor de `marked`/`DOMPurify` y
`public/js/config.js` desde la variable de entorno `ADMIN_PASSWORD_HASH`.

## Comandos

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor local (builds automáticos, luego servir estáticos) |
| `npm run build` | Ejecuta el build de contenido en `public/` |
| `npm run lint` | ESLint |
| `npm run format` | Formatea con Prettier |
| `npm run format:check` | Verifica formato sin escribir |
| `npm test` | Tests unitarios (Node test runner) |
| `npm run test:e2e` | Tests E2E (Playwright: flujos ISS-070, accesibilidad ISS-073, rendimiento ISS-074) |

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
  api.md          # contrato de la API
  seguridad.md    # revisión de seguridad (ISS-072)
  accesibilidad.md # accesibilidad WCAG 2.2 AA (ISS-073)
  performance.md  # mediciones de rendimiento (ISS-074)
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

Ver [`issues/README.md`](issues/README.md) → "Decisiones cerradas" y
[`docs/adr/`](docs/adr):

- 2 colores de remarque: amarillo (importante) y verde claro (aprendido).
- DB: Vercel KV.
- "Completado" = secciones marcadas como leídas; % por libro y % total.
- Frontend vanilla. Visitantes ven solo porcentajes, nunca el texto remarcado.
