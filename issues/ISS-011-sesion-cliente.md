# ISS-011 — Estado de sesión en cliente (editor vs visitante)

- **Fase:** 1 — Autenticación
- **Prioridad:** Alta
- **Depende de:** ISS-010
- **Bloquea:** ISS-011 → ISS-044, ISS-045 (edición de remarques)
- **Puntos:** 3

## Objetivo

Que la interfaz sepa quién es el usuario y muestre dos modos:

- **Modo editor (tú):** puede remarcar, marcar secciones leídas, ver todo.
- **Modo visitante (los demás):** solo lectura; ve el progreso pero no puede
  modificar nada.

## Tareas

- [ ] Al cargar la app, consultar `GET /api/auth/me` una sola vez.
- [ ] Layout de login discreto (botón "Entrar" en la landing; al entrar,
  formulario usuario/contraseña con botón grande).
- [ ] Estado global mínimo: `{ authed, username }` (store simple en JS).
- [ ] En modo visitante:
  - ocultar/deshabilitar los controles de remarque y "marcar leído"
  - mostrar indicador "Modo lectura — progreso de BladoPC"
- [ ] En modo editor: mostrar avatar/etiqueta "Tú" y botón "Salir".
- [ ] Manejar sesión expirada: degradar a visitante sin romper la UI.

## Criterios de aceptación

- [ ] Un visitante jamás ve un control que escriba (verificado con tests E2E).
- [ ] Tras login, la UI cambia a modo editor sin recargar la página.
- [ ] Al cerrar sesión, la UI vuelve a visitante y el botón de remarcar desaparece.
- [ ] Sesión expirada → la UI degrada a visitante con aviso, sin errores en consola.
- [ ] Funciona igual en touch y mouse.

## Fuera de alcance

- Persistencia de remarques (ISS-045) y progreso (ISS-021).
