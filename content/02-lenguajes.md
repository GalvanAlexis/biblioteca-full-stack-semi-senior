---
bookId: 02-lenguajes
number: 2
title: Lenguajes y Paradigmas de Programación
subtitle: Tipos, ejecución asíncrona, lenguajes modernos y paradigmas
estimatedMinutes: 130
---

# Lenguajes y Paradigmas de Programación

Un desarrollador Semi Senior no se define por conocer la sintaxis superficial de muchos lenguajes, sino por comprender los modelos mentales que los sustentan: cómo gestionan la memoria, cómo representan los tipos, cómo planifican la concurrencia y qué compromisos asume cada paradigma. Cuando cambian las herramientas o los frameworks, esos modelos siguen siendo transferibles.

Este segundo volumen profundiza en JavaScript y TypeScript como lenguaje transversal del stack web moderno, examina con rigor los lenguajes clave en servidor y datos (Python, Java, C#, Go y SQL), contrasta los paradigmas orientado a objetos, funcional, reactivo y asíncrono, y analiza los criterios técnicos para elegir lenguaje, migrar bases dinámicas hacia tipado estricto y evaluar las tendencias de runtimes en 2025–2026.

Cada sección incluye bloques **Por qué importa**, ejemplos de código verificables, tablas comparativas, **Ideas clave** y **Autoevaluación rápida**.

## 1. Sistema de tipos en TypeScript: estáticos, genéricos y narrowing

TypeScript añade un sistema de tipos estructural y estático sobre JavaScript que se borra por completo en tiempo de compilación (*type erasure*). Su objetivo no es imitar a Java o C#, sino capturar errores de contrato antes de ejecutar el código sin perder la expresividad dinámica de JavaScript. Las bases del diseño guiado por tipos se introducen en [[libro:01-fundamentos#4-programacion-orientada-a-tipos-y-diseno-por-contrato]].

> **Por qué importa:** Confundir tipado estructural con tipado nominal o abusar de `any` anula las garantías del compilador y traslada errores triviales de contrato a producción.

### 1.1 Tipado estructural frente a nominal y *branded types*

En sistemas nominales (Java, C#), dos tipos son compatibles solo si declaran explícitamente una relación de herencia o interfaz. En TypeScript (tipado estructural o *duck typing* estático), la compatibilidad depende exclusivamente de la **forma** de los datos: si un objeto posee al menos las propiedades requeridas por una interfaz, satisface el contrato. Esto facilita enormemente la interoperabilidad con objetos literales y respuestas JSON, pero introduce un riesgo: dos identificadores primitivos equivalentes (`type UserId = string` y `type OrderId = string`) son intercambiables para el compilador.

Para recuperar seguridad nominal donde importa sin coste en tiempo de ejecución, se utilizan **branded types** (*opaque types*):

```typescript
declare const __brand: unique symbol;
type Brand<T, Nombre extends string> = T & { readonly [__brand]: Nombre };

type UserId = Brand<string, 'UserId'>;
type OrderId = Brand<string, 'OrderId'>;

function buscarOrden(orderId: OrderId) {
  return orderId;
}

const uid = 'u-42' as UserId;
// buscarOrden(uid); // Error de compilación: UserId no es asignable a OrderId
```

### 1.2 Genéricos, restricciones y varianza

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

En interfaces genéricas también importa la **covarianza y contravarianza**: los valores de retorno son covariantes (puedes devolver un subtipo más específico), mientras que los parámetros de función son contravariantes bajo `strictFunctionTypes`.

### 1.3 Uniones, intersecciones y *narrowing*

Las uniones (`A | B`) modelan alternativas mutuamente posibles, mientras que las intersecciones (`A & B`) combinan requisitos de varios tipos. El **narrowing** (estrechamiento de tipos) es el proceso mediante el cual el compilador refina un tipo amplio a otro más específico siguiendo el análisis de flujo de control (*control flow analysis*): `typeof`, `instanceof`, el operador `in`, comparaciones estrictas (`===`), comprobaciones de veracidad y retornos tempranos.

### 1.4 `unknown` frente a `any` y `never`

`any` desactiva el comprobador de tipos y propaga esa ceguera a cada variable que toca. `unknown` es el **tipo superior seguro** (*top type*): acepta cualquier valor en la entrada, pero prohíbe operar sobre él hasta que el código demuestre qué forma tiene mediante *narrowing* o validación en frontera (por ejemplo, con Zod o Valibot). Por su parte, `never` es el **tipo inferior** (*bottom type*): representa el conjunto vacío y permite verificar **exhaustividad** en `switch` sobre uniones.

| Aspecto | `any` | `unknown` | `never` |
|---------|-------|-----------|---------|
| Acepta cualquier asignación | Sí | Sí | No (solo `never`) |
| Permite acceder a propiedades | Sí (sin verificar) | No (exige *narrowing*) | No aplica |
| Propagación de inseguridad | Contamina al resto del código | Fuerza validación explícita | Garantiza rama inalcanzable |
| Uso recomendado | Evitar salvo migraciones puntuales | Entradas externas, JSON, `catch (e)` | Exhaustividad en `switch` y funciones que lanzan |

### Ideas clave

- TypeScript es estructural: verifica la forma de los valores, no el nombre de la clase que los creó; los *branded types* añaden seguridad nominal donde se requiere.
- Los genéricos con `extends` y `keyof` preservan la relación exacta entre entradas y salidas.
- `unknown` obliga a validar antes de usar; `any` desactiva las garantías del compilador.
- `never` permite que el compilador garantice en tiempo de compilación que ningún caso de una unión quedó sin manejar.

### Autoevaluación rápida

1. ¿Por qué `catch (error: unknown)` es preferible a `catch (error: any)` en TypeScript estricto?
2. ¿Cómo impide un *branded type* pasar por error un `UserId` a una función que espera un `OrderId`, y cuál es su coste en tiempo de ejecución?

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

El riesgo clásico de los *closures* aparece al capturar referencias mutables dentro de bucles con `var` (hoy mitigado con `let`/`const`, que crean un enlace por iteración) o al **retener objetos grandes en memoria** (*memory leaks*) dentro de *event listeners*, temporizadores o cachés que nunca se limpian, impidiendo que el recolector de basura libere el entorno léxico completo.

### 2.2 *Hoisting* y Zona Muerta Temporal (TDZ)

Durante la fase de creación del contexto de ejecución, el motor registra las declaraciones antes de ejecutar línea por línea:

- Las declaraciones `function` se elevan completas (pueden invocarse antes de su línea de declaración).
- `var` se eleva inicializada en `undefined` con ámbito de función, permitiendo lecturas silenciosas erróneas antes de su asignación.
- `let`, `const` y `class` tienen ámbito de bloque y permanecen en la **Zona Muerta Temporal (TDZ)** desde el inicio del bloque hasta su línea de inicialización, lanzando `ReferenceError` si se accede a ellas antes. Por ello el código moderno prohíbe `var` y prefiere `const` por defecto.

### 2.3 Módulos ESM frente a CommonJS

En 2025–2026, **ECMAScript Modules (ESM)** es el estándar unificado tanto en navegadores como en Node.js, Deno y Bun. A diferencia de CommonJS (`require`/`module.exports`), que carga módulos de forma síncrona y dinámica en tiempo de ejecución, ESM analiza `import`/`export` de forma **estática** antes de ejecutar, habilitando *tree-shaking* (eliminación de código muerto en empaquetadores) y *bindings* vivos de solo lectura (*live bindings*).

| Característica | CommonJS (`require`) | ESM (`import` / `export`) |
|----------------|----------------------|---------------------------|
| Resolución | Dinámica en tiempo de ejecución | Estática antes de ejecutar |
| Carga | Síncrona (copia de valores exportados) | Asíncrona (*live bindings* de solo lectura) |
| *Tree-shaking* | Limitado o inviable | Nativo y preciso |
| Soporte `top-level await` | No | Sí |

Las dependencias circulares en ESM no lanzan error de inmediato, pero pueden exponer *bindings* aún en TDZ si se evalúan durante la inicialización del módulo; la solución estructural es romper el ciclo extrayendo los contratos compartidos a un tercer módulo sin dependencias hacia los anteriores.

### Ideas clave

- El ámbito léxico se fija al escribir el código; el *closure* conserva ese entorno tras retornar la función externa.
- `let` y `const` evitan fugas por *hoisting* gracias a la Zona Muerta Temporal.
- ESM permite análisis estático, *tree-shaking* y `top-level await`; CommonJS queda relegado a interoperabilidad con paquetes heredados.

### Autoevaluación rápida

1. ¿Qué diferencia observable existe entre capturar una variable de bucle con `var` frente a `let` dentro de un `setTimeout`?
2. ¿Por qué los empaquetadores realizan mejor *tree-shaking* sobre ESM que sobre CommonJS?

## 3. Modelo de ejecución: event loop, microtareas y asincronía

JavaScript ejecuta el código de usuario en un **único hilo principal** por contexto (salvo *Web Workers* en navegador o *Worker Threads* en Node.js), pero logra alta concurrencia en operaciones de entrada/salida gracias a su modelo no bloqueante basado en el **event loop**. Entender el orden exacto entre pila de llamadas, microtareas y macrotareas es indispensable para depurar condiciones de carrera y latencias ocultas.

> **Por qué importa:** Bloquear el hilo principal con cómputo síncrono congela la interfaz del navegador o detiene todas las peticiones entrantes de un servidor Node.js.

### 3.1 Pila de llamadas, Web APIs y `libuv`

El entorno de ejecución se compone de la **pila de llamadas** (*call stack*), el montículo (*heap*) y las colas de tareas gestionadas por el anfitrión (el navegador o `libuv` en Node.js). Cuando se inicia una operación asíncrona (temporizador, `fetch`, lectura de disco o consulta TCP), el hilo principal delega la espera al sistema operativo o a un pool interno de hilos y continúa vaciando la pila. Al completarse la operación, su continuación se encola para ejecutarse cuando el hilo quede libre.

### 3.2 Microtareas frente a macrotareas

No todas las tareas asíncronas tienen la misma prioridad. Al vaciarse la pila de llamadas tras cada tarea, el motor drena **por completo** la **cola de microtareas** (`Promise.then/catch/finally`, `queueMicrotask`, `MutationObserver`) antes de tomar **una** macrotarea (`setTimeout`, `setInterval`, eventos de I/O o UI) y antes de que el navegador repinte un fotograma (*render step*).

| Cola | Fuentes habituales | Cuándo se drena | Riesgo principal |
|------|--------------------|-----------------|------------------|
| Call stack | Código síncrono actual | Inmediato (LIFO) | Bloqueo de UI / *event loop lag* |
| Microtareas | Promesas resueltas, `queueMicrotask` | Todas tras cada tarea | Inanición (*starvation*) si se encadenan recursivamente |
| Macrotareas | `setTimeout`, I/O, eventos DOM | Una por ciclo del loop | Latencia acumulada si el loop está saturado |

### 3.3 `async/await`, concurrencia estructurada y cancelación

`async/await` es azúcar sintáctico sobre promesas: suspende la ejecución de la función en el `await` y programa el resto del cuerpo como microtarea. Un error frecuente es **serializar operaciones independientes** usando `await` secuencial cuando deberían lanzarse en paralelo con `Promise.all` (falla rápido si una rechaza) o `Promise.allSettled` (recoge todos los resultados aunque alguna falle). Además, toda petición externa debe soportar cancelación explícita mediante `AbortController` y `AbortSignal.timeout(ms)`.

```typescript
async function cargarPanel(usuarioId: string, timeoutMs = 3000) {
  const signal = AbortSignal.timeout(timeoutMs);
  const [perfilRes, metricasRes] = await Promise.allSettled([
    fetch(`/api/usuarios/${usuarioId}`, { signal }),
    fetch(`/api/metricas/${usuarioId}`, { signal }),
  ]);

  return {
    perfil: perfilRes.status === 'fulfilled' ? await perfilRes.value.json() : null,
    metricas: metricasRes.status === 'fulfilled' ? await metricasRes.value.json() : null,
  };
}
```

Los patrones avanzados de concurrencia en servidor se profundizan en [[libro:08-backend#concurrencia-y-asincronia]].

### Ideas clave

- Un solo hilo no impide concurrencia de I/O, pero sí exige delegar cómputo CPU intensivo a *Workers* para no bloquear el *event loop*.
- Todas las microtareas pendientes se ejecutan antes de la siguiente macrotarea o repintado de pantalla.
- Usar `Promise.all` / `Promise.allSettled` evita latencias sumadas por `await` secuenciales innecesarios.
- `AbortSignal.timeout()` y `AbortController` evitan promesas colgadas y fugas de estado.

### Autoevaluación rápida

1. Dado `console.log(1)`, `setTimeout(() => console.log(2), 0)`, `Promise.resolve().then(() => console.log(3))` y `console.log(4)`, indique el orden exacto de salida y justifíquelo.
2. ¿Cuándo conviene `Promise.allSettled` frente a `Promise.all` al agregar datos de múltiples microservicios?

## 4. Prototipos, clases y composición frente a herencia

Aunque ES6 introdujo la palabra clave `class`, JavaScript sigue siendo un lenguaje basado en **delegación prototipal**. Entender lo que ocurre debajo de la sintaxis `class` aclara cómo se resuelve `this`, qué coste tiene la cadena de prototipos y por qué el diseño moderno prefiere la composición.

> **Por qué importa:** Las jerarquías profundas de herencia acoplan subclases a detalles internos del padre; elegir composición mantiene los componentes reemplazables y fáciles de probar.

### 4.1 Cadena de prototipos y resolución de `this`

Cada objeto en JavaScript mantiene una referencia interna (`[[Prototype]]`) hacia otro objeto o `null`. Cuando se lee una propiedad que no existe directamente en la instancia, el motor recorre la cadena de prototipos hasta encontrarla o devolver `undefined`.

Por su parte, el valor de `this` en funciones tradicionales se determina **dinámicamente según el sitio de llamada**: como método (`obj.fn()` $\to$ `obj`), con `new` (nueva instancia), con `call/apply/bind`, o invocada suelta en modo estricto (`undefined`). En cambio, las **funciones flecha** (*arrow functions*) carecen de `this` propio y capturan el `this` léxico del entorno donde fueron creadas.

### 4.2 Clases modernas y campos privados reales (`#`)

Las clases ES2022+ soportan campos y métodos privados reales (`#campo`), verificados por el motor en tiempo de ejecución —a diferencia de `private` en TypeScript, que se borra al compilar—. También admiten bloques `static` para inicialización única de clase y `Object.freeze()` para reforzar inmutabilidad.

```typescript
class ContadorSeguro {
  #valor = 0; // privado real en tiempo de ejecución; inaccesible vía (obj as any).valor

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

La herencia modela una relación rígida *es-un* (*is-a*): si la clase base cambia un método protegido o el orden de llamadas internas, todas las subclases pueden romperse (**problema de la clase base frágil**). Además, JavaScript solo permite herencia simple.

La **composición** modela una relación *tiene-un* o *usa-un* (*has-a*): un objeto delega responsabilidades en colaboradores inyectados por interfaz. Esto permite intercambiar comportamientos en tiempo de ejecución (estrategias, decoradores, repositorios en memoria para tests) sin multiplicar subclases combinatorias.

| Criterio | Herencia (`extends`) | Composición (inyectar colaboradores) |
|----------|----------------------|--------------------------------------|
| Acoplamiento | Alto (expone internos del padre) | Bajo (depende solo de contratos/interfaces) |
| Flexibilidad en runtime | Fija al definir la clase | Dinámica (se puede cambiar colaborador) |
| Testabilidad | Exige instanciar toda la jerarquía | Fácil de sustituir con dobles o *fakes* |
| Cuándo usarla | Jerarquías pequeñas, estables y con LSP estricto | Casi toda lógica de negocio e infraestructura |

### Ideas clave

- `class` en JavaScript es una capa sintáctica sobre delegación prototipal.
- `#campo` garantiza privacidad real en runtime; `private` en TypeScript es solo estático.
- Las funciones flecha fijan `this` léxicamente, evitando pérdidas de contexto en *callbacks*.
- La composición sobre la herencia reduce el acoplamiento y evita el problema de la clase base frágil.

### Autoevaluación rápida

1. ¿Qué diferencia existe entre `private id: string` de TypeScript y `#id: string` de ECMAScript al compilar a JavaScript?
2. Dé un ejemplo concreto donde una jerarquía de herencia de tres niveles se simplifica pasando a composición.

## 5. Programación a nivel de tipos: uniones discriminadas, guards y mapped types

Más allá de anotar parámetros y retornos, TypeScript permite expresar invariantes y derivar tipos a partir de otros tipos (*type-level programming*). Dominar estas herramientas elimina duplicación de interfaces y mantiene sincronizados los modelos entre backend, API y frontend.

> **Por qué importa:** Cada vez que se duplican interfaces a mano entre respuestas de API, formularios y estado de UI aparecen desajustes silenciosos; derivar tipos desde una fuente única elimina esa clase de bugs.

### 5.1 Uniones discriminadas y *type guards*

Una **unión discriminada** combina tipos objeto que comparten una propiedad literal común (el discriminante, por ejemplo `estado` o `tipo`). Al comprobar el discriminante en un `switch` o `if`, el compilador estrecha automáticamente las propiedades disponibles en cada rama. Cuando la comprobación requiere lógica más allá de `typeof` o `in`, se escribe un **type guard** personalizado (`valor is Tipo`).

```typescript
type EventoPago =
  | { tipo: 'autorizado'; importe: number; moneda: string }
  | { tipo: 'rechazado'; codigo: string; reintentable: boolean };

function esPagoAutorizado(
  evento: EventoPago,
): evento is Extract<EventoPago, { tipo: 'autorizado' }> {
  return evento.tipo === 'autorizado';
}

function describirEvento(evento: EventoPago): string {
  switch (evento.tipo) {
    case 'autorizado':
      return `Cobro aprobado: ${evento.importe} ${evento.moneda}`;
    case 'rechazado':
      return `Rechazado (${evento.codigo})`;
    default: {
      const _exhaustivo: never = evento;
      return _exhaustivo;
    }
  }
}
```

### 5.2 *Utility types* y *mapped types*

Los **mapped types** recorren las propiedades de un tipo existente para transformarlas (`[K in keyof T]: ...`). TypeScript incluye *utility types* estándar construidos sobre este mecanismo: `Partial<T>`, `Required<T>`, `Readonly<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`, `ReturnType<F>`, `Parameters<F>` y `Awaited<T>`.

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

### 5.3 Tipos condicionales, *template literal types* y `satisfies`

Los tipos condicionales (`T extends U ? X : Y`) junto con `infer` extraen tipos internos (como el retorno de una función o el valor de una promesa). Los **template literal types** validan patrones de texto en compilación (por ejemplo, rutas `` `/${string}` `` o eventos `` `on${Capitalize<string>}` ``). Por último, el operador `satisfies` (TS 4.9+) valida que un objeto literal cumpla un contrato sin ensanchar su tipo inferido, conservando el autocompletado exacto de sus claves literales.

```typescript
const rutas = {
  inicio: '/',
  lector: '/leer.html',
} satisfies Record<string, `/${string}`>;
// rutas.inicio conserva tipo literal '/' en lugar de ensancharse a string
```

### Ideas clave

- Las uniones discriminadas con verificación de exhaustividad (`never`) garantizan manejar todos los estados posibles.
- Los *type guards* (`x is T`) encapsulan validaciones reutilizables con refinamiento estático.
- `Pick`, `Omit`, `Partial` y `Record` evitan duplicar definiciones de DTOs entre capas.
- `satisfies` verifica contratos manteniendo la inferencia literal más precisa.

### Autoevaluación rápida

1. ¿Qué ventaja ofrece `satisfies Record<string, string>` frente a anotar `: Record<string, string>` en un diccionario de configuración?
2. Escriba un *type guard* que verifique si un `unknown` es un objeto no nulo con la propiedad `message: string`.

## 6. Python en backend, automatización y datos

Python es uno de los lenguajes más versátiles del ecosistema actual gracias a su legibilidad y a su dominio en ingeniería de datos, automatización e inteligencia artificial. En backend web moderno (FastAPI, Litestar, Django), el estándar profesional combina anotaciones de tipo estáticas con validación en tiempo de ejecución y gestión moderna de entornos.

> **Por qué importa:** Usar Python sin tipado ni comprensión de su modelo de concurrencia (GIL frente a `asyncio`) produce servicios difíciles de mantener y cuellos de botella inesperados bajo carga.

### 6.1 Tipado estático, `Protocol`, `dataclasses` y Pydantic v2

Desde Python 3.10+, las anotaciones de tipo (*type hints*) verificadas con `mypy` o `pyright` permiten detectar incompatibilidades antes de ejecutar. Python incluso soporta tipado estructural mediante `typing.Protocol` (equivalente a las interfaces estructurales de TypeScript).

Para modelar estructuras de dominio inmutables se utilizan `@dataclass(frozen=True, slots=True)`, mientras que en fronteras HTTP (APIs FastAPI) **Pydantic v2** (con núcleo escrito en Rust) valida, serializa y parsea JSON con un enfoque equivalente al de Zod en TypeScript.

```python
from dataclasses import dataclass
from typing import Protocol

class RepositorioNotas(Protocol):
    def guardar(self, nota: "Nota") -> None: ...

@dataclass(frozen=True, slots=True)
class Nota:
    section_id: str
    color: str
    quote: str
```

### 6.2 `asyncio`, multiproceso y la evolución del GIL

Para operaciones limitadas por red o disco (*I/O-bound*), Python emplea `asyncio`, un *event loop* cooperativo basado en corrutinas (`async def` / `await`). Como en Node.js, ejecutar código bloqueante (`time.sleep` o peticiones `requests` síncronas) dentro de una corrutina detiene todo el *loop* del trabajador.

Su limitación histórica para cómputo paralelo en CPU (*CPU-bound*) ha sido el **GIL** (*Global Interpreter Lock*), un cerrojo global que impide que dos hilos ejecuten *bytecode* de Python simultáneamente en el mismo proceso. Aunque Python 3.13 y 3.14 han introducido compilaciones experimentales *free-threaded* (PEP 703, sin GIL) que maduran progresivamente, en producción sigue siendo habitual escalar tareas CPU intensivas mediante múltiples procesos (`ProcessPoolExecutor`, múltiples *workers* de Uvicorn/Gunicorn), colas distribuidas (Celery/Dramatiq) o librerías nativas en C/Rust que liberan el GIL (NumPy, Polars).

### 6.3 Ecosistema y *tooling* en 2025–2026

El ecosistema Python ha superado la fragmentación histórica de `pip`/`virtualenv`/`pyenv` gracias a herramientas escritas en Rust como **uv** (gestor ultrarrápido de versiones de Python, entornos virtuales y dependencias con `pyproject.toml`) y **Ruff** (linter y formateador unificado).

| Herramienta / Mecanismo | Rol en Python moderno | Equivalente en JS/TS |
|-------------------------|----------------------|----------------------|
| `uv` + `pyproject.toml` | Gestor de paquetes, entornos y lockfile | `npm`/`pnpm` + `package.json` |
| `pyright` / `mypy` | Verificación estática de tipos | `tsc --noEmit` |
| `Ruff` | Linting y formateo rápido | ESLint + Prettier / Biome |
| `Pydantic v2` | Validación de contratos en runtime | Zod / Valibot |
| `asyncio` | Concurrencia cooperativa de I/O | Event loop + `Promise` |

### Ideas clave

- `pyright`/`mypy` + `Protocol` + `dataclasses` + Pydantic elevan la seguridad contractual de Python al nivel de lenguajes estáticos.
- `asyncio` escala concurrencia de I/O, pero nunca debe mezclarse con librerías bloqueantes dentro del *event loop*.
- Para cómputo CPU intensivo, el escalado pasa por múltiples procesos, compilaciones *free-threaded* (PEP 703) o extensiones nativas.

### Autoevaluación rápida

1. ¿Qué diferencia práctica existe entre usar `asyncio` y `multiprocessing` en Python?
2. ¿Qué aporta `typing.Protocol` frente a la herencia tradicional de clases abstractas (`ABC`) en Python?

## 7. Java y C#: ecosistemas tipados empresariales en la JVM y .NET

Cuando los sistemas crecen en volumen de tráfico, complejidad de dominio, requisitos de latencia sostenida o tamaño de organización, los ecosistemas sobre máquina virtual compilada —**Java (21+ LTS)** y **C# (.NET 8/9 LTS)**— ofrecen tipado nominal estricto, recolectores de basura de baja pausa, compilación JIT (y opciones AOT nativas) y frameworks integrados maduros.

> **Por qué importa:** Comprender cómo resuelven la concurrencia, la inmutabilidad y el acceso declarativo a datos Java y C# te prepara para trabajar en sistemas empresariales de gran escala y evaluar cuándo superan a Node.js o Python.

### 7.1 Tipado nominal, `record` y *pattern matching*

Tanto Java como C# utilizan **tipado nominal**: dos clases con exactamente los mismos campos no son compatibles salvo que implementen explícitamente la misma interfaz. Ambos lenguajes han modernizado su verbosidad histórica incorporando:

- **`record`:** tipos de datos inmutables por valor con igualdad estructural automática, ideales para DTOs, comandos y *Value Objects*.
- ***Pattern matching*:** expresiones `switch` exhaustivas sobre tipos sellados (*sealed classes/interfaces*) y deconstrucción de registros.
- **Genéricos y colecciones declarativas:** *Streams API* en Java y **LINQ** en C#, que permiten encadenar `filter`/`map`/`reduce` de forma perezosa y legible.

```csharp
// C# (.NET 8+): record inmutable, LINQ y pattern matching
public record Pedido(string Id, decimal Total, string Estado);

decimal CalcularTotalPagado(IEnumerable<Pedido> pedidos) =>
    pedidos
        .Where(p => p.Estado is "pagado" or "enviado")
        .Sum(p => p.Total);
```

### 7.2 Concurrencia moderna: *Virtual Threads* (Java) frente a `async/await` (C#)

Ambos ecosistemas abordan la alta concurrencia de I/O con modelos distintos:

- **Java 21+ (*Virtual Threads*, Proyecto Loom):** en lugar de obligar a reescribir todo el código en estilo asíncrono o reactivo, la JVM permite crear millones de hilos virtuales ligeros gestionados por la máquina virtual. Cuando un hilo virtual realiza una operación de red o base de datos bloqueante, la JVM lo desmonta del hilo real del sistema operativo (*carrier thread*), logrando rendimiento asíncrono con código imperativo fácil de leer y depurar.
- **C# (.NET):** pionero del modelo `async`/`await` con `Task<T>` y `ValueTask<T>` (que evita asignaciones en *heap* cuando el resultado ya está en caché). Su runtime multihilo (*ThreadPool*) reparte continuaciones entre todos los núcleos de CPU automáticamente, a diferencia del único hilo de JavaScript.

### 7.3 Frameworks, DI nativa y compilación AOT

En Java (**Spring Boot 3**, **Quarkus**, **Micronaut**) y en C# (**ASP.NET Core**), la **Inyección de Dependencias (DI)** es un ciudadano de primera clase integrado en el núcleo del framework. Además, para reducir el tiempo de arranque en contenedores serverless (*cold start*), ambos ecosistemas ofrecen compilación **Native AOT** (GraalVM Native Image en Java y .NET Native AOT), generando binarios nativos con arranque en decenas de milisegundos.

| Dimensión | Java (21+ LTS) | C# (.NET 8/9 LTS) |
|-----------|----------------|-------------------|
| Runtime principal | JVM (HotSpot JIT + GC ZGC/G1) | CLR (.NET JIT + GC generacional) |
| Modelo de concurrencia I/O | *Virtual Threads* (imperativo escalable) | `async`/`await` sobre `Task` / `ValueTask` |
| Colecciones declarativas | `Stream<T>` | LINQ (`IEnumerable<T>` / `IQueryable<T>`) |
| Ecosistema web líder | Spring Boot, Quarkus | ASP.NET Core |
| Arranque rápido / Serverless | GraalVM Native Image | .NET Native AOT |

### Ideas clave

- Java 21+ y .NET 8/9+ combinan tipado nominal fuerte, `record` inmutables y alto rendimiento sostenido en múltiples núcleos.
- Los *Virtual Threads* de Java permiten escalar I/O masiva sin la complejidad del código asíncrono coloreado.
- C# ofrece `async`/`await` multihilo con `ValueTask` y LINQ integrado en el lenguaje y en consultas a bases de datos.

### Autoevaluación rápida

1. ¿Qué ventaja operativa aportan los *Virtual Threads* de Java 21 frente a crear miles de hilos tradicionales del sistema operativo?
2. ¿En qué se diferencia la ejecución de `async/await` en C# (.NET) respecto a JavaScript (Node.js) en cuanto al uso de núcleos de CPU?

## 8. Go: simplicidad, concurrencia con goroutines y canales

**Go** fue diseñado en Google específicamente para resolver problemas de ingeniería a escala: compilación en segundos a un único binario estático sin dependencias de runtime, sintaxis deliberadamente pequeña que cualquier ingeniero lee con rapidez y un modelo de concurrencia integrado en el lenguaje.

> **Por qué importa:** Go domina el ecosistema *cloud-native* (Docker, Kubernetes, Terraform, Caddy) y es una opción de primer nivel para APIs de baja latencia, *proxies*, *workers* y herramientas CLI.

### 8.1 Diseño minimalista, interfaces implícitas y errores como valores

Go rechaza la herencia de clases, las excepciones ocultas y la sobrecarga de operadores. En su lugar ofrece:

- **Interfaces implícitas (estructurales):** un tipo satisface una interfaz automáticamente si implementa sus métodos, sin necesidad de declarar `implements`. Esto facilita desacoplar consumidores de implementaciones en el lado del cliente.
- **Errores explícitos como valores:** las funciones devuelven `(resultado, error)`. Aunque el patrón `if err != nil` resulta repetitivo, obliga a decidir explícitamente en cada punto de fallo si propagar, envolver con contexto (`fmt.Errorf("...: %w", err)`) o recuperar, sin saltos invisibles de pila.
- **Estructuras y punteros:** ofrece control explícito sobre cuándo pasar por valor o por puntero sin aritmética insegura de memoria, asistido por un recolector de basura optimizado para latencias de submilisegundo.

### 8.2 Concurrencia CSP: *goroutines*, *channels* y `context`

El modelo de concurrencia de Go se inspira en **CSP** (*Communicating Sequential Processes*): en lugar de proteger memoria compartida con *mutexes* por todas partes, se lanzan tareas ligeras llamadas **goroutines** (`go fn()`) que se comunican enviando valores a través de **channels**.

Las *goroutines* comienzan con apenas ~2 KB de pila (frente a ~1–8 MB de un hilo del SO) y el *scheduler* $M:N$ de Go las multiplexa sobre los núcleos disponibles. Para evitar fugas de *goroutines* cuando una petición HTTP se cancela o vence un tiempo límite, todo código Go idiomático propaga `context.Context` como primer parámetro.

```go
package main

import (
	"context"
	"fmt"
	"time"
)

func worker(ctx context.Context, id int, trabajos <-chan int, resultados chan<- int) {
	for {
		select {
		case <-ctx.Done():
			return // cancelación limpia sin fuga de goroutine
		case job, ok := <-trabajos:
			if !ok {
				return
			}
			resultados <- job * 2
		}
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 500*time.Millisecond)
	defer cancel()

	trabajos := make(chan int, 2)
	resultados := make(chan int, 2)
	go worker(ctx, 1, trabajos, resultados)

	trabajos <- 10
	trabajos <- 21
	close(trabajos)
	fmt.Println(<-resultados, <-resultados)
}
```

### 8.3 Cuándo elegir Go y cuándo evitarlo

| Fortaleza de Go | Limitación o compromiso |
|-----------------|-------------------------|
| Binarios nativos pequeños (~10–20 MB) y arranque instantáneo | Menor expresividad para modelado rico de dominio (sin uniones discriminadas nativas) |
| Concurrencia masiva sencilla con *goroutines* y `select` | Manejo manual repetitivo de errores y nulabilidad (`nil`) |
| Ecosistema *cloud*, gRPC, proxies y CLIs muy maduro | Ecosistema de ciencia de datos/IA muy inferior a Python |

### Ideas clave

- Go prioriza simplicidad, legibilidad transversal entre equipos y compilación a binario estático único.
- Las interfaces en Go se satisfacen implícitamente por comportamiento, favoreciendo abstracciones pequeñas.
- Las *goroutines* y *channels* junto con `context.Context` permiten concurrencia multinúcleo controlada y cancelable.

### Autoevaluación rápida

1. ¿Por qué omitir `context.Context` o no cerrar canales en un servicio Go puede provocar fugas de memoria (*goroutine leaks*)?
2. ¿En qué se parece el modelo de interfaces de Go al tipado estructural de TypeScript?

## 9. SQL como lenguaje declarativo de primer nivel

SQL rara vez se estudia con el mismo rigor que los lenguajes de aplicación, pese a ser el lenguaje más longevo y determinante en la mayoría de los sistemas full stack. Tratarlo como un mero almacén tonto detrás de un ORM desperdicia décadas de optimización matemática y traslada trabajo costoso hacia la memoria de la aplicación.

> **Por qué importa:** Procesar filtrados, agregaciones y rankings directamente en el motor SQL suele superar en órdenes de magnitud al procesamiento imperativo en Node.js o Python y evita el antipatrón de consultas N+1.

### 9.1 Pensamiento declarativo y optimizador de consultas

SQL se fundamenta en el álgebra relacional: especificas **qué** conjunto de filas deseas y el **optimizador basado en costes** del motor decide **cómo** obtenerlo (escaneo secuencial, índice B+Tree, *index-only scan*, *hash join* o *merge join*) según estadísticas de cardinalidad actualizadas.

Un error frecuente en aplicaciones backend consiste en traer miles de filas por red para filtrarlas o agruparlas con `.filter()` y `.reduce()` en JavaScript, o lanzar una consulta por cada elemento de una lista (**problema N+1**). Resolver la relación en una sola consulta con `JOIN`, `IN` o agregación en base de datos reduce latencia de red, serialización JSON y consumo de RAM.

### 9.2 CTEs, funciones de ventana y datos semiestructurados

Las **Common Table Expressions (`WITH`)** dividen consultas complejas en pasos legibles y componibles. Por su parte, las **funciones de ventana** (`ROW_NUMBER()`, `RANK()`, `LAG()`, `LEAD()`, `SUM() OVER (...)`) calculan rankings, promedios móviles o diferencias respecto a la fila anterior **sin colapsar las filas** como ocurre con `GROUP BY`. Además, motores modernos como PostgreSQL permiten combinar integridad relacional con columnas `JSONB` indexables (GIN) para atributos flexibles.

```sql
WITH metricas_usuario AS (
  SELECT
    usuario_id,
    libro_id,
    COUNT(*) AS total_remarques,
    MAX(actualizado_en) AS ultima_actividad
  FROM highlights
  GROUP BY usuario_id, libro_id
)
SELECT
  usuario_id,
  libro_id,
  total_remarques,
  RANK() OVER (PARTITION BY usuario_id ORDER BY total_remarques DESC) AS ranking_personal,
  SUM(total_remarques) OVER (PARTITION BY usuario_id) AS acumulado_usuario
FROM metricas_usuario;
```

### Comparativa general del ecosistema multiparadigma

| Lenguaje | Modelo de tipos | Concurrencia principal | Fortaleza principal (2025–2026) |
|----------|-----------------|------------------------|----------------------------------|
| TypeScript | Estático estructural (borrado en runtime) | Event loop (single-thread I/O) | Full stack web, UI y APIs con contratos compartidos |
| Python | Dinámico con *type hints* y `Protocol` | `asyncio` + multiproceso / nativo | IA/ML, datos, scripting y APIs FastAPI |
| Java / C# | Estático nominal (JIT / Native AOT) | Hilos OS, `async/await`, Virtual Threads | Sistemas empresariales de gran escala |
| Go | Estático estructural por interfaces | *Goroutines* y *channels* (CSP) | Infraestructura, redes, servicios de baja latencia |
| SQL | Estático en esquema relacional | Transacciones ACID y MVCC en motor | Filtrado, agregación, ventanas e integridad |

### Ideas clave

- SQL es declarativo: el optimizador elige el plan físico según estadísticas e índices reales.
- Las CTEs (`WITH`) y las funciones de ventana (`OVER`) resuelven análisis complejos en una sola ida a base de datos.
- Mover filtros y agregaciones a SQL elimina el problema N+1 y reduce el tráfico de red y memoria en servidor.

### Autoevaluación rápida

1. ¿Qué diferencia práctica existe entre `GROUP BY` y una función de ventana con `OVER (PARTITION BY ...)`?
2. ¿Por qué un ORM mal configurado puede provocar consultas N+1 y cómo lo detectas inspeccionando las consultas SQL emitidas?

## 10. Paradigma orientado a objetos frente a programación funcional

Un paradigma es una disciplina para estructurar el cómputo y gobernar las mutaciones de estado. En el desarrollo full stack moderno, la dicotomía clásica entre programación orientada a objetos (OOP) y programación funcional (FP) ha dado paso a arquitecturas híbridas que aprovechan lo mejor de cada enfoque.

> **Por qué importa:** Aplicar OOP rígida donde basta una función pura genera clases anémicas y sobreingeniería; forzar FP pura en adaptadores con estado externo oscurece la gestión de recursos y ciclos de vida.

### 10.1 Programación Orientada a Objetos (OOP)

Organiza el sistema alrededor de objetos que encapsulan estado e invariantes y colaboran mediante contratos polimórficos (interfaces). Sus fortalezas aparecen en:

- **Fronteras y puertos arquitectónicos:** repositorios, clientes HTTP, pasarelas de pago y adaptadores inyectables por constructor.
- **Entidades y agregados con ciclo de vida:** proteger invariantes de negocio (`orden.confirmar()`) impidiendo que código externo mute propiedades arbitrariamente.

Su principal trampa es la **obsesión por la herencia**, el estado mutable compartido entre múltiples referencias y las clases de servicio llenas de *getters/setters* sin comportamiento real (*anemic domain model*).

### 10.2 Programación Funcional (FP)

Trata el cómputo como composición de **funciones puras**: dada la misma entrada, siempre devuelven la misma salida y no producen efectos secundarios observables (no mutan argumentos, no escriben en consola ni modifican variables globales). Sus pilares prácticos en TypeScript, Python o C# son:

- **Inmutabilidad:** transformar colecciones creando copias nuevas (`map`, `filter`, `toSorted`, *spread*) en lugar de mutar arrays en sitio.
- **Funciones de orden superior (HOF):** funciones que reciben funciones como argumento o devuelven funciones nuevas (middlewares, *decorators* funcionales, comparadores).
- **Currying y aplicación parcial:** transformar `f(a, b)` en `f(a)(b)` para fijar configuración o dependencias y componer pipelines limpios.

```typescript
// Composición funcional y currying para reglas de negocio puras y testeables
type Descuento = (precio: number) => number;

const aplicarPorcentaje = (porcentaje: number): Descuento => (precio) =>
  Math.round(precio * (1 - porcentaje / 100));

const topeMinimo = (minimo: number): Descuento => (precio) =>
  Math.max(minimo, precio);

const componer =
  (...fns: Descuento[]): Descuento =>
  (inicial) =>
    fns.reduce((valor, fn) => fn(valor), inicial);

const precioFinal = componer(aplicarPorcentaje(20), topeMinimo(500));
precioFinal(1000); // 800
precioFinal(550);  // 500
```

| Dimensión | Orientado a Objetos (OOP) | Funcional (FP) |
|-----------|---------------------------|----------------|
| Unidad de abstracción | Objeto / Clase / Interfaz | Función pura / Tipo algebraico |
| Gestión del estado | Encapsulado y mutable vía métodos | Inmutable; se producen nuevos valores |
| Polimorfismo | Subtipos e interfaces | Funciones de orden superior, uniones discriminadas |
| Testabilidad | Requiere dobles/mocks para colaboradores | Inmediata: entrada $\to$ salida determinista |
| Mejor aplicación en Full Stack | Puertos, adaptadores, DI, agregados | Reglas de cálculo, transformación de datos, *reducers* |

### Ideas clave

- Los sistemas modernos combinan OOP en los límites e infraestructura con núcleo funcional puro (*Functional Core, Imperative Shell*).
- Las funciones puras eliminan efectos colaterales ocultos y simplifican las pruebas unitarias sin *mocks*.
- *Currying* y composición permiten construir reglas reutilizables a partir de piezas pequeñas.

### Autoevaluación rápida

1. ¿Qué significa el patrón arquitectónico *Functional Core, Imperative Shell* al combinar OOP y FP?
2. ¿Por qué una función que lee `new Date()` o `Math.random()` directamente en su cuerpo deja de ser pura, y cómo se corrige para testearla?

## 11. Programación reactiva y asíncrona no bloqueante

Mientras la programación imperativa ejecuta pasos secuenciales y la funcional transforma valores puntuales, la **programación reactiva** y la **asíncrona no bloqueante** modelan valores y eventos que cambian o llegan a lo largo del tiempo.

> **Por qué importa:** Las interfaces web interactivas, los WebSockets, las búsquedas en tiempo real y los *streams* de respuestas de IA exigen gestionar flujos temporales, cancelación y contrapresión (*backpressure*) sin crear condiciones de carrera.

### 11.1 Flujos asíncronos, promesas frente a *Observables* / *Streams*

Una **Promesa** representa un **único valor futuro** y no es cancelable por sí misma (requiere `AbortSignal` externo). Un **Observable** (RxJS) o un **AsyncIterable / ReadableStream** representa una **secuencia de cero, uno o múltiples valores a lo largo del tiempo** y soporta cancelación nativa al desuscribirse.

En frameworks frontend como Angular (con RxJS e interoperabilidad con *Signals*) o en arquitecturas orientadas a eventos, operadores declarativos como `debounceTime` (esperar pausa al teclear) y `switchMap` (cancelar automáticamente la petición HTTP anterior si el usuario escribe un carácter nuevo) eliminan condiciones de carrera donde una respuesta lenta antigua sobrescribe a una más reciente.

```typescript
// Ejemplo conceptual con ReadableStream / AsyncGenerator para streaming de datos
async function* leerLineasStream(
  respuesta: Response,
): AsyncGenerator<string, void, unknown> {
  const lector = respuesta.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!lector) return;
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await lector.read();
      if (done) break;
      buffer += value;
      const partes = buffer.split('\n');
      buffer = partes.pop() ?? '';
      for (const linea of partes) yield linea;
    }
    if (buffer) yield buffer;
  } finally {
    lector.releaseLock();
  }
}
```

### 11.2 *Signals*, flujo unidireccional y *backpressure*

En la gestión de estado en frontend (2025–2026), los **Signals** (adoptados por Angular, Solid, Vue `ref`, Preact) ofrecen reactividad de grano fino: las dependencias entre estado derivado y UI se rastrean automáticamente sin re-renderizar subárboles enteros ni gestionar suscripciones manuales complejas. Por su parte, los modelos **Flux/Redux/Zustand** mantienen un flujo unidireccional predecible basado en acciones y *reducers* puros.

En backend, al procesar *streams* grandes (archivos, logs, respuestas LLM por Server-Sent Events), es crítico respetar el **backpressure** (contrapresión): si el productor lee del disco o la red más rápido de lo que el consumidor puede procesar o enviar al cliente, sin *backpressure* (`pipeline()` en Node.js o Web `ReadableStream`) la memoria RAM crece hasta agotar el proceso.

| Modelo | Cardinalidad | Cancelación | Uso ideal |
|--------|--------------|-------------|-----------|
| `Promise<T>` | 1 valor futuro | Vía `AbortSignal` | Petición HTTP única, lectura puntual |
| `AsyncIterable` / `Stream` | $0..N$ fragmentos | `return()` / `cancel()` con *backpressure* | Archivos grandes, SSE, *streaming* LLM |
| `Observable` (RxJS) | $0..N$ eventos | `unsubscribe()` / `takeUntilDestroyed` | Composición temporal (`debounce`, `switchMap`) |
| `Signal` | Estado síncrono reactivo | Automática por grafo de dependencias | Estado derivado y reactividad fina en UI |

Las estructuras de datos que sostienen el rendimiento de estos paradigmas se estudian en [[libro:03-estructuras-datos#1-complejidad-big-o-y-analisis-asintotico]], y su aplicación en interfaces modernas en [[libro:07-frontend#estado-y-reactividad]].

### Ideas clave

- Promesas resuelven un valor único; *Streams* y *Observables* modelan secuencias temporales con cancelación.
- `switchMap` (o `AbortController` en `fetch`) previene condiciones de carrera en búsquedas en vivo.
- El *backpressure* evita desbordamientos de memoria cuando un productor supera la velocidad del consumidor.

### Autoevaluación rápida

1. ¿Qué condición de carrera ocurre en una barra de búsqueda en vivo si no se cancela la petición HTTP previa cuando el usuario sigue escribiendo?
2. ¿Por qué `node:stream/promises` (`pipeline`) es más seguro que conectar eventos `'data'` manualmente al copiar archivos grandes?

## 12. Criterios de selección de lenguajes en 2025–2026

Elegir tecnología en un proyecto profesional no es cuestión de preferencias personales ni de modas pasajeras, sino de alinear capacidades técnicas con restricciones reales de equipo, negocio y operación.

> **Por qué importa:** Cambiar de lenguaje a mitad de un proyecto cuesta órdenes de magnitud más que dedicar tiempo previo a evaluar ecosistema, contratación, latencia y mantenibilidad.

### 12.1 Dimensiones de decisión técnica

1. **Perfil y experiencia del equipo:** un lenguaje teóricamente más rápido que el equipo no domina produce más bugs, código no idiomático y retrasos que una alternativa sólida y conocida.
2. **Ecosistema del dominio:** para ciencia de datos, *machine learning* y automatización, Python es casi ineludible; para productos web full stack con validación compartida entre cliente y servidor, TypeScript reduce drásticamente la fricción.
3. **Requisitos reales de latencia y CPU:** proxies, enrutadores, agentes de infraestructura o procesamiento concurrente intensivo favorecen Go o Rust; en cambio, la mayoría de las APIs CRUD de negocio están limitadas por I/O de base de datos y red, no por la velocidad de ejecución del lenguaje.
4. **Coste operativo y despliegue:** tamaño de imagen de contenedor, *cold start* en serverless, consumo base de RAM y madurez de las herramientas de observabilidad (OpenTelemetry).

| Escenario | Opción recomendada (2025–2026) | Alternativa sólida | Evitar si… |
|-----------|--------------------------------|--------------------|------------|
| Producto web full stack / SaaS | TypeScript (Node/Next/APIs) | Python (FastAPI) + TS frontend | Se requiere cómputo numérico pesado en el mismo proceso |
| Backend de microservicios / red | Go | Java 21+ / .NET 8+ | El equipo necesita abstracciones ricas de dominio rápido |
| Pipelines de datos / IA / RAG | Python | TypeScript como orquestador externo | Se busca baja latencia *CPU-bound* sin delegar a nativo |
| Sistema corporativo regulado | Java / C# | TypeScript estricto bien modularizado | El proyecto es un MVP ligero o función serverless puntual |

### Ideas clave

- La mayoría de las aplicaciones web están limitadas por red y base de datos, no por la CPU del lenguaje.
- Compartir contratos de tipos (TypeScript + Zod/OpenAPI) multiplica la productividad de equipos full stack pequeños.
- Toda elección de lenguaje debe justificar el coste de contratación, aprendizaje y operación a dos o tres años vista.

### Autoevaluación rápida

1. Un equipo de tres desarrolladores JavaScript debe construir un SaaS B2B con panel web, API REST y envío de correos. ¿Qué stack elegiría y por qué descartaría microservicios en tres lenguajes distintos?
2. ¿En qué escenario específico sí justificaría introducir Go o Rust junto a un backend existente en TypeScript o Python?

## 13. Tipado gradual, migración y análisis estático

En la práctica profesional rara vez se parte de cero: lo habitual es heredar bases de código JavaScript o Python sin tipos y endurecerlas incrementalmente sin detener la entrega de funcionalidades. El **tipado gradual** permite avanzar módulo por módulo desde código dinámico hacia contratos verificables.

> **Por qué importa:** Reescribir desde cero un sistema en producción suele fracasar por alcance móvil; migrar de forma incremental mediante análisis estático mejora la calidad mientras el producto sigue generando valor.

### 13.1 Estrategia de migración gradual en TypeScript y Python

En TypeScript se habilita `allowJs: true` y `checkJs: false` al inicio, renombrando primero los módulos más críticos o de mayor rotación (dominio, validaciones, clientes de API) a `.ts`. Una vez cubiertos los bordes, se activan progresivamente las banderas de `strict` (`noImplicitAny`, `strictNullChecks`, `strictFunctionTypes`) y las salvaguardas adicionales (`noUncheckedIndexedAccess`, que obliga a comprobar `undefined` al indexar arrays o diccionarios).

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

En Python se sigue un camino análogo: añadir anotaciones de tipo en las firmas públicas y ejecutar `pyright` o `mypy` en modo estricto solo sobre los directorios migrados antes de exigirlo en todo el repositorio.

### 13.2 Análisis estático complementario y puertas en CI

El compilador de tipos no captura todos los errores de diseño o ejecución:

- **Reglas de asincronía y seguridad:** `@typescript-eslint/no-floating-promises` detecta promesas lanzadas sin `await` ni `.catch()`, evitando rechazos no manejados que tumban procesos Node.js.
- **Linters y formateadores de alto rendimiento:** ESLint (flat config) o alternativas nativas en Rust como **Biome** y **Oxlint** en JS/TS, y **Ruff** en Python, ejecutan cientos de reglas en milisegundos.
- **Puertas automáticas en CI:** ningún *pull request* debería integrarse si falla `tsc --noEmit`, el linter, la comprobación de formato o los tests.

### Ideas clave

- El tipado gradual endurece proyectos heredados por módulos sin congelar el roadmap de producto.
- `strictNullChecks` y `noUncheckedIndexedAccess` previenen la mayoría de errores en tiempo de ejecución por `undefined`.
- Combinar verificador de tipos, linter con reglas asíncronas y formateador automático en CI elimina debates subjetivos en revisiones.

### Autoevaluación rápida

1. ¿Qué bug frecuente en JavaScript captura la regla `@typescript-eslint/no-floating-promises` que `tsc` por sí solo no bloquea?
2. ¿Qué riesgo oculto resuelve activar `"noUncheckedIndexedAccess": true` al leer `mapa[clave]` o `lista[0]` en TypeScript?

## 14. Tendencias: runtimes modernos, WebAssembly y convergencia de paradigmas

El panorama de lenguajes en 2025–2026 muestra una convergencia clara: los lenguajes dinámicos adoptan verificación estática y herramientas escritas en lenguajes nativos, mientras que los lenguajes estáticos adoptan inferencia, *pattern matching* y sintaxis más concisa.

> **Por qué importa:** Entender hacia dónde convergen los runtimes y compiladores evita apostar por herramientas en declive y prepara tu código para ejecutarse con menos fricción entre entornos.

### 14.1 TypeScript nativo y runtimes modernos de JavaScript

TypeScript se ha consolidado como el estándar de facto para bibliotecas, frameworks y APIs web. Paralelamente, **Node.js (22/24 LTS)**, **Deno 2** y **Bun** han incorporado ejecución directa de archivos `.ts` (mediante *type stripping* en Node.js), eliminando configuraciones pesadas de transpilación en scripts y utilidades. Además, los tres runtimes convergen en Web APIs estándar (`fetch`, `Request`, `Response`, `WebCrypto`, `Web Streams`), aumentando la portabilidad del código servidor hacia entornos *edge* como Cloudflare Workers o Vercel Functions.

### 14.2 WebAssembly (Wasm) y herramientas nativas en Rust/Go

**WebAssembly (Wasm)** permite ejecutar código compilado desde Rust, C++ o Go dentro del navegador y en entornos servidor *sandboxed* a velocidad cercana a la nativa, habilitando editores multimedia, motores SQL embebidos (DuckDB-Wasm, SQLite-Wasm) y validación criptográfica sin salir del cliente. Al mismo tiempo, la cadena de herramientas de JavaScript y Python ha migrado masivamente a implementaciones nativas (Vite/Rolldown, SWC, Biome, Ruff, `uv`, y compiladores nativos en evolución) que reducen tiempos de build de minutos a segundos.

### 14.3 Convergencia de paradigmas e IA en el ciclo de desarrollo

- **Convergencia sintáctica:** Java, C# y Kotlin adoptan `record`, inmutabilidad y *pattern matching* funcional; Python y TypeScript adoptan tipado estructural riguroso.
- **Asistencia de IA y seguridad por tipos:** en 2025–2026, los sistemas de tipos estrictos actúan como red de seguridad indispensable cuando se utiliza código asistido por IA: el compilador y los tests validan inmediatamente contratos y casos borde generados.

### Referencias

- Crockford, D. — *JavaScript: The Good Parts* (2008).
- Flanagan, D. — *JavaScript: The Definitive Guide* (7.ª ed., 2020).
- Simpson, K. — *You Don't Know JS Yet* (2.ª ed., 2020).
- Vanderkam, D. — *Effective TypeScript* (2.ª ed., 2024).
- Goldberg, D. — *TypeScript Handbook & Type-Level Programming* (Microsoft, 2024).
- Ramalho, L. — *Fluent Python* (2.ª ed., 2022).
- Donovan, A. & Kernighan, B. — *The Go Programming Language* (2015).
- Kleppmann, M. — *Designing Data-Intensive Applications* (2017).
- Ecma International — *ECMAScript Language Specification (ECMA-262)*.

### Ideas clave

- Node.js, Deno y Bun convergen en Web APIs estándar y ejecución directa de TypeScript.
- WebAssembly extiende el navegador y el *edge* hacia cargas de cómputo nativo aisladas.
- Los sistemas de tipos estrictos y el análisis estático son la principal garantía de calidad en flujos asistidos por IA.

### Autoevaluación rápida

1. ¿Qué ventaja práctica aporta que Node.js, Deno y Bun compartan estándares como `fetch`, `Request`/`Response` y `WebCrypto`?
2. ¿Por qué un sistema de tipos estricto como TypeScript o C# resulta aún más valioso cuando parte del código se genera con asistencia de IA?
