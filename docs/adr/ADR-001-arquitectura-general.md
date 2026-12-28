# ADR-001 — Arquitectura general

- **Estado:** aceptado
- **Fecha:** 2026-12-28

## Contexto

El proyecto necesita una biblioteca web estática (HTML/CSS/JS vanilla)
más un backend serverless para autenticación, progreso y resaltados,
y un almacenamiento persistente. El contenido son libros en Markdown.

## Decisión

La aplicación se divide en:

- Sitio estático en `public/` (portada, buscador, lector), servido por
  Vercel o por `scripts/serve.mjs` en local.
- API serverless en `api/` (auth, progreso, highlights) con helpers en
  `lib/`.
- Almacenamiento clave-valor en Vercel KV (o adaptadores locales:
  memoria y archivo JSON).

## Alternativas consideradas

- Todo en cliente (sin backend): descartado, porque el progreso y los
  resaltados deben persistir entre dispositivos.
- Framework completo (React/Next): descartado, por la decisión P5 de
  HTML/CSS/JS vanilla.

## Consecuencias

- El frontend puede renderizarse sin servidor; el lector carga el
  Markdown bajo demanda.
- El backend es opcional para visitantes: el progreso y los resaltados
  requieren sesión de editor.
