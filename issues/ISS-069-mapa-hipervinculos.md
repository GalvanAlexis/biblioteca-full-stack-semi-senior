# ISS-069 — Mapa de hipervínculos entre libros

- **Fase:** 5 — Contenido
- **Prioridad:** Media
- **Depende de:** ISS-051 … ISS-068 (parcial: con ≥ 10 libros se puede
  iniciar)
- **Bloquea:** ISS-046 (calidad final), ISS-074
- **Puntos:** 3

## Objetivo

Construir y validar el mapa de enlaces que hace que la biblioteca sea una
red navegable: que cada libro conecte con sus temas vecinos y que ningún
enlace esté roto.

## Tareas

- [ ] Inventariar todos los `[[libro:<slug>#<seccion>]]` existentes en
  `content/`.
- [ ] Detectar libros "islas" (sin enlaces entrantes) y añadir enlaces
  desde libros vecinos.
- [ ] Detectar enlaces salientes rotos (slug o sección inexistente) →
  corregir.
- [ ] Asegurar distribución mínima: cada libro con ≥ 3 enlaces salientes
  y ≥ 2 entrantes.
- [ ] Generar `docs/mapa-hipervinculos.md` (tabla libro → destinos) como
  documentación viva.
- [ ] Automatizar la verificación en CI (guardia de ISS-046): el build
  falla con enlaces rotos.
- [ ] Verificar en el lector: navegar por 5 rutas cruzadas elegidas al
  azar sin salirse del flujo.

## Criterios de aceptación

- [ ] Cero enlaces rotos (script en CI en verde).
- [ ] Ningún libro es isla (todos tienen ≥ 2 enlaces entrantes).
- [ ] `docs/mapa-hipervinculos.md` generado y actualizado.
- [ ] Navegación cruzada manual verificada en móvil y escritorio.
