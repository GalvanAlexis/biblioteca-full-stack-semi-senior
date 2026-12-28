---
bookId: 02-lenguajes
number: 2
title: Lenguajes y Paradigmas de Programación
subtitle: Tipado, paradigmas y modelos de ejecución
estimatedMinutes: 90
---

# Lenguajes y Paradigmas de Programación

Volumen de prueba para la navegación entre libros y la comprobación de secciones.

## 1. Tipado estático y dinámico

El tipado estático detecta errores antes de ejecutar el programa, mientras que el tipado dinámico aplaza esa comprobación al tiempo de ejecución.

Un sistema de tipos expresa las invariantes del dominio y documenta el contrato de las funciones. Cuanto más preciso sea el tipo, más ayuda ofrecerá el compilador para detectar usos incorrectos.

El tipado gradual permite combinar zonas tipadas y zonas dinámicas en un mismo código. La clave está en decidir dónde merece la pena invertir en tipos más estrictos.

La inferencia de tipos reduce la verbosidad sin renunciar a la seguridad. Aun así, los tipos explícitos en las fronteras públicas mejoran la legibilidad de la API.

## 2. Programación orientada a objetos

La programación orientada a objetos organiza el código en torno a objetos que combinan estado y comportamiento.

Encapsular el estado interno detrás de métodos públicos protege las invariantes del objeto. La herencia debe usarse con moderación y preferir la composición cuando sea posible.

El polimorfismo permite tratar objetos de tipos distintos a través de una interfaz común. Esto reduce las ramificaciones condicionales y facilita extender el comportamiento.

El diseño orientado a objetos se beneficia de pruebas unitarias frecuentes que validen el comportamiento observable de cada objeto.

## 3. Paradigmas funcionales

Los lenguajes funcionales tratan las funciones como valores de primera clase y favorecen la inmutabilidad.

Las funciones puras devuelven siempre el mismo resultado para las mismas entradas y no producen efectos secundarios. Esto las hace más fáciles de probar y razonar.

La composición de funciones permite construir lógica compleja a partir de piezas pequeñas y reutilizables. Las transformaciones sobre colecciones son un ejemplo habitual.

La inmutabilidad reduce los errores causados por cambios compartidos en el estado. Cuando se necesita actualizar una estructura, se crea una nueva copia con los cambios aplicados.
