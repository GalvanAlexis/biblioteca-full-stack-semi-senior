# ISS-001 — Repo, estructura de carpetas y convenciones

- **Fase:** 0 — Fundación
- **Prioridad:** Alta
- **Depende de:** ninguna
- **Bloquea:** ISS-002, ISS-004, ISS-030
- **Puntos:** 2

## Objetivo

Inicializar el repositorio del proyecto con una estructura de carpetas clara,
convenciones de nombres y un esqueleto que permita desarrollar en paralelo
frontend, API y contenido.

## Tareas

- [x] Crear el repositorio Git e inicializar en la carpeta del proyecto.
- [ ] Crear la estructura:

```
/
├── public/                  # archivos estáticos servidos tal cual
│   ├── css/
│   ├── js/
│   └── img/
├── content/                 # libros en Markdown (uno por archivo)
│   ├── 01-fundamentos.md
│   ├── 02-lenguajes.md
│   └── … (18 libros)
├── api/                     # funciones serverless de Vercel
│   ├── auth/
│   │   ├── login.js
│   │   └── logout.js
│   ├── highlights.js
│   ├── progress.js
│   └── progress-total.js
├── lib/                     # código compartido (sesión, db, validación)
├── tests/
├── docs/
│   └── adr/
├── issues/                  # este directorio
├── vercel.json
├── package.json
├── .env.example             # variables documentadas, sin secretos
├── .gitignore
└── README.md
```

- [x] Configurar `.gitignore` (node_modules, .env, .vercel, artefactos de test).
- [x] Crear `.env.example` con las variables: `SESSION_SECRET`, `ADMIN_USER`, `ADMIN_PASSWORD_HASH`, `KV_URL`/`KV_REST_API_TOKEN`, sin valores reales.
- [x] Definir convención de nombres: archivos `kebab-case`, endpoints en `kebab-case`, IDs `ISS-XXX`.
- [x] Configurar lint/format (Prettier + ESLint) con reglas mínimas.

## Criterios de aceptación

- [x] `git clone` + `npm install` deja el proyecto listo sin pasos manuales extra.
- [x] Ningún secreto real en el repositorio (verificado con grep de patrones `sk-`, `password=`, tokens).
- [x] La estructura permite desplegar en Vercel sin configuración adicional de rutas.
- [x] README mínimo explica estructura y comandos (`dev`, `build`, `test`, `lint`).

## Fuera de alcance

- Contenido de los libros (Fase 5).
- Lógica de autenticación (Fase 1).
