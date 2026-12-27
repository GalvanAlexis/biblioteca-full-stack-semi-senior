# ISS-080 — README y guía de uso

- **Fase:** Documentación
- **Prioridad:** Media
- **Depende de:** proyecto funcional
- **Bloquea:** entrega
- **Puntos:** 2

## Objetivo

README completo para que cualquier persona (o LLM) entienda, ejecute y
despliegue el proyecto.

## Contenido

- [ ] Descripción de la biblioteca y captura de pantalla.
- [ ] Stack y arquitectura (resumen + enlace a ADRs).
- [ ] Requisitos previos y pasos de arranque local:
  `npm install` → variables en `.env` → `npm run dev`.
- [ ] Comandos: `dev`, `build`, `test`, `test:e2e`, `lint`,
  `validate:content`.
- [ ] Despliegue en Vercel (variables de entorno necesarias).
- [ ] Estructura de carpetas.
- [ ] Cómo añadir un libro nuevo (enlace a ISS-050/guía de autoría).
- [ ] Cómo funcionan los remarques y el progreso (modelo de datos breve).
- [ ] Seguridad: qué es secreto y dónde se configura.

## Criterios de aceptación

- [ ] Siguiendo el README, un desarrollador nuevo levanta el proyecto en
  ≤ 15 minutos.
- [ ] Todos los comandos documentados funcionan tal cual.
- [ ] Sin secretos en el README.
