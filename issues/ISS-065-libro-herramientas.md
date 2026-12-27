# ISS-065 — Libro 15: Herramientas y Entorno de Trabajo

- **Fase:** 5 — Contenido
- **Prioridad:** Baja
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 3

## Objetivo

Generar `content/15-herramientas.md` (extenso, académico, 2025-2026).

## Alcance del contenido (índice académico, §15)

1. Terminal: shell (bash/zsh), pipes, redirección, grep, find, xargs.
2. Editores: VS Code / JetBrains, atajos, refactorización integrada,
   copilotos de código (Copilot, Cursor, Codex) con buenas prácticas.
3. Paquetes: npm, pnpm, yarn; lockfiles, workspaces, monorepos
   (Turborepo, Nx).
4. API clients: Postman, Insomnia, Bruno, HTTPie.
5. Debugging: DevTools, logging remoto, breakpoints condicionales.
6. Bases de datos: clientes GUI (TablePlus, DBeaver, Compass), CLI de
   migraciones.
7. Linux básico: permisos, procesos, systemd, crontab, SSH.
8. Automatización con scripts y agentes de IA en el flujo diario.
9. Gestión de entornos: .env, versiones de Node/JDK, nvm/fnm, devcontainers.
10. Tendencias 2025-2026: IDE con agentes integrados, terminals modernas,
    dev environments reproducibles.

## Requisitos de calidad

- [ ] Formato según ISS-050 (≥ 10 secciones; ampliar con: dotfiles,
  atajos productividad, entornos remotos/SSH, WSL si aplica).
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:10-devops#…]]`, `[[libro:07-frontend#…]]`,
  `[[libro:16-emergentes#…]]`.
- [ ] Comandos reales en bloques de código.

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos; contenido vigente 2025-2026.
