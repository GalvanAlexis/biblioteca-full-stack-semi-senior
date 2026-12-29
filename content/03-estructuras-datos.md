---
bookId: 03-estructuras-datos
number: 3
title: Estructuras de Datos y Algoritmos
subtitle: Complejidad, estructuras lineales y jerárquicas, grafos y patrones algorítmicos
estimatedMinutes: 140
---

# Estructuras de Datos y Algoritmos

Elegir una estructura de datos equivocada puede degradar un servicio entero mucho antes de que el tráfico alcance escala masiva. Un desarrollador Semi Senior no implementa árboles rojo-negro de memoria en su trabajo diario, pero sí necesita comprender con precisión qué garantías de tiempo y espacio ofrece cada estructura, cómo interactúa con la memoria caché del procesador o con el disco, y cuándo una operación aparentemente inocente esconde un coste cuadrático en producción.

Este tercer volumen cubre los fundamentos de la complejidad asintótica, las estructuras lineales y asociativas (arrays, listas, pilas, colas, tablas hash), las estructuras jerárquicas y de grafos (BST, AVL, rojo-negro, heaps, grafos, tries, skip lists y B-trees), los algoritmos clásicos de ordenamiento y búsqueda, y los patrones de resolución algorítmica aplicados tanto al código de producción como a las entrevistas técnicas actuales.

Cada sección incluye bloques **Por qué importa**, ejemplos en TypeScript moderno, tablas comparativas, **Ideas clave** y **Autoevaluación rápida**. El enfoque prioriza el criterio de ingeniería y la capacidad de analizar código real por encima de la memorización mecánica.

## 1. Complejidad Big-O y análisis asintótico

El análisis asintótico mide cómo crece el consumo de recursos de un algoritmo —tiempo de ejecución y memoria adicional— a medida que aumenta el tamaño de la entrada $n$. Su objetivo es abstraer las diferencias de hardware, compilador o lenguaje para comparar la escalabilidad intrínseca de dos soluciones. En el desarrollo full stack, esta capacidad permite detectar cuellos de botella antes de que aparezcan en métricas de latencia o factura de cómputo (ver [[libro:13-rendimiento#optimizacion]]).

> **Por qué importa:** Un algoritmo $O(n^2)$ puede tardar 2 milisegundos con 100 elementos en pruebas locales y bloquear el *event loop* de Node.js durante varios segundos cuando un cliente real supera los 50 000 registros.

### 1.1 Notaciones asintóticas y casos de análisis

En ingeniería de software se distinguen tres cotas principales:

- **$O$ (Big-O):** cota superior asintótica. Describe el peor escenario de crecimiento cuando $n \to \infty$. Es el estándar de comunicación técnica para garantizar que un sistema no superará cierto umbral de coste.
- **$\Omega$ (Big-Omega):** cota inferior asintótica. Indica el mínimo trabajo inevitable (por ejemplo, todo algoritmo de ordenamiento basado en comparaciones requiere al menos $\Omega(n \log n)$ en el peor caso).
- **$\Theta$ (Big-Theta):** cota ajustada cuando las cotas superior e inferior coinciden.

Además del tamaño $n$, es indispensable distinguir entre **mejor caso**, **caso promedio** y **peor caso**, así como la **complejidad amortizada**. En una operación amortizada, una ejecución individual puede ser costosa (como duplicar la capacidad de un array dinámico al llenarse), pero promediada sobre una secuencia de $n$ operaciones consecutivas resulta $O(1)$ por operación.

### 1.2 Órdenes de complejidad y límites prácticos

| Complejidad | Nombre | $n = 10$ | $n = 1\,000$ | $n = 1\,000\,000$ | Ejemplo típico |
|-------------|--------|----------|--------------|-------------------|----------------|
| $O(1)$ | Constante | $1$ | $1$ | $1$ | Acceso por índice, `Map.get()` |
| $O(\log n)$ | Logarítmica | $\approx 3$ | $\approx 10$ | $\approx 20$ | Búsqueda binaria, BST balanceado |
| $O(n)$ | Lineal | $10$ | $1\,000$ | $10^6$ | Recorrido de array, *two pointers* |
| $O(n \log n)$ | Lineal-logarítmica | $\approx 33$ | $\approx 10^4$ | $\approx 2 \cdot 10^7$ | Mergesort, Quicksort promedio |
| $O(n^2)$ | Cuadrática | $100$ | $10^6$ | $10^{12}$ | Bucles anidados sobre pares |
| $O(2^n)$ | Exponencial | $1\,024$ | Intratable | Intratable | Subconjuntos por fuerza bruta |

Como referencia operativa en CPU modernas (alrededor de $10^7$–$10^8$ operaciones simples por segundo en un hilo de JavaScript/V8), un algoritmo $O(n^2)$ deja de ser viable bajo presupuestos de latencia web de 100 ms cuando $n$ supera los $10\,000$ elementos.

### 1.3 Análisis de complejidad en código real

En código de producción, la complejidad cuadrática rara vez aparece como dos `for` explícitos y obvios; suele ocultarse tras métodos de la biblioteca estándar invocados dentro de un bucle:

```typescript
interface Pedido {
  id: string;
  usuarioId: string;
}

interface Usuario {
  id: string;
  nombre: string;
}

// Versión ingenua: O(P * U) porque Array.prototype.find recorre usuarios cada vez
function cruzarPedidosLento(pedidos: Pedido[], usuarios: Usuario[]) {
  return pedidos.map((pedido) => ({
    ...pedido,
    usuario: usuarios.find((u) => u.id === pedido.usuarioId) ?? null,
  }));
}

// Versión optimizada: O(P + U) en tiempo y O(U) en espacio auxiliar
function cruzarPedidosRapido(pedidos: Pedido[], usuarios: Usuario[]) {
  const indiceUsuarios = new Map<string, Usuario>();
  for (const usuario of usuarios) {
    indiceUsuarios.set(usuario.id, usuario);
  }

  return pedidos.map((pedido) => ({
    ...pedido,
    usuario: indiceUsuarios.get(pedido.usuarioId) ?? null,
  }));
}
```

Al analizar la complejidad espacial, debe contarse tanto las estructuras auxiliares asignadas (`indiceUsuarios`, $O(U)$) como la profundidad máxima de la pila de llamadas (*call stack*) en funciones recursivas.

### Ideas clave

- Big-O describe la tasa de crecimiento respecto al tamaño de entrada, ignorando constantes multiplicativas y términos menores.
- La complejidad amortizada explica por qué operaciones ocasionalmente costosas (como el redimensionado de un array dinámico o tabla hash) mantienen un coste promedio $O(1)$.
- Métodos como `includes`, `indexOf`, `find` o `shift` dentro de un bucle introducen complejidad $O(n^2)$ silenciosa.
- Toda optimización temporal suele intercambiar espacio adicional por menor tiempo de ejecución (*time-space tradeoff*).

### Autoevaluación rápida

1. Si una función realiza un ordenamiento `Array.prototype.sort` sobre $n$ elementos y luego ejecuta una búsqueda binaria en $O(\log n)$, ¿cuál es su complejidad temporal total y por qué?
2. ¿Cuál es la complejidad espacial de una función recursiva que recorre un árbol binario de $n$ nodos y altura $h$ sin crear estructuras adicionales?

## 2. Arrays, strings y estructuras lineales dinámicas

Las estructuras lineales organizan elementos en secuencia, pero difieren radicalmente en cómo los ubican en memoria física. Esa diferencia determina su comportamiento frente a la jerarquía de caché de la CPU (L1/L2/L3), un factor que en arquitecturas actuales pesa tanto como el conteo teórico de operaciones.

> **Por qué importa:** Comprender la contiguidad en memoria explica por qué un array suele superar ampliamente a una lista enlazada en recorridos secuenciales, y por qué ciertas operaciones de inserción o concatenación degradan servicios backend.

### 2.1 Arrays estáticos y dinámicos

Un **array** reserva un bloque contiguo de memoria donde cada elemento ocupa un tamaño fijo (o una referencia de tamaño fijo). Gracias a esa contiguidad, calcular la dirección de cualquier índice $i$ es una suma aritmética directa ($\text{base} + i \cdot \text{tamaño}$), lo que garantiza acceso aleatorio en $O(1)$.

Los lenguajes de alto nivel (como `Array` en JavaScript, `list` en Python o `slice` en Go) implementan **arrays dinámicos**: asignan una capacidad inicial y, cuando se supera, reservan un nuevo bloque mayor (habitualmente $1.5\times$ o $2\times$), copian los elementos y liberan el anterior. Aunque esa copia puntual cuesta $O(n)$, su frecuencia decrece exponencialmente, logrando inserción al final (*push*) en $O(1)$ amortizado. En cambio, insertar o eliminar al principio o en medio exige desplazar todos los elementos posteriores: $O(n)$.

En V8 (Node.js y Chrome), los arrays homogéneos de números (`PACKED_SMI_ELEMENTS`, `PACKED_DOUBLE_ELEMENTS`) reciben representaciones compactas; mezclar tipos o dejar huecos (`delete arr[i]`) degrada el array a `HOLEY_*` o modo diccionario, penalizando la velocidad de acceso.

### 2.2 Inmutabilidad de strings y coste oculto

En JavaScript, TypeScript, Java, C# y Python, las cadenas (`string`) son **inmutables**. Concatenar dentro de un bucle mediante `resultado += fragmento` puede obligar a asignar una cadena nueva y copiar todos los caracteres acumulados en cada iteración ($1 + 2 + \dots + n = O(n^2)$), aunque algunos motores optimicen casos simples con estructuras tipo *rope* o *cons-string*. La práctica segura y explícita en generación de textos extensos (CSV, HTML, SQL dinámico) consiste en acumular fragmentos en un array y unirlos una sola vez al final con `Array.prototype.join('')` en $O(n)$.

### 2.3 Listas enlazadas simples y dobles

Una **lista enlazada** almacena cada elemento en un nodo independiente en el *heap*, unido al siguiente (lista simple) o también al anterior (lista doble) mediante punteros o referencias.

```typescript
class NodoDoble<T> {
  constructor(
    public valor: T,
    public prev: NodoDoble<T> | null = null,
    public next: NodoDoble<T> | null = null,
  ) {}
}

class ListaDoble<T> {
  private cabeza: NodoDoble<T> | null = null;
  private cola: NodoDoble<T> | null = null;

  agregarAlInicio(valor: T): NodoDoble<T> {
    const nodo = new NodoDoble(valor, null, this.cabeza);
    if (this.cabeza) this.cabeza.prev = nodo;
    this.cabeza = nodo;
    if (!this.cola) this.cola = nodo;
    return nodo;
  }

  desvincular(nodo: NodoDoble<T>): void {
    if (nodo.prev) nodo.prev.next = nodo.next;
    else this.cabeza = nodo.next;

    if (nodo.next) nodo.next.prev = nodo.prev;
    else this.cola = nodo.prev;

    nodo.prev = null;
    nodo.next = null;
  }
}
```

Aunque insertar o eliminar conociendo la referencia al nodo cuesta $O(1)$, las listas enlazadas pierden el acceso por índice ($O(n)$) y sufren baja **localidad espacial**: sus nodos quedan dispersos en memoria, provocando fallos constantes de caché (*cache misses*). Su nicho real en sistemas modernos aparece cuando se necesita reordenamiento o eliminación $O(1)$ mediante referencia directa al nodo, como en una **LRU Cache** (combinando `Map` + lista doblemente enlazada) o en implementaciones internas de colas y planificadores.

### 2.4 Comparativa de estructuras lineales

| Operación | Array dinámico | Lista enlazada simple | Lista enlazada doble |
|-----------|----------------|-----------------------|----------------------|
| Acceso por índice | $O(1)$ | $O(n)$ | $O(n)$ |
| Inserción / borrado al inicio | $O(n)$ | $O(1)$ | $O(1)$ |
| Inserción / borrado al final | $O(1)$ amortizado | $O(1)$ con puntero `tail` | $O(1)$ |
| Borrado con referencia al nodo | $O(n)$ | $O(n)$ (falta `prev`) | $O(1)$ |
| Localidad de caché | Alta (contiguo) | Baja (disperso) | Baja (disperso) |
| Sobrecarga de memoria por elemento | Mínima | 1 puntero por nodo | 2 punteros por nodo |

### Ideas clave

- Los arrays dinámicos dominan el uso general gracias a la localidad de caché y al acceso aleatorio $O(1)$.
- Insertar o eliminar al inicio de un array desplaza todos los elementos posteriores ($O(n)$).
- Las listas enlazadas destacan únicamente cuando se requiere mutar extremos o desvincular nodos referenciados en $O(1)$ sin desplazamientos.
- Acumular fragmentos en un array y usar `.join('')` evita riesgos de complejidad cuadrática al construir strings largos.

### Autoevaluación rápida

1. ¿Por qué recorrer una lista enlazada de un millón de enteros es notablemente más lento que recorrer un array del mismo tamaño, aunque ambos sean $O(n)$?
2. ¿Qué combinación de estructuras permite implementar una caché LRU con operaciones `get` y `put` en $O(1)$?

## 3. Pilas, colas y deques

Pilas, colas y *deques* son tipos abstractos de datos (TAD) definidos por su política de acceso y extracción, más que por una única representación física en memoria. Modela el orden temporal en el que se procesan tareas, llamadas o eventos.

> **Por qué importa:** El *call stack*, la cola de tareas del *event loop* (ver [[libro:02-lenguajes#3-modelo-de-ejecucion-event-loop-microtareas-y-asincronia]]), los mecanismos de *backpressure* y la navegación en grafos dependen directamente de estas políticas.

### 3.1 Pilas (LIFO)

Una **pila** (*stack*) sigue la disciplina *Last-In, First-Out* (último en entrar, primero en salir). Sus operaciones básicas —`push` (apilar), `pop` (desapilar) y `peek` (consultar el tope)— se ejecutan en $O(1)$ sobre el extremo final de un array dinámico o la cabeza de una lista enlazada.

Sus aplicaciones en desarrollo full stack incluyen:

- Pila de ejecución (*call stack*) de funciones y manejo de excepciones.
- Historial de navegación y pilas de deshacer/rehacer (*undo/redo*) en editores web.
- Análisis sintáctico: validación de delimitadores balanceados, evaluación de expresiones en notación polaca inversa y recorrido iterativo de árboles (DFS).
- **Pila monótona (*monotonic stack*):** técnica para resolver en $O(n)$ problemas como «siguiente elemento mayor» o cálculo de histogramas.

### 3.2 Colas (FIFO) y el peligro de `Array.shift()`

Una **cola** (*queue*) aplica *First-In, First-Out* (primero en entrar, primero en salir). Un error frecuente en JavaScript/TypeScript consiste en usar `array.push()` para encolar y `array.shift()` para desencolar: cada `shift()` cuesta $O(n)$, convirtiendo un procesamiento de $n$ mensajes en $O(n^2)$.

Para garantizar $O(1)$ real en ambas operaciones se utiliza un **buffer circular (*ring buffer*)** sobre un array con índices `head` y `tail` módulo capacidad, o una lista enlazada con punteros a cabeza y cola.

```typescript
class ColaCircular<T> {
  private buffer: Array<T | undefined>;
  private head = 0;
  private tail = 0;
  private cantidad = 0;

  constructor(capacidadInicial = 16) {
    this.buffer = new Array(capacidadInicial);
  }

  get size(): number {
    return this.cantidad;
  }

  enqueue(valor: T): void {
    if (this.cantidad === this.buffer.length) {
      this.redimensionar(this.buffer.length * 2);
    }
    this.buffer[this.tail] = valor;
    this.tail = (this.tail + 1) % this.buffer.length;
    this.cantidad++;
  }

  dequeue(): T | undefined {
    if (this.cantidad === 0) return undefined;
    const valor = this.buffer[this.head];
    this.buffer[this.head] = undefined; // libera referencia para el GC
    this.head = (this.head + 1) % this.buffer.length;
    this.cantidad--;
    return valor;
  }

  private redimensionar(nuevaCapacidad: number): void {
    const nuevo = new Array<T | undefined>(nuevaCapacidad);
    for (let i = 0; i < this.cantidad; i++) {
      nuevo[i] = this.buffer[(this.head + i) % this.buffer.length];
    }
    this.buffer = nuevo;
    this.head = 0;
    this.tail = this.cantidad;
  }
}
```

### 3.3 Deques (colas doblemente terminadas)

Un **deque** (*double-ended queue*) permite insertar y extraer por ambos extremos en $O(1)$ amortizado. Un buffer circular que soporta retroceder `head` y avanzar `tail` implementa un *deque* eficiente con excelente localidad de caché.

En sistemas concurrentes (como los *thread pools* de Go, Tokio en Rust o ForkJoinPool en Java), los *deques* sustentan el algoritmo de **work-stealing**: cada hilo opera como una pila sobre su propio extremo (mejor localidad de caché), mientras que otros hilos ociosos «roban» tareas del extremo opuesto. En algoritmos de entrevista, el *deque* monótono resuelve el máximo de una ventana deslizante en $O(n)$.

| Estructura | Política | Inserción | Extracción | Uso principal en producción |
|------------|----------|-----------|------------|-----------------------------|
| Pila (*Stack*) | LIFO | `push` $O(1)$ | `pop` $O(1)$ | *Call stack*, DFS, *undo/redo* |
| Cola (*Queue*) | FIFO | `enqueue` $O(1)$ | `dequeue` $O(1)$ | *Message queues*, BFS, *rate limiting* |
| *Deque* | Doble extremo | Ambos extremos $O(1)$ | Ambos extremos $O(1)$ | *Work-stealing*, *sliding window max* |

### Ideas clave

- Usar `Array.prototype.shift()` para simular una cola degrada el rendimiento a $O(n)$ por extracción.
- Un buffer circular (*ring buffer*) ofrece encolado y desencolado en $O(1)$ amortizado manteniendo memoria contigua.
- Los *deques* generalizan pilas y colas al permitir operaciones $O(1)$ en ambos extremos.

### Autoevaluación rápida

1. ¿Por qué en `ColaCircular.dequeue()` es buena práctica asignar `undefined` a la posición liberada del buffer?
2. ¿Cómo se puede implementar una cola FIFO usando únicamente dos pilas y cuál es la complejidad amortizada de `dequeue`?

## 4. Tablas hash: funciones de hash, colisiones y resize

La tabla hash es probablemente la estructura de datos más utilizada en el desarrollo cotidiano: respalda objetos y `Map`/`Set` en JavaScript, diccionarios en Python, `HashMap` en Java y cachés en memoria. Su promesa es acceso, inserción y borrado en $O(1)$ promedio, pero esa promesa depende de un diseño cuidadoso frente a colisiones y crecimiento.

> **Por qué importa:** Comprender cómo funcionan las colisiones y el *rehashing* evita degradaciones silenciosas en cachés de servidor, índices en memoria y vulnerabilidades de denegación de servicio (*HashDoS*).

### 4.1 Mecanismo interno y función de hash

Una tabla hash asigna claves arbitrarias a índices de un array subyacente (*buckets*) de tamaño $m$ mediante dos pasos:

1. **Función de hash $h(k)$:** transforma la clave $k$ en un entero de distribución uniforme y determinista (para la misma clave debe devolver siempre el mismo valor durante su vida útil).
2. **Compresión:** reduce el hash al rango válido del arreglo, típicamente mediante $h(k) \bmod m$ (o una máscara de bits `h(k) & (m - 1)` cuando $m$ es potencia de dos).

Una buena función de hash exhibe **efecto avalancha**: un cambio mínimo en la entrada (por ejemplo, `"user-1"` vs. `"user-2"`) altera drásticamente los bits del hash resultante, evitando agrupamientos en los mismos *buckets*.

### 4.2 Resolución de colisiones

Dado que el universo de claves posibles es mucho mayor que $m$ (principio del palomar), dos claves distintas pueden caer en el mismo índice. Existen dos familias principales para resolverlo:

- **Encadenamiento (*Separate Chaining*):** cada *bucket* apunta a una lista enlazada (o a un árbol rojo-negro cuando la cadena supera un umbral, como en `HashMap` de Java 8+ a partir de 8 elementos) que almacena todos los pares cuyo hash coincide en ese índice.
- **Direccionamiento abierto (*Open Addressing*):** todos los elementos viven directamente dentro del array principal. Si el *bucket* está ocupado, se busca la siguiente ranura libre siguiendo una secuencia de sondeo (*linear probing*, *quadratic probing* o *double hashing*). Este enfoque ofrece mejor localidad de caché, pero es muy sensible a factores de carga altos y exige marcar borrados con lápidas (*tombstones*).

### 4.3 Factor de carga, *resize* y seguridad

El **factor de carga** $\alpha = n / m$ mide la densidad de ocupación. Cuando $\alpha$ supera un umbral configurado (por ejemplo, $0.75$ en encadenamiento o $0.5$ en direccionamiento abierto), la tabla ejecuta un **resize (rehashing)**: reserva un array de doble tamaño y reinserta todas las claves existentes recalcularando su índice con el nuevo $m$. Aunque esa operación cuesta $O(n)$, ocurre con frecuencia decreciente, preservando el coste $O(1)$ amortizado.

Si un atacante conoce una función de hash determinista y predecible, puede enviar miles de parámetros HTTP que colisionen en el mismo *bucket*, degradando las búsquedas de $O(1)$ a $O(n)$ y saturando la CPU (**ataque HashDoS**). Por ello, los runtimes modernos (V8, Python con SipHash, Go, Rust) añaden una semilla aleatoria por proceso (*hash randomization*) para que el mapeo sea impredecible desde el exterior.

### 4.4 `Map` / `Set` frente a objetos planos en JS/TS

En TypeScript y JavaScript moderno, `Map` y `Set` deben preferirse sobre `{}` cuando se modelan diccionarios dinámicos:

```typescript
// Tabla hash simple con encadenamiento para ilustrar el mecanismo interno
class TablaHash<V> {
  private buckets: Array<Array<[string, V]>>;
  private cantidad = 0;

  constructor(capacidad = 16) {
    this.buckets = Array.from({ length: capacidad }, () => []);
  }

  private hash(clave: string): number {
    let h = 2166136261; // FNV-1a 32-bit offset basis
    for (let i = 0; i < clave.length; i++) {
      h ^= clave.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % this.buckets.length;
  }

  set(clave: string, valor: V): void {
    if (this.cantidad / this.buckets.length >= 0.75) {
      this.rehash(this.buckets.length * 2);
    }
    const bucket = this.buckets[this.hash(clave)];
    const existente = bucket.find(([k]) => k === clave);
    if (existente) {
      existente[1] = valor;
    } else {
      bucket.push([clave, valor]);
      this.cantidad++;
    }
  }

  get(clave: string): V | undefined {
    const bucket = this.buckets[this.hash(clave)];
    return bucket.find(([k]) => k === clave)?.[1];
  }

  private rehash(nuevaCapacidad: number): void {
    const previos = this.buckets;
    this.buckets = Array.from({ length: nuevaCapacidad }, () => []);
    this.cantidad = 0;
    for (const bucket of previos) {
      for (const [k, v] of bucket) this.set(k, v);
    }
  }
}
```

| Criterio | Objeto plano `{}` | `Map<K, V>` |
|----------|-------------------|-------------|
| Tipos de clave | Solo `string` y `symbol` | Cualquier tipo (objetos, números, funciones) |
| Tamaño | `Object.keys(obj).length` es $O(n)$ | `map.size` es $O(1)$ |
| Riesgo de colisión de prototipo | Sí (`toString`, `__proto__`, `constructor`) | Ninguno |
| Rendimiento en inserciones/borrados frecuentes | Menor (muta *hidden classes* en V8) | Optimizado para diccionarios dinámicos |

### Ideas clave

- El rendimiento $O(1)$ promedio depende de una función de hash uniforme y de mantener el factor de carga bajo mediante *rehashing*.
- El encadenamiento tolera mejor factores de carga altos; el direccionamiento abierto aprovecha mejor la caché de CPU.
- Nunca deben usarse objetos mutables como claves de hash si su estado altera el valor de igualdad/hash tras la inserción.
- En JavaScript/TypeScript, `Map` y `Set` evitan colisiones con `Object.prototype` y ofrecen `size` en $O(1)$.

### Autoevaluación rápida

1. ¿Qué ocurre con la complejidad temporal de una tabla hash si nunca se realiza *resize* al crecer $n$ indefinidamente?
2. ¿Por qué `Map` es más seguro que un objeto literal `{}` cuando las claves provienen de entrada de usuario (por ejemplo, nombres de cabeceras o etiquetas)?

## 5. Árboles binarios, BST, AVL y rojo-negro

Cuando una aplicación necesita mantener los datos ordenados de forma dinámica —para responder consultas por rango, encontrar el sucesor o calcular percentiles—, las tablas hash no sirven porque destruyen el orden. Los árboles de búsqueda ordenados cubren esa necesidad manteniendo inserciones, borrados y búsquedas en tiempo logarítmico.

> **Por qué importa:** Los árboles autobalanceados sostienen estructuras ordenadas en bibliotecas estándar (`TreeMap`, `std::map`), índices en memoria y planificadores de sistemas operativos.

### 5.1 Terminología y recorridos fundamentales

Un árbol binario es una estructura jerárquica acíclica donde cada nodo tiene a lo sumo dos hijos (`left` y `right`). Su **altura** $h$ es la longitud del camino más largo desde la raíz hasta una hoja. Sus cuatro recorridos clásicos en $O(n)$ cumplen roles distintos:

- **Preorden (raíz, izquierda, derecha):** útil para clonar o serializar la estructura exacta del árbol.
- **Inorden (izquierda, raíz, derecha):** en un BST visita los elementos en orden ascendente estricto.
- **Postorden (izquierda, derecha, raíz):** procesa hijos antes que al padre; esencial para liberar memoria o evaluar árboles de expresión.
- **Por niveles (BFS):** visita por profundidad creciente usando una cola.

### 5.2 Árbol Binario de Búsqueda (BST)

Un **BST** (*Binary Search Tree*) mantiene el invariante: para todo nodo $x$, las claves en su subárbol izquierdo son menores que $x.\text{clave}$ y las del subárbol derecho son mayores. Si el árbol está equilibrado, su altura es $O(\log n)$ y todas las operaciones cuestan $O(\log n)$.

```typescript
class NodoBST<T> {
  constructor(
    public clave: T,
    public izq: NodoBST<T> | null = null,
    public der: NodoBST<T> | null = null,
  ) {}
}

function insertarBST<T>(raiz: NodoBST<T> | null, clave: T): NodoBST<T> {
  if (!raiz) return new NodoBST(clave);
  if (clave < raiz.clave) raiz.izq = insertarBST(raiz.izq, clave);
  else if (clave > raiz.clave) raiz.der = insertarBST(raiz.der, clave);
  return raiz;
}

function buscarBST<T>(raiz: NodoBST<T> | null, objetivo: T): boolean {
  let actual = raiz;
  while (actual) {
    if (objetivo === actual.clave) return true;
    actual = objetivo < actual.clave ? actual.izq : actual.der;
  }
  return false;
}
```

El defecto crítico de un BST simple aparece al insertar datos ya ordenados (como marcas de tiempo o IDs autoincrementales): todos los nodos se encadenan hacia un lado, degenerando el árbol en una lista enlazada de altura $h = n$ y complejidad $O(n)$.

### 5.3 Árboles autobalanceados: AVL y Rojo-Negro

Para evitar la degeneración, los árboles autobalanceados aplican **rotaciones** locales ($O(1)$) tras cada inserción o borrado, garantizando $h = O(\log n)$ en el peor caso.

- **Árbol AVL:** exige que para todo nodo, la diferencia de altura entre sus subárboles izquierdo y derecho (factor de equilibrio) pertenezca a $\{-1, 0, 1\}$. Mantiene el árbol muy compacto ($h \le 1.44 \log_2(n)$), lo que acelera las búsquedas, a costa de realizar más rotaciones durante escrituras frecuentes.
- **Árbol Rojo-Negro (*Red-Black Tree*):** relaja el balance mediante cinco invariantes de coloración (cada nodo es rojo o negro; la raíz y las hojas nulas son negras; ningún nodo rojo tiene un hijo rojo; todo camino de un nodo a sus hojas nulas contiene el mismo número de nodos negros). Esto acota la altura a $h \le 2 \log_2(n + 1)$ y garantiza a lo sumo 2 o 3 rotaciones por inserción/eliminación. Por ese equilibrio entre lecturas y escrituras, es el estándar en bibliotecas de sistemas (C++ `std::map`, Java `TreeMap`, planificador CFS del kernel Linux).

| Característica | BST sin balancear | Árbol AVL | Árbol Rojo-Negro |
|----------------|-------------------|-----------|------------------|
| Búsqueda (peor caso) | $O(n)$ | $O(\log n)$ (más rápido) | $O(\log n)$ |
| Inserción / borrado (peor caso) | $O(n)$ | $O(\log n)$ | $O(\log n)$ (menos rotaciones) |
| Altura máxima | $n$ | $\approx 1.44 \log_2(n)$ | $\approx 2 \log_2(n + 1)$ |
| Caso de uso ideal | Datos aleatorios estáticos | Dominan las lecturas | Mix equilibrado de lecturas y escrituras |

### Ideas clave

- El recorrido inorden de un BST produce sus claves ordenadas de menor a mayor.
- Un BST sin balancear degenera a $O(n)$ ante secuencias ordenadas o casi ordenadas.
- Los árboles AVL priorizan búsquedas ligeramente más cortas; los rojo-negro reducen el coste de rebalanceo en escrituras intensivas.

### Autoevaluación rápida

1. ¿Qué ocurre si se insertan los números del `1` al `1000` en orden ascendente dentro de un BST sin balanceo?
2. ¿Por qué `TreeMap` en Java y `std::map` en C++ eligen árboles rojo-negro en lugar de AVL como implementación por defecto?

## 6. Heaps y colas de prioridad

Muchas veces no necesitamos mantener todos los elementos ordenados en todo momento, sino únicamente acceder con rapidez al elemento mínimo o máximo actual mientras llegan nuevos elementos. Para ese problema, un árbol balanceado hace trabajo innecesario y una ordenación completa por cada inserción sería prohibitiva. El **heap binario** resuelve este escenario con mínima sobrecarga de memoria.

> **Por qué importa:** Los *heaps* impulsan colas de prioridad en trabajadores de fondo (*job queues*), algoritmos de grafos como Dijkstra, planificación por fechas de expiración (TTL) y consultas *Top-K* sobre flujos de datos.

### 6.1 Propiedad de heap y representación en array

Un *heap* binario es un **árbol binario completo** (todos los niveles están llenos excepto quizá el último, que se rellena de izquierda a derecha) que satisface una invariante de orden parcial:

- **Min-heap:** el valor de cada nodo es menor o igual que el de sus hijos (la raíz contiene el mínimo global).
- **Max-heap:** el valor de cada nodo es mayor o igual que el de sus hijos (la raíz contiene el máximo global).

Gracias a que el árbol es completo, no requiere nodos ni punteros: se almacena directamente en un array contiguo usando aritmética de índices para un nodo en la posición $i$:
- Padre: $\lfloor (i - 1) / 2 \rfloor$
- Hijo izquierdo: $2i + 1$
- Hijo derecho: $2i + 2$

### 6.2 Operaciones y construcción *heapify*

- **`peek()` ($O(1)$):** devuelve `heap[0]` sin modificar la estructura.
- **`push(x)` ($O(\log n)$):** añade al final del array y ejecuta *sift-up* (flotar el elemento intercambiándolo con su padre mientras viole la invariante).
- **`pop()` ($O(\log n)$):** guarda `heap[0]`, mueve el último elemento a la raíz y ejecuta *sift-down* (hundirlo intercambiándolo con el menor de sus hijos en un *min-heap*).
- **`heapify(array)` ($O(n)$):** construir un *heap* desde un arreglo existente aplicando *sift-down* desde la mitad del arreglo hacia atrás cuesta tiempo lineal $O(n)$, no $O(n \log n)$, porque la mayoría de los nodos están cerca de las hojas y recorren muy poca altura.

```typescript
export class MinHeap<T> {
  private datos: T[] = [];

  constructor(private readonly comparar: (a: T, b: T) => number) {}

  get size(): number {
    return this.datos.length;
  }

  peek(): T | undefined {
    return this.datos[0];
  }

  push(valor: T): void {
    this.datos.push(valor);
    this.siftUp(this.datos.length - 1);
  }

  pop(): T | undefined {
    if (this.datos.length === 0) return undefined;
    const minimo = this.datos[0];
    const ultimo = this.datos.pop()!;
    if (this.datos.length > 0) {
      this.datos[0] = ultimo;
      this.siftDown(0);
    }
    return minimo;
  }

  private siftUp(indice: number): void {
    let i = indice;
    while (i > 0) {
      const padre = (i - 1) >> 1;
      if (this.comparar(this.datos[i], this.datos[padre]) >= 0) break;
      [this.datos[i], this.datos[padre]] = [this.datos[padre], this.datos[i]];
      i = padre;
    }
  }

  private siftDown(indice: number): void {
    let i = indice;
    const n = this.datos.length;
    while (true) {
      const izq = 2 * i + 1;
      const der = 2 * i + 2;
      let menor = i;
      if (izq < n && this.comparar(this.datos[izq], this.datos[menor]) < 0) menor = izq;
      if (der < n && this.comparar(this.datos[der], this.datos[menor]) < 0) menor = der;
      if (menor === i) break;
      [this.datos[i], this.datos[menor]] = [this.datos[menor], this.datos[i]];
      i = menor;
    }
  }
}
```

### 6.3 Aplicaciones prácticas: *Top-K* y *Two Heaps*

Para encontrar los $K$ elementos mayores de un flujo masivo de $N$ registros sin ordenarlos todos ($O(N \log N)$), se mantiene un **min-heap de tamaño $K$**: cada elemento nuevo se compara con la raíz; si es mayor, se reemplaza y se hunde. Esto reduce el tiempo a $O(N \log K)$ y la memoria a $O(K)$.

| Estructura | `peekMin` | `insert` | `extractMin` | Memoria | Orden total |
|------------|-----------|----------|--------------|---------|-------------|
| Array desordenado | $O(n)$ | $O(1)$ | $O(n)$ | Contigua | No |
| Array ordenado | $O(1)$ | $O(n)$ | $O(n)$ (o $O(1)$ inverso) | Contigua | Sí |
| Árbol Rojo-Negro | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | Punteros | Sí |
| *Min-Heap* binario | $O(1)$ | $O(\log n)$ | $O(\log n)$ | Contigua | Parcial |

### Ideas clave

- Un *heap* binario se representa en un array contiguo sin punteros de nodos, maximizando la eficiencia de caché.
- Garantiza acceso en $O(1)$ al extremo (mínimo o máximo) e inserción/extracción en $O(\log n)$.
- Construir un *heap* mediante `heapify` *bottom-up* cuesta $O(n)$, más rápido que insertar uno a uno.

### Autoevaluación rápida

1. Para mantener los 100 productos más vendidos de un catálogo de 10 millones de ventas sin ordenar todo el historial, ¿conviene un *min-heap* o un *max-heap* de tamaño 100, y por qué?
2. ¿Por qué un *heap* binario no es adecuado si además de extraer el mínimo necesitas buscar un elemento arbitrario por su valor en $O(\log n)$?

## 7. Grafos: modelado, representación y recorridos (BFS, DFS y DAG)

Un **grafo** $G = (V, E)$ modela relaciones arbitrarias entre entidades (vértices $V$ y aristas $E$). A diferencia de los árboles, no impone una raíz única ni prohíbe ciclos. En ingeniería de software, los grafos aparecen en redes sociales, detección de fraudes, grafos de dependencias de paquetes (`npm`, `pip`) y pipelines de compilación o CI/CD.

> **Por qué importa:** Saber modelar un problema como grafo —especialmente identificar si es un DAG o contiene ciclos— transforma problemas complejos de dependencias o conectividad en recorridos estándar de tiempo lineal.

### 7.1 Clasificación y representación en memoria

Los grafos se clasifican según tres ejes principales: **dirigidos** vs. **no dirigidos**, **ponderados** vs. **no ponderados** y **cíclicos** vs. **acíclicos**. Un **DAG (*Directed Acyclic Graph*)** es un grafo dirigido sin ciclos; permite definir un **ordenamiento topológico** que respeta todas las dependencias previas (usado por gestores de tareas como Turborepo, Nx o motores de *workflows*).

Para representarlos en código existen dos alternativas dominantes:

- **Lista de adyacencia (`Map<V, V[]>`):** almacena para cada vértice solo sus vecinos reales. Ocupa $O(V + E)$ en espacio y es la opción estándar en la práctica, pues la mayoría de los grafos reales son dispersos ($E \ll V^2$).
- **Matriz de adyacencia ($V \times V$):** permite verificar si existe la arista $(u, v)$ en $O(1)$, pero consume $O(V^2)$ en memoria incluso cuando casi todas las celdas son cero. Solo compensa en grafos muy densos o algoritmos matriciales.

### 7.2 BFS, DFS y ordenamiento topológico (algoritmo de Kahn)

- **BFS (*Breadth-First Search*):** explora por capas de distancia creciente usando una cola FIFO y un conjunto `visitados`. En grafos **no ponderados**, garantiza encontrar el camino con menor número de aristas en $O(V + E)$.
- **DFS (*Depth-First Search*):** profundiza por cada rama antes de retroceder, usando recursión o una pila explícita. Es la base para detectar ciclos, hallar componentes conexas y realizar *backtracking*.
- **Ordenamiento topológico (Kahn):** calcula el grado de entrada (*in-degree*) de cada vértice en un DAG y procesa en cola aquellos con grado cero; si al finalizar no se procesaron todos los vértices, existe un ciclo.

```typescript
// BFS para distancia mínima en grafo no ponderado (lista de adyacencia)
function distanciaMinimaBFS(
  grafo: Map<string, string[]>,
  origen: string,
  destino: string,
): number {
  if (origen === destino) return 0;
  const visitados = new Set<string>([origen]);
  const cola: Array<[string, number]> = [[origen, 0]];
  let frente = 0;

  while (frente < cola.length) {
    const [actual, distancia] = cola[frente++];
    for (const vecino of grafo.get(actual) ?? []) {
      if (vecino === destino) return distancia + 1;
      if (!visitados.has(vecino)) {
        visitados.add(vecino);
        cola.push([vecino, distancia + 1]);
      }
    }
  }
  return -1;
}

// Ordenamiento topológico (Kahn): devuelve null si hay ciclo
function ordenTopologico(nodos: string[], aristas: Array<[string, string]>): string[] | null {
  const adj = new Map<string, string[]>(nodos.map((n) => [n, []]));
  const gradoEntrada = new Map<string, number>(nodos.map((n) => [n, 0]));

  for (const [desde, hacia] of aristas) {
    adj.get(desde)?.push(hacia);
    gradoEntrada.set(hacia, (gradoEntrada.get(hacia) ?? 0) + 1);
  }

  const cola = nodos.filter((n) => gradoEntrada.get(n) === 0);
  const orden: string[] = [];
  for (let i = 0; i < cola.length; i++) {
    const actual = cola[i];
    orden.push(actual);
    for (const dep of adj.get(actual) ?? []) {
      const nuevoGrado = (gradoEntrada.get(dep) ?? 1) - 1;
      gradoEntrada.set(dep, nuevoGrado);
      if (nuevoGrado === 0) cola.push(dep);
    }
  }
  return orden.length === nodos.length ? orden : null;
}
```

| Algoritmo | Tipo de grafo | Objetivo | Complejidad temporal | Estructura clave |
|-----------|---------------|----------|----------------------|------------------|
| BFS | No ponderado | Camino más corto (saltos), niveles | $O(V + E)$ | Cola FIFO + `Set` |
| DFS | Dirigido / no dirigido | Ciclos, componentes, *backtracking* | $O(V + E)$ | Pila / recursión + `Set` |
| Kahn | DAG | Orden válido de dependencias | $O(V + E)$ | Cola + grados de entrada |

### Ideas clave

- La lista de adyacencia ($O(V + E)$) es la representación preferida para grafos dispersos del mundo real.
- Siempre debe mantenerse un conjunto `visitados` en grafos con posibles ciclos para evitar bucles infinitos.
- El algoritmo de Kahn resuelve el ordenamiento topológico y detecta dependencias circulares en $O(V + E)$.

### Autoevaluación rápida

1. ¿Por qué un grafo de dependencias de módulos en un proyecto TypeScript debe ser un DAG, y cómo detecta el algoritmo de Kahn una dependencia circular?
2. ¿Cuándo conviene representar un grafo mediante una matriz de adyacencia en lugar de una lista de adyacencia?

## 8. Caminos mínimos en grafos ponderados: Dijkstra y Bellman-Ford

Cuando las aristas tienen **pesos** (latencia de red, coste económico, tiempo de viaje o distancia geográfica), BFS deja de garantizar la ruta óptima porque un camino con más saltos puede sumar un coste acumulado menor. Los algoritmos de caminos mínimos resuelven este problema mediante **relajación de aristas**.

> **Por qué importa:** Sistemas de enrutamiento, cálculo de tarifas logísticas, balanceo por latencia y análisis de redes dependen de distinguir cuándo basta Dijkstra y cuándo se requieren algoritmos tolerantes a pesos negativos.

### 8.1 Relajación de aristas y algoritmo de Dijkstra

El **algoritmo de Dijkstra** mantiene un mapa de distancias mínimas estimadas desde el origen (inicializadas en $\infty$, salvo el origen en $0$) y utiliza un **min-heap** para extraer siempre el vértice no finalizado con menor distancia acumulada. Para cada vecino `v` del vértice actual `u`, intenta **relajar** la arista: si `dist[u] + peso(u, v) < dist[v]`, actualiza `dist[v]` y lo inserta en el *heap*.

```typescript
interface Arista {
  destino: string;
  peso: number;
}

// Dijkstra sobre lista de adyacencia reutilizando MinHeap<T>
function dijkstra(
  grafo: Map<string, Arista[]>,
  origen: string,
): Map<string, number> {
  const distancias = new Map<string, number>([[origen, 0]]);
  const heap = new MinHeap<[number, string]>((a, b) => a[0] - b[0]);
  heap.push([0, origen]);

  while (heap.size > 0) {
    const [distActual, u] = heap.pop()!;
    // Entrada obsoleta en el heap (lazy deletion): se descarta en O(1)
    if (distActual > (distancias.get(u) ?? Infinity)) continue;

    for (const { destino: v, peso } of grafo.get(u) ?? []) {
      const nuevaDist = distActual + peso;
      if (nuevaDist < (distancias.get(v) ?? Infinity)) {
        distancias.set(v, nuevaDist);
        heap.push([nuevaDist, v]);
      }
    }
  }
  return distancias;
}
```

Con lista de adyacencia y *min-heap* binario, su complejidad es $O((V + E) \log V)$ en tiempo y $O(V + E)$ en espacio. El truco de **descartar entradas obsoletas** (`if (distActual > distancias.get(u)) continue`) evita tener que implementar la operación compleja `decrease-key` dentro del *heap*.

### 8.2 Limitación ante pesos negativos y Bellman-Ford

Dijkstra asume de forma voraz que una vez extraído un vértice `u` del *min-heap*, su distancia mínima es definitiva porque añadir cualquier arista futura solo puede sumar un peso $\ge 0$. Si existen **aristas con peso negativo**, esa suposición se rompe.

En esos escenarios (como arbitraje financiero o rutas con bonificaciones) se utiliza **Bellman-Ford**, que relaja todas las aristas $V - 1$ veces en $O(V \cdot E)$. Además, si en una iteración adicional ($V$-ésima) alguna distancia sigue reduciéndose, Bellman-Ford detecta formalmente la presencia de un **ciclo negativo** (donde el coste podría caer hasta $-\infty$).

| Algoritmo | Pesos admitidos | Complejidad temporal | Detección de ciclos negativos |
|-----------|-----------------|----------------------|-------------------------------|
| BFS | Todos iguales ($1$) | $O(V + E)$ | No aplica |
| Dijkstra | No negativos ($w \ge 0$) | $O((V + E) \log V)$ | No (falla con pesos negativos) |
| Bellman-Ford | Positivos y negativos | $O(V \cdot E)$ | Sí (en la iteración $V$) |

### Ideas clave

- Dijkstra usa un *min-heap* para expandir siempre el camino de menor coste acumulado en $O((V + E) \log V)$.
- El patrón *lazy deletion* en el *heap* simplifica Dijkstra sin sacrificar su cota asintótica.
- Ante pesos negativos o riesgo de ciclos negativos, debe emplearse Bellman-Ford en $O(V \cdot E)$.

### Autoevaluación rápida

1. ¿Por qué la línea `if (distActual > (distancias.get(u) ?? Infinity)) continue;` es indispensable cuando no implementamos `decrease-key` en el `MinHeap`?
2. ¿En qué escenario concreto fallaría Dijkstra y por qué Bellman-Ford sí resuelve el caso correctamente?

## 9. Estructuras especializadas: Tries, Skip Lists y B-Trees

Cuando las estructuras generales no bastan por requisitos específicos de búsqueda por prefijos, concurrencia sin rotaciones complejas o acceso a almacenamiento secundario (SSD/disco), entran en juego estructuras especializadas que sostienen motores de bases de datos, cachés distribuidas y enrutadores web modernos.

> **Por qué importa:** Entender *tries*, *skip lists* y *B-trees* conecta la teoría algorítmica directamente con herramientas diarias como PostgreSQL, Redis y frameworks HTTP.

### 9.1 Tries (árboles de prefijos)

Un **Trie** almacena cadenas carácter por carácter en las aristas de un árbol, de modo que claves con el mismo prefijo comparten el mismo camino desde la raíz. Buscar, insertar o verificar si existe algún término con un prefijo de longitud $L$ cuesta $O(L)$, completamente **independiente del número total de claves** $N$ almacenadas.

En producción se utilizan variantes comprimidas (*Radix Trees* o *Patricia Tries*, que fusionan nodos con un solo hijo) en **enrutadores HTTP** de alto rendimiento (como Fastify, Hono o Chi en Go), sistemas de autocompletado y filtros de direcciones IP (CIDR).

```typescript
class NodoTrie {
  hijos = new Map<string, NodoTrie>();
  esFin = false;
}

class Trie {
  private readonly raiz = new NodoTrie();

  insertar(palabra: string): void {
    let actual = this.raiz;
    for (const ch of palabra) {
      let siguiente = actual.hijos.get(ch);
      if (!siguiente) {
        siguiente = new NodoTrie();
        actual.hijos.set(ch, siguiente);
      }
      actual = siguiente;
    }
    actual.esFin = true;
  }

  empiezaCon(prefijo: string): boolean {
    let actual = this.raiz;
    for (const ch of prefijo) {
      const siguiente = actual.hijos.get(ch);
      if (!siguiente) return false;
      actual = siguiente;
    }
    return true;
  }
}
```

### 9.2 Skip Lists

Una **Skip List** parte de una lista enlazada ordenada y añade múltiples niveles superiores de «carriles rápidos» que saltan varios nodos a la vez, elegidos probabilísticamente (como lanzar una moneda al insertar un nodo). El resultado ofrece búsqueda, inserción y borrado en $O(\log n)$ esperado, igual que un árbol rojo-negro, pero con una ventaja decisiva: **no requiere rotaciones globales**, lo que simplifica enormemente la implementación concurrente (*lock-free* o con bloqueos locales).

Por esta razón, Redis implementa sus conjuntos ordenados (`ZSET` para *leaderboards* y colas con retraso) con una *Skip List* combinada con una tabla hash, y motores LSM-tree como RocksDB y LevelDB la usan en sus *memtables* en memoria.

### 9.3 B-Trees y B+Trees en almacenamiento

Los árboles binarios (AVL, rojo-negro) funcionan bien en RAM, pero son desastrosos en disco o SSD: leer una página de 4 KB–16 KB desde disco tiene una latencia órdenes de magnitud mayor que acceder a RAM, y un árbol binario solo aprovecha una clave por cada lectura de página.

Un **B-Tree** incrementa drásticamente el **factor de ramificación** $B$ (cientos o miles de claves por nodo, ajustado al tamaño de página del sistema operativo). Así, millones de registros caben en un árbol de apenas 3 o 4 niveles de altura, resolviendo cualquier búsqueda en 3 o 4 lecturas de disco. Su variante dominante en motores relacionales (PostgreSQL, MySQL InnoDB, SQLite) es el **B+Tree**:

- Los nodos internos solo guardan claves de enrutamiento, maximizando el factor de ramificación.
- Todas las referencias a filas (o los datos mismos) residen en las hojas.
- Las hojas están enlazadas secuencialmente entre sí, convirtiendo consultas por rango (`WHERE fecha BETWEEN ...`) en un recorrido lineal rápido sobre páginas contiguas. El diseño de índices y planes de ejecución se amplía en [[libro:06-bases-datos#indices]].

| Estructura | Búsqueda promedio | Uso de memoria / I/O | Fortaleza principal | Ejemplo real en 2025–2026 |
|------------|-------------------|----------------------|---------------------|---------------------------|
| *Trie / Radix* | $O(L)$ longitud clave | Alta en tries simples; compacta en *radix* | Prefijos y coincidencia de rutas | Enrutadores Hono/Fastify, autocompletado |
| *Skip List* | $O(\log n)$ esperado | Punteros multinivel | Concurrencia simple sin rotaciones | Redis `ZSET`, *memtables* RocksDB |
| *B+Tree* | $O(\log_B n)$ | Optimizada por páginas de disco | Altísimo *fan-out* y rangos en disco | Índices en PostgreSQL, InnoDB, SQLite |

### Ideas clave

- Un *Trie* depende de la longitud de la clave $L$, no de la cantidad de elementos almacenados $N$.
- Las *Skip Lists* logran complejidad logarítmica mediante niveles probabilísticos, facilitando implementaciones concurrentes.
- Los *B+Trees* minimizan lecturas a disco agrupando cientos de claves por página y enlazando sus hojas para consultas por rango.

### Autoevaluación rápida

1. ¿Por qué un B+Tree con factor de ramificación 500 supera ampliamente a un árbol rojo-negro cuando el índice reside en disco SSD?
2. ¿Qué ventaja ofrece una *Skip List* frente a un árbol AVL en sistemas con alta concurrencia de escritura?

## 10. Algoritmos de ordenamiento: teoría, compromisos y uso práctico

Ordenar datos es una primitiva omnipresente: habilita búsquedas binarias, deduplicación, *merge joins* en bases de datos y paginación determinista. Aunque rara vez se escribe un algoritmo de ordenamiento desde cero en aplicaciones web, elegir el criterio o conocer qué garantiza el método nativo del lenguaje evita errores sutiles de rendimiento y corrección.

> **Por qué importa:** Saber cuándo un algoritmo es estable, qué espacio extra consume y por qué `.sort()` en JavaScript ordena números como cadenas por defecto previene bugs silenciosos en producción.

### 10.1 Cota inferior y estabilidad

Todo algoritmo de ordenamiento basado exclusivamente en comparaciones entre pares necesita al menos $\Omega(n \log n)$ comparaciones en el peor caso (demostrable mediante la altura del árbol de decisión sobre $n!$ permutaciones posibles). Un algoritmo es **estable** si preserva el orden relativo original de los elementos con claves iguales: propiedad crucial al ordenar tablas por múltiples columnas (por ejemplo, primero por fecha y luego por prioridad).

### 10.2 Quicksort, Mergesort y algoritmos híbridos (Timsort)

- **Quicksort:** elige un pivote, particiona el array en menores y mayores que el pivote y ordena recursivamente ambas mitades. Trabaja *in-place* ($O(\log n)$ de pila), tiene excelente localidad de caché y es rapidísimo en promedio ($O(n \log n)$), pero es **inestable** y puede degradarse a $O(n^2)$ con pivotes malos (mitigable con pivote aleatorio o mediana de tres).
- **Mergesort:** divide el array exactamente por la mitad, ordena cada parte y las fusiona (*merge*) en $O(n)$. Garantiza **$O(n \log n)$ en el peor caso** y es **estable**, pero requiere $O(n)$ de memoria auxiliar para la fusión. Es el algoritmo ideal para listas enlazadas o **ordenamiento externo** cuando los datos superan la RAM disponible.
- **Timsort:** algoritmo híbrido derivado de Mergesort e Insertion Sort que detecta secuencias ya ordenadas (*runs*) en datos reales. Es estable, $O(n \log n)$ peor caso y $O(n)$ cuando la entrada ya está casi ordenada. Lo utilizan Python (`list.sort`), Java (`Arrays.sort` para objetos) y el motor V8 (`Array.prototype.sort` desde ECMAScript 2019, donde la estabilidad pasó a ser obligatoria por estándar).

### 10.3 Ordenamiento en tiempo lineal: Counting y Radix Sort

Cuando las claves tienen estructura acotada (como enteros en un rango pequeño $k$ o cadenas de longitud fija), es posible romper la barrera $\Omega(n \log n)$ evitando comparaciones:

- **Counting Sort:** cuenta frecuencias en un arreglo auxiliar de tamaño $k$ y reconstruye la salida en $O(n + k)$. Solo es viable si $k$ es razonable respecto a $n$.
- **Radix Sort:** ordena dígito a dígito (o byte a byte) desde el menos significativo al más significativo usando Counting Sort como subrutina estable, logrando $O(d \cdot (n + b))$ donde $d$ es el número de dígitos y $b$ la base.

```typescript
// Trampa clásica en JS/TS: sort() sin comparador convierte números a string
const malOrdenado = [10, 2, 1, 20].sort(); // [1, 10, 2, 20]

// Correcto: comparador numérico explícito (no mutar si se requiere inmutabilidad)
const bienOrdenado = [10, 2, 1, 20].toSorted((a, b) => a - b); // [1, 2, 10, 20]

// Implementación de Mergesort estable para referencia algorítmica
function mergeSort<T>(arr: readonly T[], cmp: (a: T, b: T) => number): T[] {
  if (arr.length <= 1) return [...arr];
  const medio = arr.length >> 1;
  const izq = mergeSort(arr.slice(0, medio), cmp);
  const der = mergeSort(arr.slice(medio), cmp);

  const resultado: T[] = [];
  let i = 0;
  let j = 0;
  while (i < izq.length && j < der.length) {
    if (cmp(izq[i], der[j]) <= 0) resultado.push(izq[i++]);
    else resultado.push(der[j++]);
  }
  while (i < izq.length) resultado.push(izq[i++]);
  while (j < der.length) resultado.push(der[j++]);
  return resultado;
}
```

Nótese el uso de `Array.prototype.toSorted()` (ES2023), que devuelve una copia ordenada sin mutar el array original, alineado con las prácticas de inmutabilidad vistas en [[libro:01-fundamentos#5-inmutabilidad-y-programacion-funcional]].

| Algoritmo | Mejor caso | Promedio | Peor caso | Espacio extra | Estable |
|-----------|------------|----------|-----------|---------------|---------|
| Insertion Sort | $O(n)$ | $O(n^2)$ | $O(n^2)$ | $O(1)$ | Sí |
| Quicksort | $O(n \log n)$ | $O(n \log n)$ | $O(n^2)$ | $O(\log n)$ | No |
| Mergesort | $O(n \log n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ | Sí |
| Timsort | $O(n)$ | $O(n \log n)$ | $O(n \log n)$ | $O(n)$ | Sí |
| Radix Sort | $O(d(n + b))$ | $O(d(n + b))$ | $O(d(n + b))$ | $O(n + b)$ | Sí |

### Ideas clave

- Ningún algoritmo basado únicamente en comparaciones puede superar $\Omega(n \log n)$ en el peor caso.
- La estabilidad preserva el orden previo ante claves iguales y es obligatoria en `Array.prototype.sort` moderno.
- `toSorted((a, b) => a - b)` ordena números de forma segura e inmutable en TypeScript/JavaScript moderno.
- Timsort aprovecha el orden parcial preexistente en datos del mundo real.

### Autoevaluación rápida

1. ¿Por qué `[10, 2, 1].sort()` produce `[1, 10, 2]` en JavaScript y cómo debe corregirse?
2. ¿En qué situación elegirías Mergesort frente a Quicksort a pesar de que Mergesort requiere $O(n)$ de memoria adicional?

## 11. Algoritmos de búsqueda: lineal, binaria y variantes

Buscar un elemento o verificar una condición sobre una colección es la operación más frecuente en cualquier aplicación. La diferencia entre explorar secuencialmente o explotar alguna propiedad de orden o monotonía determina si una consulta escala a millones de elementos.

> **Por qué importa:** La búsqueda binaria no se limita a encontrar un número en un array; su variante sobre el «espacio de respuestas» resuelve problemas reales de asignación de recursos, *rate limiting* y capacidad en sistemas distribuidos.

### 11.1 Búsqueda lineal frente a búsqueda binaria

La **búsqueda lineal** ($O(n)$) inspecciona elemento por elemento. Es inevitable en colecciones no ordenadas sin índice previo y resulta más rápida que estructuras complejas cuando $n$ es muy pequeño (por ejemplo, $n < 32$) gracias a la simplicidad del bucle y la prebúsqueda de caché.

La **búsqueda binaria** ($O(\log n)$ tiempo, $O(1)$ espacio iterativo) exige que el espacio de búsqueda sea **monótono**: si la colección está ordenada, cada comparación en el punto medio descarta exactamente la mitad del rango restante. Con mil millones de elementos ($10^9$), basta un máximo de 30 comparaciones.

### 11.2 Errores clásicos y *lower bound*

Implementar búsqueda binaria sin errores sutiles (*off-by-one*) requiere disciplina en los invariantes del intervalo (`[izq, der]` cerrado o `[izq, der)` semiabierto):

- **Desbordamiento del punto medio:** en lenguajes con enteros de 32 bits con signo (Java, C++, Go), `(izq + der) / 2` puede desbordar; la forma segura es `izq + ((der - izq) >> 1)` (o `(izq + der) >>> 1` en JavaScript).
- **Lower bound:** en arrays con duplicados o rangos continuos, suele interesar el **primer índice** donde `arr[i] >= objetivo` (equivalente a `bisect_left` en Python o `std::lower_bound` en C++).

### 11.3 Búsqueda binaria sobre el espacio de respuestas

Este patrón generaliza la búsqueda binaria a cualquier problema donde exista un **predicado monótono** $P(x)$: si un valor candidato $x$ es válido, todo $x' > x$ también lo es (o viceversa). Entonces podemos buscar el umbral óptimo sin construir un array explícito.

```typescript
// Ejemplo: capacidad mínima de envío por lote para procesar todos los pedidos en D días
function capacidadMinimaEnvio(pesos: number[], maxDias: number): number {
  let izq = Math.max(...pesos);
  let der = pesos.reduce((acc, p) => acc + p, 0);

  const esFactible = (capacidad: number): boolean => {
    let dias = 1;
    let cargaActual = 0;
    for (const peso of pesos) {
      if (cargaActual + peso > capacidad) {
        dias++;
        cargaActual = 0;
      }
      cargaActual += peso;
    }
    return dias <= maxDias;
  };

  while (izq < der) {
    const medio = izq + ((der - izq) >> 1);
    if (esFactible(medio)) {
      der = medio; // medio sirve; buscamos si existe uno menor
    } else {
      izq = medio + 1;
    }
  }
  return izq;
}
```

La complejidad de esta técnica es $O(n \log(\text{rango}))$, muy inferior a probar cada capacidad posible secuencialmente.

| Estrategia | Precondición | Tiempo de búsqueda | Espacio adicional | Cuándo aplicarla |
|------------|--------------|-------------------|-------------------|------------------|
| Búsqueda lineal | Ninguna | $O(n)$ | $O(1)$ | Colecciones pequeñas o sin ordenar de un solo uso |
| Búsqueda binaria | Orden / monotonía | $O(\log n)$ | $O(1)$ | Datos ordenados o predicado monótono |
| Tabla hash (`Set`/`Map`) | Función de hash | $O(1)$ promedio | $O(n)$ | Múltiples consultas de igualdad exacta |
| Búsqueda en grafo (BFS/DFS) | Estructura relacional | $O(V + E)$ | $O(V)$ | Alcanzabilidad y rutas en redes |

### Ideas clave

- La búsqueda binaria requiere monotonía, no necesariamente un array literal en memoria.
- Usar `izq + ((der - izq) >> 1)` evita desbordamientos al calcular el punto medio.
- El patrón *lower bound* (`while (izq < der)` con `der = medio`) unifica la búsqueda del primer elemento válido sin casos especiales frágiles.

### Autoevaluación rápida

1. Si necesitas responder 10 000 consultas de existencia sobre un listado estático de 50 000 códigos de producto, ¿qué conviene más: ordenar una vez y hacer búsqueda binaria ($O(n \log n + q \log n)$) o construir un `Set` ($O(n + q)$)?
2. ¿Qué condición matemática debe cumplir la función `esFactible(x)` para poder aplicar búsqueda binaria sobre el rango de respuestas?

## 12. Patrones lineales: Two Pointers, Sliding Window y Divide and Conquer

Gran parte de los problemas de procesamiento sobre arrays y cadenas parecen requerir fuerza bruta cuadrática $O(n^2)$ a primera vista, pero se reducen a tiempo lineal $O(n)$ o lineal-logarítmico $O(n \log n)$ al explotar la continuidad o el orden de los datos mediante **Two Pointers**, **Sliding Window** o **Divide and Conquer**.

> **Por qué importa:** Sustituir bucles anidados sobre subarrays o cadenas por punteros coordinados elimina cuellos de botella en validación de textos, telemetría en vivo y análisis de series temporales.

### 12.1 *Two Pointers* (extremos opuestos y rápido/lento)

El patrón **Two Pointers** mantiene dos índices que avanzan de forma coordinada sobre una estructura lineal:

- **Extremos opuestos:** `izq` parte del inicio y `der` del final en un array ordenado (por ejemplo, encontrar dos números que sumen un objetivo o validar palíndromos), descartando un extremo en cada paso en $O(n)$ tiempo y $O(1)$ espacio.
- **Puntero rápido y lento (*Floyd's Tortoise and Hare*):** un puntero avanza 1 paso y el otro 2 pasos; detecta ciclos en listas enlazadas o halla el punto medio en una sola pasada con memoria constante $O(1)$.

### 12.2 *Sliding Window* (ventana fija y ventana dinámica)

El patrón **Sliding Window** mantiene un subrango contiguo `[izq, der]`:
- **Ventana fija:** de tamaño $k$ (por ejemplo, suma máxima o promedio móvil de $k$ mediciones consecutivas), sumando el elemento entrante y restando el saliente en $O(n)$.
- **Ventana dinámica:** expande `der` mientras busca cumplir una condición y contrae `izq` cuando la condición se rompe o se cumple el mínimo requerido. Como cada índice avanza a lo sumo $n$ veces, el coste total sigue siendo $O(n)$.

```typescript
// Sliding Window dinámica: longitud máxima de subcadena sin caracteres repetidos
function longitudSinRepetidos(texto: string): number {
  const ultimaPosicion = new Map<string, number>();
  let izq = 0;
  let maximo = 0;

  for (let der = 0; der < texto.length; der++) {
    const ch = texto[der];
    const previa = ultimaPosicion.get(ch);
    if (previa !== undefined && previa >= izq) {
      izq = previa + 1;
    }
    ultimaPosicion.set(ch, der);
    maximo = Math.max(maximo, der - izq + 1);
  }
  return maximo;
}
```

### 12.3 *Divide and Conquer*

**Divide and Conquer** descompone un problema en subproblemas **disjuntos** (que no se solapan entre sí), resuelve cada parte recursivamente y combina sus soluciones. Es la base de Mergesort, Quicksort y la búsqueda binaria, logrando típicamente complejidades $O(n \log n)$ o $O(\log n)$.

| Patrón | Cuándo usarlo | Complejidad típica | Error frecuente |
|--------|---------------|--------------------|-----------------|
| *Two Pointers* (opuestos) | Pares en orden o palíndromos | $O(n)$ tiempo, $O(1)$ espacio | Aplicarlo sin que los datos estén ordenados |
| *Two Pointers* (rápido/lento) | Detección de ciclos o punto medio | $O(n)$ tiempo, $O(1)$ espacio | No verificar `rapido && rapido.next` |
| *Sliding Window* | Subarrays o subcadenas contiguas | $O(n)$ tiempo | Olvidar actualizar contadores al mover `izq` |
| *Divide and Conquer* | Subproblemas independientes | $O(n \log n)$ | Caso base ausente o copia excesiva de subarrays |

### Ideas clave

- *Two Pointers* logra $O(n)$ tiempo y $O(1)$ espacio explotando orden o velocidades relativas.
- *Sliding Window* convierte búsquedas sobre subsecuencias contiguas de $O(n^2)$ a $O(n)$.
- *Divide and Conquer* divide en subproblemas independientes, a diferencia de la Programación Dinámica donde los subproblemas se solapan.

### Autoevaluación rápida

1. ¿Por qué en `longitudSinRepetidos` es necesario comprobar `previa >= izq` antes de adelantar el puntero izquierdo?
2. ¿En qué caso el patrón *Sliding Window* **no** es aplicable aunque el problema pida sumar elementos de un array?

## 13. Optimización: Greedy, Programación Dinámica y recursión frente a iteración

Cuando un problema exige encontrar un mínimo, máximo o número total de combinaciones posibles entre decisiones secuenciales, la fuerza bruta suele ser exponencial $O(2^n)$. Las técnicas **Greedy** y **Programación Dinámica (DP)** reducen ese coste a tiempo polinómico, siempre que se respeten sus precondiciones matemáticas y los límites de pila del entorno de ejecución.

> **Por qué importa:** Aplicar un algoritmo voraz (*greedy*) donde hace falta programación dinámica produce respuestas incorrectas; escribir recursión profunda en Node.js sin convertirla a iteración provoca caídas por *stack overflow*.

### 13.1 Algoritmos *Greedy* y cuándo fallan

Un algoritmo **Greedy** toma en cada paso la decisión que parece óptima localmente con la expectativa de alcanzar el óptimo global (por ejemplo, Dijkstra o selección de intervalos ordenados por hora de finalización). Es rápido y simple, pero solo es correcto si puede demostrarse la **propiedad de elección voraz**. En el problema del cambio de monedas con denominaciones arbitrarias como `[1, 3, 4]` para sumar `6`, elegir siempre la moneda mayor (`4 + 1 + 1`) da 3 monedas, fallando frente al óptimo real (`3 + 3 = 2`).

### 13.2 Programación Dinámica (DP): *Memoization* frente a *Tabulation*

La **Programación Dinámica** aplica cuando un problema presenta **subestructura óptima** y **subproblemas superpuestos** (los mismos subcálculos se repiten múltiples veces). Existen dos implementaciones equivalentes:

- **Top-down (*Memoization*):** recursión natural que guarda resultados en un `Map` o array para no recalcular estados ya visitados.
- **Bottom-up (*Tabulation*):** rellena iterativamente una tabla desde los casos base hasta el objetivo, eliminando la sobrecarga de recursión y permitiendo a menudo comprimir la memoria a un array 1D.

```typescript
// DP bottom-up: mínimo de monedas para alcanzar un monto (O(monto * monedas))
function minimoMonedas(monedas: number[], monto: number): number {
  const dp = new Array<number>(monto + 1).fill(Infinity);
  dp[0] = 0;

  for (let m = 1; m <= monto; m++) {
    for (const moneda of monedas) {
      if (moneda <= m && dp[m - moneda] + 1 < dp[m]) {
        dp[m] = dp[m - moneda] + 1;
      }
    }
  }
  return dp[monto] === Infinity ? -1 : dp[monto];
}
```

### 13.3 Recursión frente a iteración en runtimes reales

Toda llamada recursiva consume un marco (*stack frame*) en la pila de llamadas. En Node.js y navegadores basados en V8, el límite ronda unos 10 000 marcos (sin optimización garantizada de *tail call*). Si un algoritmo recursivo procesa un árbol degenerado o una lista de 50 000 nodos, lanzará `RangeError: Maximum call stack size exceeded`.

La regla de ingeniería es clara: la recursión es segura cuando la profundidad es logarítmica ($O(\log n)$ en árboles balanceados o Quicksort), pero cuando la profundidad puede crecer linealmente ($O(n)$), conviene convertirla en un bucle `while` con una pila explícita en el *heap* o tabulación *bottom-up*.

| Enfoque | Subproblemas | Memoria de pila | Cuándo elegirlo |
|---------|--------------|-----------------|-----------------|
| *Greedy* | Decisión local irreversible | $O(1)$ | Solo si existe prueba de optimalidad voraz |
| DP *Memoization* | Superpuestos (*top-down*) | $O(\text{profundidad})$ | Estados dispersos donde no se visitan todos |
| DP *Tabulation* | Superpuestos (*bottom-up*) | $O(1)$ (sin recursión) | Estados densos y máximo rendimiento sin *stack overflow* |
| Iteración + Pila explícita | DFS / árboles profundos | $O(1)$ en *call stack* | Grafos o árboles con profundidad potencial $O(n)$ |

### Ideas clave

- *Greedy* es más rápido pero falla si una decisión local bloquea el óptimo global; DP evalúa todas las transiciones necesarias sin recomputar subproblemas.
- La tabulación *bottom-up* evita el riesgo de desbordamiento de pila de la recursión *top-down*.
- En V8/Node.js, toda recursión con profundidad $O(n)$ debe traducirse a iteración con pila explícita en el *heap*.

### Autoevaluación rápida

1. ¿Qué diferencia estructural separa a *Divide and Conquer* de la Programación Dinámica?
2. ¿Por qué un DFS recursivo sobre una cadena de 30 000 nodos falla en Node.js y cómo se soluciona manteniendo exactamente el mismo orden de visita?

## 14. Práctica deliberada y entrevistas técnicas en 2025–2026

En los procesos de selección actuales para perfiles Semi Senior, las entrevistas técnicas han evolucionado: aunque siguen apareciendo ejercicios de estilo LeetCode *Easy* y *Medium*, cada vez se valora menos recitar soluciones memorizadas de memoria y más la capacidad de **razonar sobre compromisos**, **reconocer patrones**, escribir código limpio en un lenguaje real y **auditar la complejidad de código de producción** (incluyendo código asistido por IA).

> **Por qué importa:** Memorizar 300 soluciones sin entender los patrones subyacentes fracasa en cuanto el entrevistador cambia una restricción del enunciado o pide adaptar el algoritmo a un caso de negocio real.

### 14.1 Protocolo de resolución en 5 pasos

Ante cualquier problema algorítmico (en entrevista o en diseño técnico), aplicar un protocolo estructurado reduce el bloqueo inicial y demuestra madurez de ingeniería:

1. **Clarificar restricciones y casos borde:** preguntar por el tamaño máximo de $n$ (si $n \le 10^3$, $O(n^2)$ puede bastar; si $n \le 10^6$, se exige $O(n \log n)$ o $O(n)$), valores negativos, duplicados, entradas vacías y si se permite mutar la entrada.
2. **Formular una base de fuerza bruta:** enunciar en 30 segundos la solución más obvia y su complejidad para establecer un punto de partida correcto.
3. **Identificar el cuello de botella y mapear al patrón:** localizar qué trabajo se repite innecesariamente (búsquedas lineales repetidas $\to$ `Map`/`Set`; recálculo en subarrays $\to$ *sliding window*; dependencia de orden $\to$ *heap* o *sort*).
4. **Codificar de forma limpia y modular:** usar nombres claros, tipos explícitos y retornos tempranos.
5. **Trazar manualmente con casos límite:** probar entrada vacía, un solo elemento, todos iguales y un caso normal antes de dar por cerrada la solución.

### 14.2 Mapa rápido: señal del enunciado $\to$ patrón candidato

| Señal en el problema o requerimiento | Estructura / patrón candidato | Complejidad objetivo |
|--------------------------------------|-------------------------------|----------------------|
| «Subarray o subcadena contigua con condición...» | *Sliding Window* (+ `Map`/contador) | $O(n)$ |
| «Array ordenado» o «encontrar par con suma...» | *Two Pointers* o Búsqueda Binaria | $O(n)$ / $O(\log n)$ |
| «Los $K$ mayores / menores» o «flujo continuo» | *Min-Heap* / *Max-Heap* | $O(n \log K)$ |
| «Dependencias», «rutas», «islas» o «niveles» | Grafo (BFS / DFS / Kahn / Dijkstra) | $O(V + E)$ |
| «Autocompletado» o «búsqueda por prefijos» | *Trie* (*Radix Tree*) | $O(L)$ por consulta |
| «Mínimo máximo posible» o «capacidad mínima» | Búsqueda binaria sobre respuesta | $O(n \log R)$ |
| «Número de formas de...» o «coste mínimo acumulado» | Programación Dinámica (DP) | Polinómica |

### 14.3 Auditoría de complejidad en código real de backend

Más allá de las entrevistas, el retorno de inversión diario de las estructuras de datos ocurre al revisar *pull requests* y optimizar servicios existentes (ver [[libro:08-backend#concurrencia-y-asincronia]] y [[libro:13-rendimiento#optimizacion]]). Algunos ejemplos habituales en auditorías de código TypeScript:

```typescript
// Antes: múltiples pasadas y búsquedas lineales ocultas (O(N * M) + múltiples arrays intermedios)
function filtrarActivosLento(eventos: string[], bloqueados: string[]): string[] {
  return eventos
    .filter((id) => !bloqueados.includes(id))
    .map((id) => id.trim())
    .filter((id, idx, arr) => arr.indexOf(id) === idx);
}

// Después: una sola pasada con Set (O(N + M) en tiempo, código más legible)
function filtrarActivosRapido(eventos: string[], bloqueados: string[]): string[] {
  const conjuntoBloqueados = new Set(bloqueados);
  const resultado = new Set<string>();

  for (const evento of eventos) {
    const limpio = evento.trim();
    if (!conjuntoBloqueados.has(limpio)) {
      resultado.add(limpio);
    }
  }
  return [...resultado];
}
```

La segunda versión reemplaza dos búsquedas $O(n)$ anidadas (`includes` e `indexOf`) por consultas $O(1)$ sobre `Set`, preservando además el orden de inserción garantizado por la especificación de ECMAScript.

### Ideas clave

- El éxito en problemas algorítmicos proviene de reconocer señales del enunciado y mapearlas a un repertorio reducido de patrones.
- Conocer el orden de magnitud de $n$ permite deducir de inmediato qué complejidad máxima es aceptable.
- Auditar código real buscando `includes`, `indexOf`, `find` y `shift` dentro de bucles genera mejoras inmediatas de rendimiento en producción.

### Autoevaluación rápida

1. Ante un enunciado que pide «encontrar los 5 usuarios con más errores en el último millón de registros de log», ¿qué combinación de estructuras elegirías y cuál sería su complejidad?
2. En la función `filtrarActivosLento`, si `eventos` tiene 100 000 elementos y `bloqueados` tiene 20 000, ¿qué operaciones disparan la complejidad cuadrática y cómo las elimina la versión optimizada?
