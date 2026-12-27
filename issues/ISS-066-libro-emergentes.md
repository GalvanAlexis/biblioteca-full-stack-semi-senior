# ISS-066 — Libro 16: Conceptos Emergentes (IA, RAG, distribuidos)

- **Fase:** 5 — Contenido
- **Prioridad:** Baja
- **Depende de:** ISS-050
- **Bloquea:** ISS-069
- **Puntos:** 4

## Objetivo

Generar `content/16-emergentes.md` (extenso, académico, 2025-2026). Este
libro es el que más depende de tendencias actuales: debe revisarse con
especial rigor de frescura.

## Alcance del contenido (índice académico, §16)

1. IA para desarrolladores: LLMs, prompting, RAG (pipeline completo:
   indexación → recuperación → generación), embeddings, agentes con
   herramientas.
2. Copilotos de código: limitaciones, validación del código generado.
3. Sistemas distribuidos: consistencia (CAP, PACELC), replicación,
   particionamiento, tolerancia a fallos.
4. Patrones de resiliencia: circuit breaker, bulkhead, retry con jitter,
   timeout escalonado.
5. Colas y streaming: Kafka, RabbitMQ, particionamiento, replay, consumer
   groups.
6. Mensajería asíncrona: event sourcing, outbox pattern, sagas.
7. Búsqueda semántica y RAG (ver también el libro de Bases de Datos §10).
8. Web moderna: PWA, service workers, edge computing, HTTP/3.
9. Open source: licencias, contribution workflow, code of conduct.
10. Ética y datos: LGPD/GDPR, anonimización, sesgo algorítmico.
11. Tendencias 2026: agentes autónomos, MCP y herramientas para IA,
    IA en el edge/dispositivo, evaluación de LLMs.

## Requisitos de calidad

- [ ] Formato según ISS-050.
- [ ] ≥ 3 hipervínculos cruzados, p. ej. a:
  `[[libro:06-bases-datos#…]]`, `[[libro:08-backend#…]]`,
  `[[libro:12-seguridad#…]]`, `[[libro:11-testing#…]]`.
- [ ] Explicar RAG con el nivel académico del índice (ya redactado en la
  conversación original: flujo, componentes, variantes, limitaciones).

## Criterios de aceptación

- [ ] `npm run validate:content` pasa.
- [ ] Renderiza sin errores; progreso correcto.
- [ ] Hipervínculos válidos.
- [ ] Las tendencias citadas son de 2025-2026 (revisión explícita de
  frescura antes de cerrar).
