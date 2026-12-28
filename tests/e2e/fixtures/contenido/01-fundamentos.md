---
bookId: 01-fundamentos
number: 1
title: Fundamentos de Ingeniería de Software
subtitle: Principios, patrones y prácticas para construir software mantenible
estimatedMinutes: 120
---

# Fundamentos de Ingeniería de Software

Este volumen de prueba sirve para verificar los flujos de la biblioteca y
simula la longitud de un libro real con varios párrafos por sección.

## 1. Principios SOLID

Los principios SOLID guían el diseño de software mantenible y reducen el coste del cambio. Aplicarlos de forma consciente ayuda a que el código pueda leerse, probarse y modificarse sin miedo a romper comportamientos existentes.

El principio de responsabilidad única indica que una clase debe tener una sola razón para cambiar. Las pruebas automatizadas que validan estos principios se estudian en [[libro:02-lenguajes#2-programacion-orientada-a-objetos]].

El principio de abierto y cerrado propone que el software esté abierto a la extensión y cerrado a la modificación. El principio de sustitución de Liskov exige que los subtipos respeten el contrato de sus tipos base.

La inversión de dependencias recomienda depender de abstracciones y no de implementaciones concretas. La segregación de interfaces evita que un cliente dependa de métodos que no utiliza.

Aplicar estos principios no es un fin en sí mismo: son guías para tomar decisiones de diseño que mantengan el coste del cambio bajo a lo largo del tiempo. Cada principio debe equilibrarse con las necesidades reales del proyecto.

Documentar las decisiones de diseño ayuda al siguiente desarrollador a comprender por qué el código está estructurado de una manera determinada. Un buen diseño se reconoce porque las modificaciones futuras son locales y predecibles.

## 2. Acoplamiento y cohesión

El acoplamiento mide las dependencias entre módulos y la cohesión mide cuánto pertenecen juntos los elementos de un módulo. Un buen diseño busca bajo acoplamiento y alta cohesión.

Cuando dos módulos están fuertemente acoplados, un cambio en uno obliga a modificar el otro y aumenta el riesgo de introducir errores. Reducir el acoplamiento permite sustituir una implementación sin tocar el resto del sistema.

La cohesión alta significa que una clase o un módulo tiene una responsabilidad clara y todos sus métodos colaboran para cumplirla. Una cohesión baja suele indicar que el módulo acumula responsabilidades ajenas.

Medir el acoplamiento y la cohesión de forma cualitativa ayuda a revisar la arquitectura antes de que los problemas se hagan difíciles de corregir. Las revisiones de código son un buen momento para detectar dependencias innecesarias.

El equilibrio entre ambos conceptos es la base de la mayoría de los patrones de diseño y de las arquitecturas por capas. Ninguno de los dos debe llevarse al extremo sin considerar el contexto.

## 3. Manejo de errores

El manejo de errores explícito evita fallos silenciosos y facilita el diagnóstico. Los errores deben registrarse con contexto suficiente sin exponer datos sensibles.

Distinguir entre errores esperados y errores inesperados permite responder de forma adecuada en cada caso. Un error de validación debe devolver un mensaje claro al usuario; un fallo interno debe registrarse y devolver una respuesta genérica.

Los bloques de captura no deben ocultar lo que ocurrió. Como mínimo, conviene registrar la causa original y la operación que falló para poder reproducir el problema más tarde.

Si una operación falla, es mejor dejarla fallar de forma visible que continuar con un estado inconsistente. Los reintentos deben limitarse y aplicar esperas crecientes para no empeorar la situación.

Los mensajes de error dirigidos a la persona usuaria deben explicar qué se puede hacer a continuación sin revelar detalles internos del sistema. Los detalles técnicos pertenecen a los registros del servidor.
