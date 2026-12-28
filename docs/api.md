# API de la biblioteca

Contrato de las funciones serverless de `api/`. Todas las respuestas de
error usan el mismo formato:

```json
{ "error": { "code": "nombre_código", "message": "Mensaje" } }
```

Los errores de validación incluyen `details` con el campo y el problema.

## Autenticación

- La sesión se transporta en la cookie `session` (`HttpOnly`,
  `SameSite=Strict`, `Path=/`), con `Secure` en peticiones seguras y
  `Max-Age=2592000` (30 días).
- El token de sesión es `base64url(payload).base64url(HMAC-SHA256)` firmado
  con `SESSION_SECRET`.
- El usuario por defecto es `admin`; la contraseña se configura con
  `ADMIN_PASSWORD_HASH` (bcrypt o SHA-256 legado).
- El login acepta como máximo 5 intentos fallidos en 15 minutos por IP; un
  login correcto reinicia el contador.

## Endpoints

### Auth

| Método | Ruta | Autenticación | Descripción |
|--------|------|---------------|-------------|
| POST | `/api/auth/login` | No | Recibe `{ username, password }`. Devuelve `{ authed: true, username }` y la cookie `session`. Credenciales inválidas → 401 genérico. |
| POST | `/api/auth/logout` | No | Elimina la cookie de sesión. 204. |
| GET | `/api/auth/me` | No | `{ authed: false }` sin sesión o `{ authed: true, username }` con sesión. |

### Progreso

| Método | Ruta | Autenticación | Descripción |
|--------|------|---------------|-------------|
| GET | `/api/progress?book=<slug>` | Pública (300 req/min por IP) | `{ bookId, totalSections, readSections, percent, readSectionIds }`. |
| POST | `/api/progress` | Editor | Cuerpo `{ bookId, sectionId }`. Marca la sección como leída. 204. |
| DELETE | `/api/progress` | Editor | Cuerpo `{ bookId, sectionId }`. Quita la sección de leídas. 204. |
| GET | `/api/progress/total` | Pública (300 req/min por IP) | `{ percent, readSections, totalSections, books: [{ bookId, title, totalSections, readSections, percent }] }`. Fórmula: `round(100 * Σread / Σtotal)`. |

Notas:

- `GET /api/progress?book=...` y `GET /api/progress/total` son públicos:
  solo exponen porcentajes y contadores.
- `GET /api/highlights?book=...` requiere sesión.
- Un libro o sección inexistente → 400 con código `validacion` y detalles.

### Highlights (remarques)

| Método | Ruta | Autenticación | Descripción |
|--------|------|---------------|-------------|
| GET | `/api/highlights?book=<slug>` | Editor | Lista los resaltados del libro: `{ highlights: [...] }`. |
| POST | `/api/highlights` | Editor | Crea un resaltado. 201 con `{ highlight }`. |
| PATCH | `/api/highlights/:id` | Editor | Cuerpo `{ color }`. `color` ∈ {`yellow`, `green`}. |
| DELETE | `/api/highlights/:id` | Editor | Elimina el resaltado. 204 (idempotente). |

Cuerpo de creación (`POST /api/highlights`):

```json
{
  "bookId": "01-fundamentos",
  "sectionId": "1-principios-solid",
  "color": "yellow",
  "quote": "diseño de software",
  "prefix": "",
  "suffix": "",
  "startOffset": 0,
  "endOffset": 17
}
```

Reglas de validación: `endOffset > startOffset` y
`endOffset - startOffset === quote.length`; `quote` de 1 a 500 caracteres;
`prefix` y `suffix` de hasta 500 caracteres. El formulario público añade el
`bookId` que el lector necesita para guardar el resaltado en el servidor.

## Almacenamiento

Claves por usuario:

- `bib:u:<userId>:highlights` → JSON array de resaltados (máximo 5000).
- `bib:u:<userId>:progress` → `{ [bookId]: { [sectionId]: readAt } }`.

En local se puede usar `BIBLIOTECA_KV_MEMORIA=1` (memoria) o
`BIBLIOTECA_KV_RUTA` (archivo JSON). En producción se usa Vercel KV vía
`KV_REST_API_URL` y `KV_REST_API_TOKEN`.
