---
bookId: 02-lenguajes
number: 2
title: Lenguajes y Paradigmas de Programación
subtitle: Tipos, ejecución asíncrona, lenguajes modernos y paradigmas
estimatedMinutes: 85
---

# Lenguajes y Paradigmas de Programación

Un desarrollador Semi Senior no se define por conocer la sintaxis superficial de muchos lenguajes, sino por comprender los modelos mentales que los sustentan: cómo gestionan la memoria, cómo representan los tipos, cómo planifican la concurrencia y qué compromisos asume cada paradigma. Cuando cambian las herramientas, esos modelos siguen siendo transferibles.

Este segundo volumen profundiza en JavaScript y TypeScript como lenguaje transversal del stack web moderno, examina otros lenguajes clave en backend y datos (Python, Java/C#, Go y SQL) y compara los paradigmas orientado a objetos, funcional, reactivo y asíncrono. Cada sección incluye bloques **Por qué importa**, ejemplos de código verificables, tablas comparativas, **Ideas clave** y **Autoevaluación rápida**.

## 1. Sistema de tipos en TypeScript: estáticos, genéricos y narrowing

TypeScript añade un sistema de tipos estructural y estático sobre JavaScript que se borra por completo en tiempo de compilación. Su objetivo no es imitar a Java o C#, sino capturar errores de contrato antes de ejecutar el código sin perder la expresividad dinámica de JavaScript. Las bases del diseño guiado por tipos se introducen en [[libro:01-fundamentos#4-programacion-orientada-a-tipos-y-diseno-por-contrato]].

> **Por qué importa:** Confundir tipado estructural con tipado nominal o abusar de `any` anula las garantías del compilador y traslada errores triviales de contrato a producción.

### 1.1 Tipado estructural frente a nominal

En sistemas nominales (Java, C#), dos tipos son compatibles solo si declaran explícitamente una relación de herencia o interfaz. En TypeScript (tipado estructural), la compatibilidad depende de la **forma** de los datos: si un objeto posee al menos las propiedades requeridas por una interfaz, satisface el contrato. Esto facilita la interoperabilidad con objetos literales y respuestas JSON, pero exige precaución con identificadores primitivos equivalentes (`string` para `UserId` y `OrderId`), donde conviene aplicar *branded types*.

### 1.2 Genéricos y restricciones

Los **genéricos** parametrizan funciones, interfaces y clases respecto a uno o varios tipos, evitando duplicar lógica o perder precisión con `any`. Con `extends` se imponen restricciones mínimas sobre el parámetro de tipo y con `keyof` se garantiza que una clave pertenezca realmente al objeto recibido.

```typescript
function obtenerPropiedad<T extends object, K extends keyof T>(
  objeto: T,
  clave: K,
): T[K] {
  return objeto[clave];
}

const usuario = { id: 'u-1', rol: 'editor' as const };
const rol = obtenerPropiedad(usuario, 'rol'); // tipo inferido: 'editor'
```

### 1.3 Uniones, intersecciones y *narrowing*

Las uniones (`A | B`) modelan alternativas mutuamente posibles, mientras que las intersecciones (`A & B`) combinan requisitos de varios tipos. El **narrowing** (estrechamiento de tipos) es el proceso mediante el cual el compilador refina un tipo amplio a otro más específico siguiendo el flujo de control: `typeof`, `instanceof`, el operador `in`, comparaciones estrictas (`===`) y retornos tempranos.

### 1.4 `unknown` frente a `any`

`any` desactiva el comprobador de tipos y propaga esa ceguera a cada variable que toca. `unknown` es el **tipo superior seguro** (*top type*): acepta cualquier valor en la entrada, pero prohíbe operar sobre él hasta que el código demuestre qué forma tiene mediante *narrowing* o validación en frontera (por ejemplo, con Zod o Valibot).

| Aspecto | `any` | `unknown` | `never` |
|---------|-------|-----------|---------|
| Acepta cualquier asignación | Sí | Sí | No (solo `never`) |
| Permite acceder a propiedades | Sí (sin verificar) | No (exige *narrowing*) | No aplica |
| Propagación de inseguridad | Contamina al resto del código | Fuerza validación explícita | Garantiza rama inalcanzable |
| Uso recomendado | Evitar salvo migraciones puntuales | Entradas externas, JSON, `catch (e)` | Exhaustividad en `switch` y funciones que lanzan |

### Ideas clave

- TypeScript es estructural: verifica la forma de los valores, no el nombre de la clase que los creó.
- Los genéricos con `extends` y `keyof` preservan la relación exacta entre entradas y salidas.
- `unknown` obliga a validar antes de usar; `any` desactiva las garantías del compilador.
- El *narrowing* convierte comprobaciones en tiempo de ejecución en certeza estática.

### Autoevaluación rápida

1. ¿Por qué `catch (error: unknown)` es preferible a `catch (error: any)` en TypeScript estricto?
2. Explique qué ocurre si una función genérica omite la restricción `K extends keyof T` al indexar `objeto[clave]`.

## 2. Módulos, closures, ámbito léxico y hoisting

Comprender cómo JavaScript resuelve nombres, encapsula estado y organiza archivos evita errores sutiles de estado compartido, fugas de memoria y dependencias circulares. Muchos fallos atribuidos a «comportamientos raros del lenguaje» son consecuencias directas de su modelo de ámbito léxico y de enlace de módulos.

> **Por qué importa:** Los *closures* y los módulos ESM son la base real de la encapsulación, los *hooks* de interfaz, los middlewares y los patrones funcionales en JavaScript y TypeScript.

### 2.1 Ámbito léxico y *closures*

JavaScript utiliza **ámbito léxico** (*lexical scoping*): el alcance de una variable queda determinado por el lugar del código fuente donde se declara, no por el lugar desde donde se invoca la función. Un **closure** ocurre cuando una función recuerda y mantiene acceso a las variables de su ámbito léxico externo incluso después de que la función externa haya terminado de ejecutarse.

```typescript
function crearLimitador(maximoIntentos: number) {
  let intentos = 0; // capturada por el closure; inaccesible desde fuera
  return function registrarIntento(): boolean {
    intentos += 1;
    return intentos <= maximoIntentos;
  };
}

const permitir = crearLimitador(3);
permitir(); // true
```

El riesgo clásico de los *closures* aparece al capturar referencias mutables dentro de bucles con `var` (hoy mitigado con `let`/`const`, que crean un enlace por iteración) o al retener objetos grandes en memoria dentro de listeners o cachés sin limpiar.

### 2.2 *Hoisting* y zona muerta temporal (TDZ)

Durante la fase de creación del contexto de ejecución, el motor registra las declaraciones antes de ejecutar línea por línea. Las declaraciones `function` se elevan completas (se pueden invocar antes de su línea); `var` se eleva inicializada en `undefined`; en cambio, `let`, `const` y `class` quedan en la **Zona Muerta Temporal (TDZ)** desde el inicio del bloque hasta su inicialización, lanzando `ReferenceError` si se leen antes. Por eso el código moderno prohíbe `var` y prefiere `const` por defecto.

### 2.3 Módulos ESM frente a CommonJS

En 2025–2026, **ECMAScript Modules (ESM)** es el estándar unificado tanto en navegadores como en Node.js, Deno y Bun. A diferencia de CommonJS (`require`/`module.exports`), que carga módulos de forma síncrona y dinámica en tiempo de ejecución, ESM analiza `import`/`export` de forma **estática**, habilitando *tree-shaking* (eliminación de código muerto en empaquetadores) y *bindings* vivos de solo lectura.

| Característica | CommonJS (`require`) | ESM (`import` / `export`) |
|----------------|----------------------|---------------------------|
| Resolución | Dinámica en tiempo de ejecución | Estática antes de ejecutar |
| Carga | Síncrona (copia de valores exportados) | Asíncrona (*live bindings* de solo lectura) |
| *Tree-shaking* | Limitado o inviable | Nativo y preciso |
| Soporte `top-level await` | No | Sí |

Las dependencias circulares en ESM no lanzan error de inmediato, pero pueden exponer bindings aún no inicializados (TDZ), por lo que conviene romper ciclos extrayendo contratos compartidos.

### Ideas clave

- El ámbito léxico se define al escribir el código; el *closure* conserva ese entorno tras retornar la función externa.
- `let` y `const` evitan fugas por *hoisting* gracias a la Zona Muerta Temporal.
- ESM permite análisis estático, *tree-shaking* y `top-level await`; CommonJS queda relegado a código heredado.

### Autoevaluación rápida

1. ¿Qué diferencia observable existe entre capturar una variable de bucle con `var` frente a `let` dentro de un `setTimeout`?
2. ¿Por qué los empaquetadores realizan mejor *tree-shaking* sobre ESM que sobre CommonJS?

## 3. Modelo de ejecución: event loop, microtareas y asincronía

JavaScript ejecuta el código de usuario en un **único hilo principal** por contexto (salvo *Web Workers* o *Worker Threads*), pero logra alta concurrencia en operaciones de entrada/salida gracias a su modelo no bloqueante basado en el **event loop**. Entender el orden exacto entre pila de llamadas, microtareas y macrotareas es indispensable para depurar condiciones de carrera en interfaz y servidor.

> **Por qué importa:** Bloquear el hilo principal con cómputo síncrono congela la interfaz del navegador o detiene todas las peticiones entrantes de un servidor Node.js.

### 3.1 Pila de llamadas, Web APIs y colas

El entorno de ejecución se compone de la **pila de llamadas** (*call stack*), el montículo (*heap*) y las colas de tareas gestionadas por el anfitrión (navegador o libuv en Node.js). Cuando se inicia una operación asíncrona (temporizador, `fetch`, lectura de disco), el hilo principal delega la espera al sistema operativo o a un pool interno y continúa vaciando la pila. Al completarse la operación, su *callback* se encola para ejecutarse cuando la pila quede vacía.

### 3.2 Microtareas frente a macrotareas

No todas las tareas asíncronas tienen la misma prioridad. Al vaciarse la pila de llamadas tras cada tarea, el motor drena **por completo** la **cola de microtareas** (`Promise.then/catch/finally`, `queueMicrotask`, `MutationObserver`) antes de tomar **una** macrotarea (`setTimeout`, `setInterval`, eventos de I/O o UI) y antes de que el navegador repinte un fotograma.

| Cola | Fuentes habituales | Cuándo se drena | Riesgo principal |
|------|--------------------|-----------------|------------------|
| Call stack | Código síncrono actual | Inmediato (LIFO) | Bloqueo de UI / event loop |
| Microtareas | Promesas resueltas, `queueMicrotask` | Todas tras cada tarea | Inanición (*starvation*) si se encadenan infinitamente |
| Macrotareas | `setTimeout`, I/O, eventos DOM | Una por ciclo del loop | Latencia acumulada si el loop está saturado |

### 3.3 `async/await`, concurrencia y cancelación

`async/await` es azúcar sintáctico sobre promesas: suspende la función en el `await` y programa la continuación como microtarea. Un error frecuente es **serializar operaciones independientes** usando `await` secuencial cuando deberían lanzarse en paralelo con `Promise.all` o `Promise.allSettled`. Además, toda petición externa debe soportar cancelación explícita mediante `AbortController`.

```typescript
async function cargarPanel(usuarioId: string, signal: AbortSignal) {
  // Ejecución concurrente en lugar de secuencial; tolera fallos parciales si se usa allSettled
  const [perfil, metricas] = await Promise.all([
    fetch(`/api/usuarios/${usuarioId}`, { signal }).then((r) => r.json()),
    fetch(`/api/metricas/${usuarioId}`, { signal }).then((r) => r.json()),
  ]);
  return { perfil, metricas };
}
```

Los patrones avanzados de concurrencia en servidor se profundizan en [[libro:08-backend#concurrencia-y-asincronia]].

### Ideas clave

- Un solo hilo no impide concurrencia de I/O, pero sí exige no bloquear la pila con CPU intensiva.
- Todas las microtareas pendientes se ejecutan antes de la siguiente macrotarea o renderizado.
- Usar `Promise.all` / `Promise.allSettled` evita latencias acumuladas por `await` secuenciales innecesarios.
- `AbortController` permite cancelar peticiones huérfanas y evitar fugas o actualizaciones tardías.

### Autoevaluación rápida

1. Dado `console.log(1)`, `setTimeout(() => console.log(2), 0)`, `Promise.resolve().then(() => console.log(3))` y `console.log(4)`, indique el orden exacto de salida y justifíquelo.
2. ¿Cuándo conviene `Promise.allSettled` frente a `Promise.all`?

## 4. Prototipos, clases y composición frente a herencia

Aunque ES6 introdujo la palabra clave `class`, JavaScript sigue siendo un lenguaje basado en **delegación prototipal**. Entender lo que ocurre debajo de la sintaxis `class` aclara cómo funciona `this`, qué coste tiene la cadena de prototipos y por qué el diseño moderno prefiere la composición.

> **Por qué importa:** Las jerarquías profundas de herencia acoplan subclases a detalles internos del padre; elegir composición mantiene los componentes reemplazables y fáciles de probar.

### 4.1 Cadena de prototipos y `this`

Cada objeto en JavaScript tiene una referencia interna (`[[Prototype]]`) hacia otro objeto o `null`. Cuando se lee una propiedad que no existe en el objeto, el motor recorre la cadena de prototipos hasta encontrarla o devolver `undefined`.

Por su parte, el valor de `this` en funciones tradicionales depende de **cómo se invoca** la función (como método, con `new`, con `call/apply/bind`, o suelta en modo estricto donde vale `undefined`), mientras que las **funciones flecha** (*arrow functions*) no tienen `this` propio y heredan el del ámbito léxico donde fueron definidas.

### 4.2 Clases modernas y campos privados

Las clases ES2022+ soportan campos privados reales (`#campo`), verificados por el motor en tiempo de ejecución —a diferencia de `private` en TypeScript, que solo existe en compilación—. También admiten métodos y bloques `static`, facilitando encapsulación estricta cuando se modela estado interno mutable.

```typescript
class ContadorSeguro {
  #valor = 0; // privado real en tiempo de ejecución

  incrementar(): number {
    this.#valor += 1;
    return this.#valor;
  }

  actual(): number {
    return this.#valor;
  }
}
```

### 4.3 Composición frente a herencia

La herencia modela una relación rígida *es-un* (*is-a*): si la clase base cambia un método protegido o su orden de inicialización, todas las subclases pueden romperse (*problema de la clase base frágil*). La **composición** modela una relación *tiene-un* o *usa-un* (*has-a*): un objeto delega responsabilidades en colaboradores inyectados por interfaz, permitiendo intercambiar comportamientos en tiempo de ejecución o en tests sin multiplicar subclases.

En la práctica: usa herencia solo para jerarquías pequeñas, estables y que respeten estrictamente LSP; usa composición para casi todo lo demás (estrategias de pago, adaptadores de persistencia, decoradores de logging).

### Ideas clave

- `class` en JavaScript es una capa sintáctica sobre delegación prototipal.
- `#campo` garantiza privacidad real en runtime; `private` en TypeScript es solo estático.
- Las funciones flecha fijan `this` léxicamente, evitando pérdidas de contexto en callbacks.
- La composición sobre la herencia reduce el acoplamiento y facilita el intercambio de colaboradores.

### Autoevaluación rápida

1. ¿Qué diferencia existe entre `private id: string` de TypeScript y `#id: string` de ECMAScript al compilar a JavaScript?
2. Dé un ejemplo concreto donde una jerarquía de herencia de tres niveles se simplifica pasando a composición.

## 5. Programación a nivel de tipos: uniones discriminadas, guards y mapped types

Más allá de anotar parámetros y retornos, TypeScript permite expresar invariantes y derivar tipos a partir de otros tipos (*type-level programming*). Dominar estas herramientas elimina duplicación de interfaces y mantiene sincronizados los modelos entre backend, API y frontend.

> **Por qué importa:** Cada vez que se duplican interfaces a mano entre respuestas de API, formularios y estado de UI aparecen desajustes silenciosos; derivar tipos desde una fuente única elimina esa clase de bugs.

### 5.1 Uniones discriminadas y *type guards*

Una **unión discriminada** combina tipos objeto que comparten una propiedad literal común (el discriminante, por ejemplo `estado` o `tipo`). Cuando la comprobación requiere lógica más allá de `typeof` o `in`, se escribe un **type guard** personalizado con predicado de tipo (`valor is Tipo`).

```typescript
type EventoPago =
  | { tipo: 'autorizado'; importe: number }
  | { tipo: 'rechazado'; codigo: string };

function esPagoAutorizado(
  evento: EventoPago,
): evento is Extract<EventoPago, { tipo: 'autorizado' }> {
  return evento.tipo === 'autorizado';
}
```

### 5.2 *Utility types* y *mapped types*

Los **mapped types** recorren las propiedades de un tipo existente para transformarlas (volverlas opcionales, de solo lectura o cambiar su valor). TypeScript incluye *utility types* estándar construidos sobre este mecanismo: `Partial<T>`, `Required<T>`, `Readonly<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`, `ReturnType<F>` y `Awaited<T>`.

```typescript
interface Usuario {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
}

type UsuarioPublico = Omit<Usuario, 'passwordHash'>;
type ActualizacionUsuario = Partial<Pick<Usuario, 'nombre' | 'email'>>;
```

### 5.3 Tipos condicionales e inferencia (`infer`) y `satisfies`

Los tipos condicionales (`T extends U ? X : Y`) y `infer` permiten extraer tipos internos (por ejemplo, el tipo resuelto de una promesa). Además, el operador `satisfies` (TS 4.9+) valida que un objeto literal cumpla un contrato sin ensanchar su tipo inferido, conservando el autocompletado exacto de sus claves literales.

```typescript
const rutas = {
  inicio: '/',
  lector: '/leer.html',
} satisfies Record<string, `/${string}`>;
// rutas.inicio conserva tipo literal '/' en lugar de ensancharse a string
```

### Ideas clave

- Las uniones discriminadas modelan máquinas de estados y payloads heterogéneos con seguridad total.
- Los *type guards* (`x is T`) encapsulan validaciones reutilizables con refinamiento estático.
- `Pick`, `Omit`, `Partial` y `Record` evitan duplicar definiciones de DTOs.
- `satisfies` verifica contratos manteniendo la inferencia literal más precisa.

### Autoevaluación rápida

1. ¿Qué ventaja ofrece `satisfies Record<string, string>` frente a anotar `: Record<string, string>` en un diccionario de configuración?
2. Escriba un *type guard* que verifique si un `unknown` es un objeto con la propiedad `message: string`.

## 6. Python en backend, automatización y datos

Python es uno de los lenguajes más versátiles del ecosistema actual gracias a su legibilidad y a su dominio absoluto en ingeniería de datos, automatización e inteligencia artificial. En backend web moderno (FastAPI, Litestar, Django), el estándar profesional combina anotaciones de tipo estáticas con validación en tiempo de ejecución.

> **Por qué importa:** Usar Python sin tipado ni comprensión de su modelo de concurrencia (GIL frente a `asyncio`) produce servicios difíciles de mantener y cuellos de botella inesperados bajo carga.

### 6.1 Tipado opcional, *dataclasses* y Pydantic

Desde Python 3.10+, las anotaciones de tipo (*type hints*) verificadas con `mypy` o `pyright` permiten detectar incompatibilidades antes de ejecutar. Para modelar estructuras de dominio inmutables se utilizan `@dataclass(frozen=True)`, mientras que en fronteras HTTP (APIs FastAPI) **Pydantic** valida y parsea JSON con un enfoque equivalente al de Zod en TypeScript.

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Remarque:
    section_id: str
    color: str
    quote: str
```

### 6.2 `asyncio`, multiproceso y el GIL

Para operaciones limitadas por red o disco (I/O-bound), Python emplea `asyncio`, un *event loop* cooperativo basado en `async`/`await`. Sin embargo, su limitación histórica para cómputo paralelo es el **GIL** (*Global Interpreter Lock*), que serializa la ejecución de bytecode Python dentro de un proceso. Aunque Python 3.13/3.14 avanza con compilaciones experimentales *free-threaded* (sin GIL), en cargas intensivas de CPU sigue siendo habitual escalar mediante `multiprocessing`, colas de tareas (Celery/RQ) o delegar el cálculo a librerías nativas en C/Rust (NumPy, Polars).

### Ideas clave

- `mypy`/`pyright` + `dataclasses` + Pydantic elevan la seguridad contractual de Python en producción.
- `asyncio` escala concurrencia de I/O, no paralelismo de CPU.
- Para CPU intensiva, el escalado pasa por múltiples procesos o extensiones nativas.

### Autoevaluación rápida

1. ¿Qué diferencia práctica existe entre usar `asyncio` y `multiprocessing` en Python?
2. ¿Por qué `@dataclass(frozen=True)` ayuda a prevenir errores de estado compartido?

## 7. Lenguajes compilados de servidor: Java, C# y Go

Cuando los sistemas crecen en volumen de tráfico, requisitos de latencia predecible o tamaño de organización, los lenguajes estáticos compilados (sobre máquina virtual o binario nativo) ofrecen un equilibrio sólido entre rendimiento y mantenibilidad.

> **Por qué importa:** Conocer los modelos de concurrencia y compilación de Java, C# y Go te permite elegir la herramienta adecuada para servicios de alta exigencia en lugar de sobredimensionar hardware.

### 7.1 Java y C#: JVM/CLR, genéricos, streams e inyección de dependencias

Java (21 LTS+) y C# (.NET 8/9 LTS) dominan sistemas empresariales de alta exigencia gracias a sus máquinas virtuales optimizadas por compilación JIT (y opciones AOT), recolector de basura maduro, tipado nominal fuerte, colecciones declarativas (*Streams* en Java, *LINQ* en C#) e inyección de dependencias integrada (Spring Boot, ASP.NET Core). Ambos han incorporado características modernas como `record` inmutables, *pattern matching* y, en Java 21, **Virtual Threads** para atender decenas de miles de conexiones concurrentes sin bloquear hilos del sistema operativo.

### 7.2 Go: simplicidad, *goroutines* y *channels*

Go apuesta por compilación rápida a binario nativo, sintaxis minimalista, manejo explícito de errores por valor y concurrencia basada en **CSP** (*Communicating Sequential Processes*): miles de *goroutines* ligeras multiplexadas sobre hilos del SO y comunicadas mediante *channels* («no compartas memoria para comunicarte; comunícate para compartir memoria»). Es referente en CLIs, proxies, microservicios de baja latencia e infraestructura cloud.

```go
func worker(trabajos <-chan int, resultados chan<- int) {
    for j := range trabajos {
        resultados <- j * 2
    }
}
```

### Ideas clave

- Java 21+ y .NET 8/9 combinan tipado fuerte, ecosistemas maduros y alto rendimiento sostenido.
- Go simplifica servicios concurrentes y despliegue con binarios estáticos y *goroutines*.
- En ambos mundos, la concurrencia ligera (Virtual Threads o goroutines) evita el coste de hilos pesados del SO.

### Autoevaluación rápida

1. ¿Qué problema resuelven los *Virtual Threads* de Java 21 frente a los hilos tradicionales de plataforma?
2. ¿En qué tipo de servicios destaca Go frente a Java o C#?

## 8. SQL como lenguaje declarativo de primer nivel

SQL rara vez se trata con el mismo rigor que los lenguajes de aplicación, pese a ser el lenguaje más longevo y determinante en la mayoría de los sistemas full stack. Dominarlo evita trasladar volumen innecesario de datos a la capa de aplicación.

> **Por qué importa:** Procesar agregaciones, filtros y rankings directamente en el motor SQL suele superar en órdenes de magnitud al procesamiento imperativo en memoria de Node.js o Python.

### 8.1 Pensamiento declarativo y optimización en motor

SQL se basa en el álgebra relacional: describes *qué* conjunto de datos deseas y el planificador de consultas decide *cómo* obtenerlo (escaneo secuencial, índice B-tree, *hash join* o *merge join*).

### 8.2 CTEs y funciones de ventana

Las expresiones de tabla comunes (`WITH`) mejoran la legibilidad modularizando subconsultas, mientras que las **funciones de ventana** (`ROW_NUMBER()`, `RANK()`, `SUM() OVER (...)`) permiten calcular rankings y acumulados sin colapsar las filas como hace `GROUP BY`.

```sql
WITH ventas_por_libro AS (
  SELECT
    book_id,
    COUNT(*) AS total_remarques
  FROM highlights
  GROUP BY book_id
)
SELECT
  book_id,
  total_remarques,
  RANK() OVER (ORDER BY total_remarques DESC) AS posicion
FROM ventas_por_libro;
```

### Comparativa general del ecosistema multiparadigma

| Lenguaje | Modelo de tipos | Concurrencia principal | Fortaleza principal (2025–2026) |
|----------|-----------------|------------------------|----------------------------------|
| TypeScript | Estático estructural (borrado en runtime) | Event loop (single-thread I/O) | Full stack web, UI y APIs ligeras |
| Python | Dinámico con *type hints* opcionales | `asyncio` + multiproceso / nativo | IA/ML, datos, scripting y APIs FastAPI |
| Java / C# | Estático nominal (JIT / AOT) | Hilos OS, `async/await`, Virtual Threads | Sistemas empresariales de gran escala |
| Go | Estático estructural por interfaces | *Goroutines* y *channels* (CSP) | Infraestructura, redes, servicios de baja latencia |
| SQL | Estático en esquema de tabla | Transacciones ACID y MVCC en motor | Filtrado, agregación e integridad relacional |

### Ideas clave

- SQL es declarativo: el optimizador elige el plan físico según estadísticas e índices.
- CTEs y funciones de ventana resuelven análisis complejos en una sola pasada de base de datos.
- Reducir viajes de red y filas transferidas impacta más en latencia que microoptimizar bucles en aplicación.

### Autoevaluación rápida

1. ¿Por qué una consulta SQL con función de ventana suele ser preferible a traer toda la tabla a Node.js para calcular un ranking?
2. ¿Qué diferencia hay entre `GROUP BY` y `OVER (PARTITION BY ...)`?

## 9. Paradigmas de programación: OOP, funcional, reactivo y asíncrono

Un paradigma es una disciplina para estructurar el cómputo y controlar los cambios de estado. Los lenguajes modernos rara vez son puros: combinan piezas de varios paradigmas según la capa del sistema.

> **Por qué importa:** Aplicar un único paradigma a la fuerza (por ejemplo, jerarquías OOP donde basta una función pura, o flujos reactivos complejos para un CRUD simple) añade fricción innecesaria.

### 9.1 Orientado a objetos (OOP)

Organiza el sistema alrededor de entidades que encapsulan estado y exponen comportamiento mediante mensajes o métodos. Sus pilares —encapsulación, abstracción y polimorfismo— brillan al modelar dominios con ciclo de vida, puertos/adaptadores y servicios con dependencias inyectables. Su mayor trampa es abusar de la herencia y dispersar estado mutable compartido.

### 9.2 Funcional (FP)

Trata el cálculo como evaluación de funciones matemáticas sin efectos colaterales. Se apoya en inmutabilidad, funciones puras, **funciones de orden superior** (*higher-order functions* que reciben o devuelven funciones), **currying** (transformar `f(a, b)` en `f(a)(b)` para aplicación parcial) y composición. En aplicaciones web es el estándar de facto para transformar datos, reducir estado y escribir lógica de dominio fácilmente verificable.

```typescript
// Currying y función de orden superior para validar umbrales reutilizables
const mayorQue = (minimo: number) => (valor: number): boolean => valor > minimo;
const esAdulto = mayorQue(17);
const edadesValidas = [15, 22, 30].filter(esAdulto); // [22, 30]
```

### 9.3 Reactivo (*Reactive Programming*)

Modela flujos de datos y eventos en el tiempo (*streams* observables) sobre los que se aplican operadores declarativos (`map`, `filter`, `debounceTime`, `switchMap`). Herramientas como **RxJS** (central en Angular) o los modelos de flujo unidireccional (**Flux/Redux**, *signals* en React/Solid/Vue/Angular) resuelven la sincronización de múltiples eventos de usuario, búsquedas en vivo y cancelación automática de peticiones obsoletas.

### 9.4 Asíncrono y no bloqueante

Más que un estilo sintáctico, define cómo un programa espera eventos externos sin inmovilizar recursos de cómputo. Al combinar asincronía con transparencia referencial o manejo explícito de errores (`Result` o promesas tipadas), el código mantiene control sobre tiempos de espera, reintentos y cancelación.

| Paradigma | Unidad básica | Gestión del estado | Dónde brilla |
|-----------|---------------|--------------------|--------------|
| OOP | Objeto / interfaz | Encapsulado en instancias | Puertos, adaptadores, entidades de dominio |
| Funcional | Función pura | Inmutable; transformaciones | Reglas de negocio, pipelines de datos, reducers |
| Reactivo | Stream / Signal | Flujo declarativo de cambios | Búsquedas en vivo, WebSockets, estado UI complejo |
| Asíncrono | Futuro / Promesa / Canal | Continuaciones no bloqueantes | I/O de red, colas, orquestación de APIs |

Las estructuras de datos que sostienen el rendimiento de estos paradigmas se estudian en [[libro:03-estructuras-datos#complejidad]], y su aplicación en interfaces modernas en [[libro:07-frontend#estado-y-reactividad]].

### Ideas clave

- Los sistemas reales son híbridos: OOP en los límites y arquitectura, funcional en el núcleo de decisión.
- Las funciones de orden superior y el *currying* permiten componer reglas sin estado mutable.
- La programación reactiva resuelve flujos temporales complejos (como cancelar búsquedas previas con `switchMap`), pero es excesiva para peticiones puntuales.

### Autoevaluación rápida

1. ¿En qué caso concreto un stream reactivo con `debounceTime` y `switchMap` supera a un simple `addEventListener` con `fetch`?
2. Escriba una función de orden superior en TypeScript que envuelva cualquier función síncrona y mida su tiempo de ejecución.

## 10. Criterios de selección de lenguajes en 2025–2026

Elegir tecnología en un proyecto profesional no es cuestión de preferencias personales ni de modas de redes sociales, sino de alinear capacidades técnicas con restricciones de equipo, negocio y operación.

> **Por qué importa:** Cambiar de lenguaje a mitad de un proyecto cuesta órdenes de magnitud más que dedicar una tarde a evaluar ecosistema, contratación, latencia y mantenibilidad antes de empezar.

### 10.1 Dimensiones de decisión

1. **Perfil y experiencia del equipo:** Un lenguaje técnicamente «óptimo» que el equipo no domina produce más bugs y cuellos de botella que una alternativa sólida y conocida.
2. **Ecosistema y librerías del dominio:** Para ML/IA y ciencia de datos, Python es casi ineludible; para aplicaciones web full stack con compartición de esquemas, TypeScript reduce fricción entre cliente y servidor.
3. **Requisitos de rendimiento y latencia:** Microservicios de red, proxies o procesamiento concurrente intensivo favorecen Go o Rust; APIs CRUD de negocio rara vez están limitadas por la CPU del lenguaje sino por la base de datos y la red.
4. **Coste operativo y despliegue:** Tamaño de imagen, arranque en frío (*cold start* en serverless), consumo de memoria y herramientas de observabilidad disponibles.

| Escenario | Opción recomendada (2025–2026) | Alternativa sólida | Evitar si… |
|-----------|--------------------------------|--------------------|------------|
| Producto web full stack / SaaS | TypeScript (Node/Next/APIs) | Python (FastAPI) + TS frontend | Se requiere cómputo numérico pesado en el mismo proceso |
| Backend de microservicios / red | Go | Java 21+ / .NET 8+ | El equipo necesita abstracciones ricas de dominio OOP rápidas |
| Pipelines de datos / IA / RAG | Python | TypeScript como orquestador externo | Se busca baja latencia CPU-bound sin delegar a nativo |
| Sistema corporativo regulado | Java / C# | TypeScript estricto bien modularizado | El proyecto es un MVP ligero o función serverless puntual |

### Ideas clave

- La mayoría de las aplicaciones web están limitadas por I/O y base de datos, no por la velocidad bruta del lenguaje.
- Compartir contratos de tipos (TypeScript + Zod/OpenAPI) acelera equipos full stack pequeños.
- Toda elección de lenguaje debe justificar el coste de contratación, aprendizaje y operación a dos o tres años vista.

### Autoevaluación rápida

1. Un equipo de tres desarrolladores JavaScript debe construir un SaaS B2B con panel web, API REST y envío de correos. ¿Qué stack elegiría y por qué descartaría microservicios en tres lenguajes distintos?
2. ¿En qué escenario específico sí justificaría introducir Go o Rust junto a un backend existente en TypeScript o Python?

## 11. Tipado gradual, migración y análisis estático

En el mundo real rara vez se parte de cero: lo habitual es heredar bases de código JavaScript o Python sin tipos y endurecerlas sin detener la entrega de funcionalidades. El **tipado gradual** permite avanzar módulo por módulo desde código dinámico hacia contratos verificables.

> **Por qué importa:** Reescribir desde cero un sistema en producción suele fracasar; migrar de forma incremental mediante análisis estático mejora la calidad mientras el producto sigue operando.

### 11.1 Estrategia de migración gradual

En TypeScript se habilita `allowJs: true` y `checkJs: false` al inicio, renombrando archivos críticos (dominio, validaciones, clientes de API) a `.ts` primero. Una vez cubiertos los bordes, se activan progresivamente las banderas de `strict`: `noImplicitAny`, `strictNullChecks`, `strictFunctionTypes` y `noUncheckedIndexedAccess`.

```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "NodeNext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "skipLibCheck": true
  }
}
```

En Python se sigue un camino análogo: añadir anotaciones de tipo en las firmas públicas y ejecutar `pyright` o `mypy` en modo incremental sobre los módulos nuevos antes de exigir cobertura global en CI.

### 11.2 Análisis estático complementario

El compilador de tipos no detecta todo: reglas de estilo, complejidad ciclomática, imports prohibidos entre capas o bugs sutiles de promesas sin `await` (`@typescript-eslint/no-floating-promises`) requieren **linters** y **formateadores** automatizados:

- **Linting:** ESLint (flat config) con `typescript-eslint`, o herramientas unificadas de alto rendimiento en Rust como **Biome** o **Oxlint** en proyectos JS/TS; **Ruff** en Python.
- **Formato determinista:** Prettier o Biome eliminan debates estéticos en revisiones de código.
- **Puertas en CI:** Ningún PR debería fusionarse si falla la verificación de tipos (`tsc --noEmit`), el linter o los tests.

### Ideas clave

- El tipado gradual permite endurecer proyectos heredados por capas sin detener el desarrollo.
- `strictNullChecks` y `noUncheckedIndexedAccess` eliminan la mayoría de errores de referencia nula.
- `tsc --noEmit` + linter (`no-floating-promises`) + formateador en CI convierten las convenciones en reglas automáticas.

### Autoevaluación rápida

1. ¿Qué bug frecuente en JavaScript captura la regla `@typescript-eslint/no-floating-promises` que `tsc` por sí solo no bloquea?
2. Ordene los pasos para migrar un módulo crítico de JavaScript a TypeScript estricto sin romper otros módulos que lo importan.

## 12. Tendencias: runtimes modernos, TypeScript estándar y convergencia

El panorama de lenguajes en 2025–2026 muestra una convergencia clara: los lenguajes dinámicos adoptan verificación estática y herramientas rápidas escritas en lenguajes nativos, mientras que los lenguajes estáticos adoptan inferencia, *pattern matching* y sintaxis más concisa.

> **Por qué importa:** Entender hacia dónde convergen los runtimes y compiladores evita apostar por herramientas en declive y prepara tu código para ejecutarse con menos fricción entre entornos.

### 12.1 TypeScript como estándar de facto y ejecución directa

TypeScript ha pasado de ser una opción en proyectos grandes a convertirse en el estándar por defecto de bibliotecas, frameworks y APIs web. Al mismo tiempo, tanto **Node.js (22/24 LTS)** como **Deno** y **Bun** han incorporado soporte nativo para ejecutar archivos `.ts` directamente (mediante *type stripping* en Node.js), reduciendo la necesidad de configuraciones complejas de transpilación en scripts y herramientas locales.

### 12.2 Runtimes modernos de JavaScript

Node.js sigue siendo el estándar con mayor madurez y compatibilidad empresarial, pero **Deno** (seguridad por permisos, Web APIs estándar) y **Bun** (arranque ultrarrápido sobre JavaScriptCore, gestor de paquetes y runner integrados) han impulsado mejoras notables en rendimiento y experiencia de desarrollo, obligando a todos los runtimes a converger alrededor de estándares web (`fetch`, `Request`, `Response`, `WebCrypto`, `Streams`).

### 12.3 Convergencia de paradigmas y herramientas nativas

- **Lenguajes estáticos más expresivos:** Java, C#, Kotlin y Swift incorporan *records*, tipos sellados y *pattern matching* inspirados en la programación funcional.
- **Tooling escrito en Rust/Go/Zig:** Compiladores, linters y empaquetadores (Vite/Rolldown, SWC, Biome, Ruff, `tsc` en Go/nativo en evolución) multiplican la velocidad de feedback en local y CI.
- **Contratos compartidos de punta a punta:** Esquemas declarativos (Zod, Valibot, OpenAPI) y RPC tipado reducen la brecha entre frontend y backend.

### Referencias

- Crockford, D. — *JavaScript: The Good Parts* (2008).
- Flanagan, D. — *JavaScript: The Definitive Guide* (7.ª ed., 2020).
- Simpson, K. — *You Don't Know JS Yet* (2.ª ed., 2020).
- Vanderkam, D. — *Effective TypeScript* (2.ª ed., 2024).
- Goldberg, D. — "TypeScript Handbook & Type-Level Programming" (Microsoft, 2024).
- Ramalho, L. — *Fluent Python* (2.ª ed., 2022).
- Donovan, A. & Kernighan, B. — *The Go Programming Language* (2015).
- Kleppmann, M. — *Designing Data-Intensive Applications* (2017).
- Ecma International — *ECMAScript Language Specification (ECMA-262)*.

### Ideas clave

- Node.js, Deno y Bun convergen en Web APIs estándar y ejecución directa de TypeScript.
- El ecosistema de herramientas migra hacia implementaciones nativas (Rust/Go) para acelerar build y linting.
- Los paradigmas convergen: tipado estático con inferencia, inmutabilidad por defecto y *pattern matching*.

### Autoevaluación rápida

1. ¿Qué ventaja práctica aporta que Node.js, Deno y Bun compartan estándares como `fetch` y `WebCrypto`?
2. Mencione dos características que los lenguajes OOP clásicos han adoptado recientemente desde la programación funcional.
