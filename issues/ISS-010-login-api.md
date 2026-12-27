# ISS-010 — API de login/logout con cookie firmada

- **Fase:** 1 — Autenticación
- **Prioridad:** Alta
- **Depende de:** ISS-003
- **Bloquea:** ISS-011, ISS-012, ISS-020, ISS-021
- **Puntos:** 3

## Objetivo

Implementar el login del único usuario administrador con una sesión segura
mantenida en cookie `httpOnly`.

## Contrato de API

```
POST /api/auth/login     body: { username, password }
  → 200 Set-Cookie: session=…; HttpOnly; Secure; SameSite=Strict; Path=/
  → 401 credenciales inválidas (mensaje genérico, sin detalle)
  → 429 tras N intentos fallidos (rate limit por IP)

POST /api/auth/logout
  → 204 y eliminación de la cookie

GET  /api/auth/me
  → 200 { authed: true, username } | { authed: false }
```

## Tareas

- [ ] Comparar contraseña con hash (argon2 o bcrypt) — **nunca** en texto plano.
- [ ] Emitir sesión: token aleatorio de 256 bits + HMAC con `SESSION_SECRET`,
  o JWT firmado; TTL definido en ADR-002 (propuesta: 30 días).
- [ ] Rate limiting simple en el login (ej. 5 intentos / 15 min por IP).
- [ ] Cookies: `HttpOnly`, `Secure`, `SameSite=Strict`.
- [ ] Log de intentos fallidos sin registrar la contraseña.
- [ ] Manejo de errores: respuesta uniforme `{ error: { code, message } }`.

## Criterios de aceptación

- [ ] Login correcto establece sesión y `/api/auth/me` la reconoce.
- [ ] Contraseña incorrecta → 401 con mensaje genérico idéntico al de
  usuario inexistente (sin *user enumeration*).
- [ ] La cookie no es accesible desde JavaScript (`HttpOnly` verificado).
- [ ] Rate limit activo: el 6º intento fallido en 15 min → 429.
- [ ] `SESSION_SECRET` viene del entorno; sin secretos en el repo.
- [ ] Tests: login OK, login mal, logout, sesión expirada, rate limit.

## Fuera de alcance

- UI de login (se resuelve en ISS-011 con el mínimo visual).
- Recuperación de contraseña (no aplica: un solo usuario admin).
