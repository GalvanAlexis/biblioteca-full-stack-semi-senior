---
bookId: 01-fundamentos
number: 1
title: Fundamentos de Ingeniería de Software
subtitle: Principios, patrones y prácticas para construir software mantenible
estimatedMinutes: 95
---

# Fundamentos de Ingeniería de Software

La ingeniería de software no consiste en escribir código que funcione una vez, sino en construir sistemas que sigan siendo comprensibles, modificables y fiables meses o años después. Los lenguajes, los frameworks y las plataformas cambian cada pocos años; los principios que permiten razonar sobre el diseño de un sistema permanecen.

Este primer libro establece la base conceptual sobre la que se apoyan los diecisiete volúmenes restantes de la biblioteca. Se estudian los principios de diseño (SOLID, DRY, KISS, YAGNI, menor asombro), la relación entre acoplamiento y cohesión, el diseño guiado por tipos y contratos, la inmutabilidad, el manejo de errores, la observabilidad y los patrones arquitectónicos de código. El objetivo no es memorizar definiciones, sino adquirir criterio para decidir entre alternativas y justificar técnicamente cada decisión.

Cada sección cierra con **Ideas clave** y una **Autoevaluación rápida**. Se recomienda responder por escrito antes de consultar el material de los libros relacionados. El nivel esperado es Semi Senior: no basta con *usar* un patrón, hay que poder explicar cuándo conviene, cuándo no y qué coste introduce. Las fuentes citadas inline se enumeran en la sección de Referencias.

## 1. Principios SOLID

SOLID es un conjunto de cinco principios de diseño orientado a objetos formulado por Robert C. Martin a partir de ideas de Barbara Liskov y otros autores. Su propósito es reducir el coste del cambio: que una modificación en una parte del sistema no obligue a revisar o romper otras partes. Las pruebas automatizadas que validan estos principios se estudian en [[libro:11-testing#piramide-de-pruebas]].

> **Por qué importa:** Un código sin límites claros se vuelve exponencialmente más caro de modificar con cada iteración; aplicar SOLID con criterio mantiene el coste de cambio acotado a medida que crece el producto.

### 1.1 Responsabilidad única (SRP)

Una clase o módulo debe tener **una sola razón para cambiar**. La palabra clave es *razón*: no es una regla sobre líneas de código, sino sobre actores o intereses del negocio. Un módulo que calcula un descuento y además envía un correo tiene dos razones para cambiar (reglas de negocio y política de notificación), aunque solo tenga veinte líneas.

```typescript
// Mal: dos responsabilidades en una clase
class PedidoService {
  calcularTotal(pedido: Pedido) {
    /* reglas de precio */
  }
  enviarConfirmacion(pedido: Pedido) {
    /* SMTP o proveedor de correo */
  }
}

// Bien: cada módulo cambia por un motivo distinto
class CalculadoraPedido {
  calcularTotal(pedido: Pedido) { /* ... */ }
}
class NotificadorPedido {
  constructor(private readonly mailer: Mailer) {}
  confirmar(pedido: Pedido) { /* ... */ }
}
```

### 1.2 Abierto/cerrado (OCP)

Un artefacto de software debe estar **abierto a la extensión y cerrado a la modificación**. Se implementa mediante abstracciones polimórficas: nuevas variantes de una regla se añaden creando nuevas implementaciones, no editando el código existente. El ejemplo canónico es una estrategia de pago: añadir un nuevo proveedor no debería modificar un `switch` central.

```typescript
interface EstrategiaPago {
  procesar(monto: number): Promise<void>;
}

class RegistroPagos {
  constructor(private readonly proveedores: Map<string, EstrategiaPago>) {}

  async cobrar(metodo: string, monto: number): Promise<void> {
    const estrategia = this.proveedores.get(metodo);
    if (!estrategia) throw new Error(`Método no soportado: ${metodo}`);
    await estrategia.procesar(monto);
  }
}
```

### 1.3 Sustitución de Liskov (LSP)

Los objetos de una subclase deben poder reemplazar a los de su clase base **sin alterar la corrección del programa**. En términos prácticos: si un método lanza una excepción no prevista, fortalece precondiciones o relaja las garantías prometidas por la interfaz, la jerarquía está rota. LSP es el fundamento que hace que la herencia y el polimorfismo sean seguros; cuando se viola, los clientes empiezan a llenarse de condicionales defensivos.

```typescript
// Mal: Rectangulo promete poder cambiar ancho y alto de forma independiente;
// Cuadrado rompe esa postcondición al acoplar ambos lados.
class Rectangulo {
  constructor(protected ancho: number, protected alto: number) {}
  fijarAncho(v: number) { this.ancho = v; }
  fijarAlto(v: number) { this.alto = v; }
  area() { return this.ancho * this.alto; }
}

// Bien: modelar figuras por contrato compartido sin herencia forzada
interface Figura {
  area(): number;
}
```

### 1.4 Segregación de interfaces (ISP)

Es preferible tener **varias interfaces pequeñas y específicas** a una interfaz general. Los clientes no deben depender de métodos que no usan. En TypeScript, `Pick`, `Omit` o interfaces mínimas ayudan a expresar contratos ajustados y facilitan las pruebas.

```typescript
interface LectorPedidos {
  buscarPorId(id: string): Promise<Pedido | null>;
}

interface EscritorPedidos {
  guardar(pedido: Pedido): Promise<void>;
}

// Una consulta de solo lectura no queda acoplada a métodos de escritura
class ConsultaEstadoPedido {
  constructor(private readonly lector: LectorPedidos) {}
  async obtenerEstado(id: string) {
    return (await this.lector.buscarPorId(id))?.estado ?? null;
  }
}
```

### 1.5 Inversión de dependencias (DIP)

Los módulos de alto nivel no deben depender de los de bajo nivel; ambos deben depender de **abstracciones**. Además, las abstracciones no deben depender de detalles: los detalles dependen de las abstracciones.

```typescript
// La lógica de negocio define su puerto
interface Reloj { ahora(): Date }
interface RepositorioPedidos {
  guardar(pedido: Pedido): Promise<void>;
}

class ServicioCheckout {
  constructor(
    private readonly pedidos: RepositorioPedidos,
    private readonly reloj: Reloj,
  ) {}

  async confirmar(pedido: Pedido) {
    pedido.confirmadoEn = this.reloj.ahora();
    await this.pedidos.guardar(pedido);
  }
}
```

Invertir dependencias permite sustituir infraestructura (base de datos, correo, reloj) por dobles de prueba y es la base de la arquitectura hexagonal.

### 1.6 Cuándo no aplicar SOLID

Aplicar SOLID de forma dogmática produce sobreabstracción: interfaces para todo, fábricas de fábricas, capas sin propósito. La regla práctica es **refactorizar hacia SOLID**, no diseñarlo preventivamente: primero una implementación directa, y cuando el segundo o tercer caso de uso demuestre la necesidad de variación, se introducen las abstracciones.

| Principio | Problema que resuelve | Ejemplo |
|-----------|--------------------|---------|
| SRP | Un módulo cambia por varios motivos | Una clase calcula impuestos y publica en un registro |
| OCP | El código existente se vuelve frágil ante cambios | Un `switch` de estrategias de pago no permite añadir un proveedor |
| LSP | La herencia y el polimorfismo se rompen | Un cliente necesita condicionales defensivas para tratar cada subclase |
| ISP | Interfaces generales que obligan a implementar métodos sin usar | Un cliente implementa métodos que no necesita |
| DIP | El dominio queda atado a una infraestructura concreta | El dominio conoce el ORM en lugar de un puerto |

### Ideas clave

- SOLID reduce el coste del cambio, no es un fin estético.
- SRP es una regla sobre razones de cambio (actores), no sobre cantidad de código.
- DIP se implementa definiendo abstracciones desde el dominio y adaptando la infraestructura a ellas.
- La sobreabstracción es tan dañina como la falta de principios: introduce abstracciones cuando el cambio lo demuestre.

### Autoevaluación rápida

1. ¿Por qué un módulo que calcula impuestos y los publica en un registro puede violar SRP aunque tenga pocas líneas?
2. Diseñe una variante del ejemplo de checkout en la que se añada un nuevo proveedor de pago sin modificar la lógica existente.
3. ¿Qué síntoma en el código de un cliente sugiere una violación de LSP?

## 2. DRY, KISS, YAGNI y el principio de menor asombro

Junto a SOLID, hay un segundo grupo de principios de sentido común que guían las decisiones cotidianas de escritura y refactorización. Su aparente simplicidad es engañosa: aplicados mecánicamente producen tanto daño como ignorarlos.

> **Por qué importa:** Gran parte de la deuda técnica en proyectos reales no nace de la falta de patrones avanzados, sino de abstracciones prematuras que acoplan flujos independientes o de complejidad accidental acumulada sin criterio.

### 2.1 DRY: no te repitas

DRY (*Don't Repeat Yourself*) establece que toda pieza de conocimiento debe tener **una única representación autorizada** en el sistema. No se refiere a que dos líneas de código sean parecidas, sino a que una misma regla de negocio esté duplicada. Dos fragmentos textualmente similares que representan reglas distintas no son una violación de DRY; cambiarlas conjuntamente sería un error.

El *abstraer temprano* es el anti-patrón inverso: unificar dos usos que hoy coinciden por azar y mañana divergirán. Cuando la similitud es solo estructural, conviene aplicar la **regla de tres** y esperar a la tercera repetición antes de generalizar. En cambio, cuando dos módulos duplican exactamente la misma regla de negocio o fórmula autorizada (como un cálculo fiscal), extraerla desde el segundo uso evita inconsistencias inmediatas, teniendo siempre presente que una abstracción equivocada resulta mucho más cara que tolerar temporalmente una duplicación menor (Metz, 2016; Ousterhout, 2018).

```typescript
// Duplicación de conocimiento: el redondeo monetario vive en dos sitios
const totalA = Math.round(subtotal * 100) / 100;
const totalB = Math.round((subtotal + envio) * 100) / 100;

// Una única autoridad del cálculo
export function redondearMoneda(valor: number): number {
  return Math.round(valor * 100) / 100;
}
```

### 2.2 KISS: mantenlo simple

KISS (*Keep It Simple, Stupid*) propone elegir la solución con la complejidad mínima que satisfaga los requisitos actuales y conocidos. La simplicidad no es una propiedad estética: el código complejo tiene más superficies de error, cuesta más de revisar y de depurar. Antes de añadir una capa de caché, un sistema de plugins o una abstracción genérica, conviene preguntarse si el volumen o la variación actual la justifican.

### 2.3 YAGNI: no lo vas a necesitar

YAGNI (*You Aren't Gonna Need It*) es una llamada a la disciplina: no construir capacidades para requisitos hipotéticos. El código especulativo nunca se prueba en condiciones reales, se vuelve lastre en cada refactorización y suele estar mal orientado cuando el requisito llega de verdad. Lo que sí debe mantenerse es el diseño abierto a extensión (la «O» de SOLID): no implementar el requisito futuro, pero no cerrarse a él.

### 2.4 Principio de menor asombro

El sistema debe comportarse como la mayoría de los desarrolladores espera que lo haga. Un método `guardar` que borra registros, un campo `activo` que significa «inactivo» o una función que muta su argumento sin indicarlo violan este principio. En las APIs, la menor sorpresa se traduce en convenciones consistentes: verbos HTTP con su semántica, errores con la misma forma en todos los endpoints, nombres alineados al dominio.

### 2.5 El equilibrio

Estos principios entran en tensión con la extensibilidad y el rendimiento. La pregunta orientadora no es «¿esto es DRY?», sino «¿qué coste de cambio genera y qué probabilidad hay de que ese cambio ocurra?». En un prototipo de validación conviene KISS e YAGNI al máximo; en una biblioteca interna usada por cinco equipos, la inversión en abstracciones estables se amortiza.

| Principio | Qué promueve | Anti-patrón asociado |
|-----------|--------------|----------------------|
| DRY | Una autoridad única por conocimiento | Abstracción prematura |
| KISS | Complejidad mínima suficiente | Sobreingeniería |
| YAGNI | Implementar solo lo necesario | Ausencia de puntos de extensión |
| Menor asombro | Comportamiento intuitivo y consistente | Convenciones inventadas por módulo |

### Ideas clave

- DRY es sobre conocimiento duplicado, no sobre líneas parecidas.
- La regla de tres evita la abstracción prematura.
- KISS e YAGNI reducen el coste de mantenimiento; no deben confundirse con desidia de diseño.
- El principio de menor asombro depende de la consistencia, que se explicita en guías de estilo.

### Autoevaluación rápida

1. Dé un ejemplo de duplicación textual que **no** viola DRY y otro de duplicación que **sí** la viola sin compartir código.
2. ¿Cómo se compatibiliza YAGNI con el principio abierto/cerrado? Plantee un ejemplo breve.

## 3. Acoplamiento y cohesión

El par acoplamiento–cohesión es, probablemente, la métrica conceptual más útil para juzgar el diseño de un sistema. Permite razonar sobre calidad estructural sin depender del lenguaje ni del framework.

> **Por qué importa:** Permite diagnosticar por qué un cambio pequeño desencadena regresiones en cadena: casi siempre hay alto acoplamiento entre módulos o baja cohesión interna.

### 3.1 Definiciones

- **Acoplamiento:** grado de dependencia entre módulos. Cuanto más alto, más difícil es cambiar uno sin afectar a los demás.
- **Cohesión:** grado en que los elementos dentro de un módulo pertenecen funcionalmente juntos. Cuanto más alta, más enfocado está el módulo.

El diseño persigue **bajo acoplamiento entre módulos** y **alta cohesión dentro de cada módulo**. El objetivo es una arquitectura que el equipo pueda cambiar de forma localizada y segura.

La relación entre ambos es contrapuesta: el acoplamiento mide la distancia entre módulos, y la cohesión mide la distancia entre elementos dentro de un mismo módulo. Un sistema puede tener alta cohesión en todos sus módulos y un acoplamiento terrible, o el inverso; ninguna de las dos métricas compensa la otra (Martin, 2017).

### 3.2 Tipos de acoplamiento

De peor a mejor, un orden clásico:

| Nivel | Tipo | Ejemplo |
|-------|------|---------|
| 1 | Contenido | Un módulo accede a los campos internos de otro |
| 2 | Común | Variables globales compartidas |
| 3 | Externo | Módulos atados directamente a formatos de archivo, protocolos o APIs de terceros |
| 4 | Control | Un módulo decide el flujo interno de otro mediante banderas |
| 5 | Estructura (*stamp*) | Pasar el objeto de dominio completo cuando solo se necesitan unos campos |
| 6 | Datos | Pasar únicamente los datos necesarios (preferible en llamadas) |
| 7 | Mensaje (mínimo) | Interfaces mínimas o eventos: el módulo solo conoce el contrato (el mejor) |

En relación directa con este orden está la **Ley de Demeter** (principio del menor conocimiento): un método debe interactuar únicamente con sus dependencias directas y parámetros, evitando cadenas de acceso a objetos internos como `pedido.cliente.direccion.pais.codigoIso`. Cada salto en la cadena multiplica el acoplamiento estructural.

### 3.3 Cohesión

La cohesión también tiene grados: funcional (lo mejor: todo el módulo hace una cosa), secuencial, comunicacional, lógica y casual (lo peor: componentes sin relación en el mismo lugar). Un módulo `utils` que crece con funciones inconexas es el ejemplo típico de cohesión casual.

La baja cohesión tiene una consecuencia estructural: obliga a los consumidores a conocer detalles que no les importan, lo que eleva indirectamente el acoplamiento, porque el consumidor termina dependiendo de esa implementación concreta.

### 3.4 Separación de capas

Separar presentación, aplicación, dominio e infraestructura reduce el acoplamiento porque cada capa conoce solo las abstracciones de las capas interiores. La dirección de dependencias importa: el dominio no debe conocer el framework web ni el ORM.

```typescript
// Acoplamiento excesivo: el dominio depende del ORM
class Pedido {
  async guardar() {
    await db.query('INSERT INTO pedidos ...');
  }
}

// Bajo acoplamiento: el dominio solo sabe de su puerto
class Pedido {
  // lógica pura de negocio
}
interface RepositorioPedidos {
  guardar(pedido: Pedido): Promise<void>;
}
```

### 3.5 Medir el acoplamiento

Herramientas como las métricas de Robert Martin —acoplamiento aferente ($C_a$, módulos que dependen de este), acoplamiento eferente ($C_e$, módulos de los que este depende) e **inestabilidad** ($I = C_e / (C_a + C_e)$, de `0` máxima estabilidad a `1` máxima inestabilidad)— o el análisis estático de los IDE permiten detectar paquetes con demasiadas dependencias salientes. El dato no es un absoluto: sirve para iniciar una conversación sobre el diseño. La señal más determinante suele ser la **dirección de las dependencias**: mientras los detalles inestables dependan de abstracciones estables del dominio y nunca a la inversa, el diseño está bien orientado. Cambiar esa dirección siempre es una mejora; reducir el número de importaciones sin corregir la dirección no lo es.

### Ideas clave

- Se busca bajo acoplamiento entre módulos y alta cohesión interna.
- El acoplamiento por datos o por control es preferible al acoplamiento por contenido o común.
- La dirección de las dependencias (hacia el dominio) es más importante que su número absoluto.

### Autoevaluación rápida

1. ¿Por qué pasar un objeto de dominio completo a un servicio de presentación puede aumentar el acoplamiento y cómo se corrige?
2. Enumere un síntoma observable de baja cohesión en un módulo.

## 4. Programación orientada a tipos y diseño por contrato

Los sistemas de tipos de los lenguajes modernos no solo previenen errores de ejecución: son una herramienta de diseño. Un tipo comunica invariantes y fronteras; si está bien modelado, elimina estados imposibles en lugar de añadir condicionales que los comprueban.

> **Por qué importa:** Desplazar la detección de errores desde producción hacia el momento de compilación reduce drásticamente los fallos silenciosos y convierte los contratos del dominio en documentación verificable.

### 4.1 Tipos como documentación ejecutable

TypeScript, Go, Rust, Kotlin o C# avanzan hacia sistemas de tipos cada vez más expresivos. En TypeScript conviene activar `strict` (incluyendo `noUncheckedIndexedAccess` para accesos seguros a diccionarios y arreglos) y usar el tipo de unión con discriminante para estados finitos, apoyándose en la verificación de exhaustividad con `never`:

```typescript
type EstadoSolicitud =
  | { tipo: 'borrador' }
  | { tipo: 'enviada'; fecha: Date }
  | { tipo: 'aprobada'; aprobadaPor: string; fecha: Date }
  | { tipo: 'rechazada'; motivo: string };

function asegurarExhaustividad(valor: never): never {
  throw new Error(`Estado no contemplado: ${JSON.stringify(valor)}`);
}

function resumen(estado: EstadoSolicitud): string {
  switch (estado.tipo) {
    case 'borrador':
      return 'Borrador sin enviar';
    case 'enviada':
      return `Enviada el ${estado.fecha.toLocaleDateString('es-ES')}`;
    case 'aprobada':
      return `Aprobada por ${estado.aprobadaPor}`;
    case 'rechazada':
      return `Rechazada: ${estado.motivo}`;
    default:
      return asegurarExhaustividad(estado);
  }
}
```

El compilador obliga a cubrir todos los casos: si mañana se añade `'cancelada'`, `resumen` deja de compilar hasta actualizarse. Eso es feedback de diseño, no burocracia.

El coste de mantener un estado no tipado es el costo de corrección: cada descripción incorrecta en tiempo de ejecución puede romper un consumidor que asume un valor que el compilador no pudo verificar (Meyer, 1997).

### 4.2 `unknown` frente a `any` y validación en las fronteras

La regla práctica: **los datos externos entran como `unknown` y se analizan (parsean) antes de usar**. El tipo `any` desactiva el chequeo y contamina todo lo que toca. Las fronteras son entradas del usuario, respuestas HTTP, variables de entorno, archivos y almacenamiento local.

```typescript
import { z } from 'zod';

const PedidoSchema = z.object({
  id: z.string().uuid(),
  total: z.number().positive(),
  moneda: z.enum(['USD', 'EUR', 'ARS']),
});

export type Pedido = z.infer<typeof PedidoSchema>;

export function parsearPedido(entrada: unknown): Pedido {
  return PedidoSchema.parse(entrada); // lanza si no cumple
}
```

El patrón **parse, don't validate** evita que un boolean de validación se pierda y el objeto siga circulando sin tipar.

### 4.3 Diseño por contrato

El diseño por contrato de Bertrand Meyer propone que cada método tenga:

- **Precondiciones:** obligaciones del cliente.
- **Postcondiciones:** garantías del proveedor.
- **Invariantes:** propiedades que siempre se cumplen.

En lenguajes sin aserciones integradas, el contrato se expresa mediante tipos, validaciones en fronteras y documentación. En un lenguaje con `satisfies` o aserciones (`assert`), las precondiciones se pueden comprobar al inicio del método y documentar con `@throws`. La idea es que el contrato sea explícito en lugar de conocido solo por el autor.

### 4.4 Tipos ricos frente a tipos primitivos

Sustituir primitivos por tipos con significado (`UserId` en lugar de `string`) evita la llamada *obsesión por primitivos* (*primitive obsession*), reduce el intercambio accidental de argumentos y documenta el dominio. En TypeScript se emula con *branded types* sin coste en tiempo de ejecución; en Go se usan tipos definidos (`type UserID string`), y en SQL, dominios. No siempre merece la pena introducirlos en cada campo; sí en identificadores, monedas y unidades que circulan por múltiples capas.

```typescript
type Brand<T, Marca extends string> = T & { readonly __brand: Marca };
type PedidoId = Brand<string, 'PedidoId'>;
type ClienteId = Brand<string, 'ClienteId'>;

function buscarPedidoDeCliente(pedidoId: PedidoId, clienteId: ClienteId) {
  return { pedidoId, clienteId };
}
// El compilador impide intercambiar el orden de ambos identificadores.
```

El estudio detallado de los sistemas de tipos y del paradigma funcional se desarrolla en [[libro:02-lenguajes#sistema-de-tipos]].

### Ideas clave

- El sistema de tipos es una herramienta de diseño: modela estados imposibles como no representables.
- Las fronteras de la aplicación se validan en profundidad; dentro, los datos tienen tipos confiables.
- El diseño por contrato hace explícitas precondiciones, postcondiciones e invariantes.

### Autoevaluación rápida

1. Reescriba una estructura con campos opcionales (`aprobadaPor?`, `rechazadaPor?`) como una unión discriminada.
2. ¿Qué riesgo tiene usar `as` o `any` para convertir una respuesta HTTP?

## 5. Inmutabilidad y programación funcional

La programación funcional ha dejado de ser una curiosidad académica: sus ideas (funciones puras, inmutabilidad, composición) están en el centro de herramientas que se usan a diario, desde React hasta las bases de datos inmutables y la sincronización de estado remoto.

> **Por qué importa:** Separar las reglas puras de los efectos secundarios reduce la superficie de fallos por estado compartido y permite probar la lógica crítica de negocio sin levantar bases de datos ni servidores.

### 5.1 Funciones puras y efectos

Una función es **pura** si su salida depende solo de sus entradas y no produce efectos observables fuera de sí misma (transparencia referencial). Las funciones puras son fáciles de razonar, de probar y de cachear. El resto del sistema —leer de una base de datos, escribir en un archivo, obtener la hora, generar un UUID— son efectos secundarios. La arquitectura recomendada es el **núcleo funcional con capa imperativa**: la lógica de decisión es pura y los efectos se concentran en adaptadores en los bordes. Esta separación entre lo puro y lo impuro define el punto de entrada de cada caso de uso: el adaptador impuro reúne las entradas desde la red o la base de datos, invoca al núcleo puro y persiste el resultado.

```typescript
// Pura: dado el mismo pedido, siempre la misma respuesta
function aplicarDescuento(pedido: Pedido, porcentaje: number): Pedido {
  return {
    ...pedido,
    total: redondear(pedido.total * (1 - porcentaje / 100)),
  };
}

// Impura: depende del reloj y de un servicio
async function confirmarPedido(id: string) {
  const pedido = await repositorio.buscar(id);
  const actualizado = aplicarDescuento(pedido, 10);
  await repositorio.guardar(actualizado);
}
```

### 5.2 Inmutabilidad en la práctica

Mutación significa que dos partes del sistema pueden observar valores distintos del mismo objeto en momentos inesperados. Las estructuras inmutables eliminan esa clase de errores de concurrencia y de re-renderizado. En JavaScript/TypeScript se usan spreads, `map/filter/reduce` y librerías como Immer o Immutable.js cuando la estructura es grande.

```typescript
// Mal: .sort() muta el arreglo original compartido
const ordenInPlace = tareas.sort((a, b) => b.prioridad - a.prioridad);

// Bien: copia superficial (o toSorted() en ES2023+) sin mutar la entrada
const listaOrdenada = [...tareas].sort((a, b) => b.prioridad - a.prioridad);
```

El patrón de actualización inmutable permite comparar versiones de una colección por referencia en O(1) sin alterar el estado observable por otros componentes, algo esencial en interfaces reactivas y entornos concurrentes.

### 5.3 Composición

Las funciones puras se componen mediante tuberías declarativas (`pipe` o encadenamiento de `map`/`filter`/`reduce`). La composición sobre la herencia es también un principio de diseño de componentes y servicios: construir comportamiento complejo encadenando piezas pequeñas y enfocadas resulta mucho más flexible que mantener jerarquías rígidas de clases.

```typescript
const calcularTotalFacturable = (items: readonly Item[]): number =>
  items
    .filter((item) => item.activo)
    .map((item) => item.precio * item.cantidad)
    .reduce((acum, subtotal) => acum + subtotal, 0);
```

### 5.4 Cuándo la mutación es adecuada

La inmutabilidad no es gratuita: copiar estructuras grandes consume memoria y tiempo. En bucles de procesamiento con millones de iteraciones, en renderizado de gráficos o en estructuras de datos de bajo nivel, la mutación controlada y local es la opción correcta. La inmutabilidad es una **primera opción razonable**, no un dogma; lo importante es que la mutación esté encapsulada y no sorprenda a quien lee.

### Ideas clave

- Las funciones puras son la base de la testabilidad y del razonamiento local.
- «Núcleo funcional, capa imperativa» separa las decisiones de los efectos.
- La inmutabilidad previene bugs de estado compartido; en situaciones de rendimiento extremo puede reservarse la mutación local.

### Autoevaluación rápida

1. Identifique si una función que lee `new Date()` es pura y cómo hacerla pura.
2. ¿Qué problema concreto previene clonar una colección antes de ordenarla?

## 6. Manejo de errores

Los errores son parte normal de cualquier sistema real: la red falla, el usuario introduce datos inválidos, un servicio externo responde tarde. El manejo de errores no es una tarea defensiva de última hora, sino una parte del diseño que determina la fiabilidad y la capacidad de diagnóstico.

> **Por qué importa:** Tratar todos los fallos por igual —ocultando excepciones o devolviendo `null` sin contexto— convierte incidentes simples en horas de depuración a ciegas en producción.

### 6.1 Taxonomía: errores operativos y errores de programación

- **Errores esperables (operativos):** validación de entrada, falta de permisos, recurso no encontrado, timeout de red. Forman parte del flujo normal y deben devolverse al usuario o tratarse de forma prevista.
- **Errores de programación (bugs):** accesos a `null` no esperados, invariantes rotas. No deberían reinterpretarse como errores de negocio; conviene que fallen rápido y con abundante contexto.

Mezclar ambos conduce a código que captura bugs como si fueran incidencias del usuario y a servicios que ocultan fallos graves.

### 6.2 Excepciones frente a tipos Result

En lenguajes con excepciones (TypeScript/Java/C#), estas son adecuadas para lo excepcional o para propagar errores a una capa que sepa manejarlos. Los tipos `Result<T, E>` o uniones etiquetadas hacen explícito en la firma que una operación puede fallar y obligan al consumidor a decidir. Ninguna de las dos aproximaciones es universal: lo importante es la consistencia. En un mismo módulo no se mezcla el patrón de éxito con el patrón de fallo.

```typescript
type Resultado<T, E> =
  | { ok: true; valor: T }
  | { ok: false; error: E };

function dividir(a: number, b: number): Resultado<number, string> {
  if (b === 0) return { ok: false, error: 'División por cero' };
  return { ok: true, valor: a / b };
}
```

La elección entre excepciones y tipos `Result` es una decisión de diseño a nivel de módulo: en un módulo que maneja errores operativos (validación, timeout, recurso no encontrado) conviene tipar el error en la firma; en un módulo de tipos de dominio puros, donde el fallo es un resultado esperado de la operación, un `Result` obliga al consumidor a decidir (Meyer, 1997).

| Aspecto | Excepciones | Tipos `Result<T, E>` |
|---------|--------------|----------------------|
| Cuándo se usa | Errores inesperados y fallos de infraestructura | Operaciones que pueden fallar de forma esperada en el dominio |
| Firma | Implícita (el tipo de retorno no refleja los fallos lanzados) | Explícita (`Resultado<T, E>`) |
| Propagación | Se puede omitir en capas superiores | El consumidor debe comprobar el resultado |
| Diagnóstico | La pila de llamadas conserva el origen | El error viaja como valor tipado en el resultado |

### 6.3 Antipatrones de manejo de errores

| Antipatrón | Por qué es dañino | Alternativa |
|-----------|-------------------|-------------|
| `catch {}` vacío | Oculta el fallo y deja estados inconsistentes | Propagar o manejar explícitamente |
| `catch (e) { log(e); throw e; }` | Duplica el registro en cada capa | Propagar sin registrar o registrar una vez en el borde |
| Lanzar texto crudo | Pierde tipo y contexto | Errores tipados con `cause` |
| Devolver `null` ante todo | El cliente olvida comprobar | Tipo Result o excepción documentada |
| Capturar `Error` genérico | Oculta errores de programación | Capturar casos específicos |

### 6.4 Propagación, supresión y degradación elegante

Al envolver un error de bajo nivel, hay que conservar el original: `new Error('No se pudo guardar el pedido', { cause: original })`. La cadena de causas permite reconstruir el recorrido en el visor de trazas. En el borde del sistema (HTTP, cola de tareas, CLI) hay un **manejador centralizado** que traduce errores de dominio a códigos de protocolo (por ejemplo, `404` o `409`) y registra la traza sin filtrar detalles internos al cliente.

Suprimir un error (capturarlo sin propagarlo) solo es válido cuando existe una política explícita de **degradación elegante** (*graceful degradation*) para una dependencia no crítica —por ejemplo, si falla el servicio de recomendaciones, se omite ese bloque y se registra una advertencia sin abortar el checkout—. Silenciar fallos en operaciones críticas corrompe invariantes.

### Ideas clave

- Distinguir errores operativos de bugs evita tratar los segundos como si fueran previstos.
- El manejo debe ser consistente en todo el módulo y centralizarse en los bordes.
- Conservar la causa original y no registrar en cada capa son prácticas de diagnóstico.

### Autoevaluación rápida

1. ¿Por qué `catch (e) { log(e); throw e; }` en tres capas produce tres entradas para un mismo fallo?
2. Proponga cómo devolvería el error «pedido no encontrado» en una API REST y en un servicio interno.

## 7. Logging estructurado y observabilidad

En sistemas distribuidos, un fallo rara vez se explica con una línea de consola. La observabilidad es la capacidad de responder preguntas sobre el estado interno del sistema a partir de sus salidas. Se apoya en tres pilares: **logs**, **métricas** y **trazas**.

> **Por qué importa:** Sin telemetría correlacionada desde el diseño, diagnosticar una caída intermitente en producción exige reproducirla a ciegas, multiplicando el tiempo medio de recuperación (MTTR).

### 7.1 Logs estructurados

Un log estructurado es un evento en formato parseable, normalmente JSON, con campos estables. En lugar de `console.log('fallo pedido ' + id)`, se emite `{ nivel: 'error', evento: 'pedido.save', pedidoId, error: { nombre, mensaje } }`. Los campos permiten filtrar y correlacionar; el mensaje queda como texto para humanos.

| Nivel | Uso | Ejemplo |
|-------|-----|---------|
| `debug` | Detalle de desarrollo; apagado en producción | Valores intermedios de cálculo |
| `info` | Hechos relevantes del flujo normal | Pedido creado, usuario autenticado |
| `warn` | Situación anómala recuperable | Reintento de pago, límite cercano |
| `error` | Fallo que requiere atención o afecta a una petición | Excepción no controlada, dependencia caída |

Regla de oro: **nunca registrar secretos ni datos personales** (contraseñas, tokens, números completos de tarjeta, documentos de identidad). Se usan máscaras o seudonimización.

La regla de oro también aplica a la correlación: ningún campo de log debe contener un valor que permita identificar a una persona por sí sola; se usan pseudónimos o identificadores internos estables.

### 7.2 Correlación y trazabilidad

En una petición que atraviesa API, base de datos y un servicio externo, hace falta un `requestId` o `traceId` que viaje por todos los componentes mediante el estándar **W3C Trace Context** (cabecera `traceparent`). OpenTelemetry es el estándar abierto para generarlo, propagarlo entre procesos y exportar la traza completa con la duración de cada tramo (*span*).

```typescript
// Ilustración con OpenTelemetry Node
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('checkout');

async function procesarPedido(id: string) {
  return tracer.startActiveSpan('procesar-pedido', async (span) => {
    try {
      span.setAttribute('pedido.id', id);
      return await flujoDeNegocio(id);
    } catch (error) {
      span.recordException(error as Error);
      span.setStatus({ code: 2, message: 'error' });
      throw error;
    } finally {
      span.end();
    }
  });
}
```

### 7.3 Métricas y señales de servicio

Las métricas responden «cómo está el sistema» sin inspeccionar peticiones individuales a partir de las **cuatro señales doradas** definidas por Google SRE: **latencia** (por ejemplo, percentiles p50, p95, p99), **tráfico** (peticiones por segundo), **tasa de errores** y **saturación** (uso de CPU, memoria o colas). Se expresan con la taxonomía de fiabilidad: **SLI** (indicador medido), **SLO** (objetivo interno, por ejemplo p95 < 300 ms), **SLA** (compromiso contractual) y **presupuesto de error**.

La instrumentación debe responder preguntas de negocio, no solo de infraestructura: cuántos pedidos se confirman, cuántos fallan por pasarela y qué percentil de latencia tiene el usuario final.

Cada SLI necesita un SLO y, salvo compromiso contractual, un presupuesto de error; sin esos objetivos la observabilidad se queda en datos sin decisión.

### 7.4 Diseño para la observabilidad

Observar no es añadir logs al final: los puntos de emisión deben diseñarse con el flujo. Toda operación externa debe tener timeout, los errores deben clasificarse y correlacionarse, y las decisiones de negocio importantes deben emitir un evento con su resultado (aceptado, rechazado, reintentado).

La instrumentación completa de trazas distribuidas, métricas y alertas en producción se aborda en [[libro:10-devops#observabilidad]].

Diseñar la instrumentación antes de que el primer incidente ocurra es la práctica recomendada; un sistema sin puntos de emisión bien definidos necesita reingeniería retroactiva.

### Ideas clave

- Logs estructurados y correlacionados por solicitud permiten investigar incidentes.
- OpenTelemetry unifica trazas, métricas y logs en un modelo abierto.
- Nunca se registran secretos ni datos personales.
- SLI, SLO y presupuesto de error traducen la fiabilidad en objetivos medibles.

### Autoevaluación rápida

1. Escriba un log estructurado de error para un fallo de pago que incluya contexto sin datos sensibles.
2. ¿Qué diferencia hay entre un log y una métrica, y cuándo se usa cada uno?

## 8. Patrones arquitectónicos de código: capas, hexagonal y modular

Las decisiones arquitectónicas se materializan en la forma en que se organiza el código. Esta sección estudia tres organizaciones muy extendidas y el criterio para elegir entre monolito y microservicios.

> **Por qué importa:** Elegir una arquitectura distribuida antes de necesitarla multiplica la complejidad operativa; elegir una estructura sin límites claros convierte el monolito en una «gran bola de barro».

### 8.1 Arquitectura en capas

La organización clásica separa presentación, lógica de negocio y acceso a datos. Cada capa usa solo la inmediatamente inferior. Es simple de explicar y adecuada para aplicaciones pequeñas; su riesgo es la dependencia descendente del dominio hacia la infraestructura.

La simplicidad de esta organización radica en que cada capa tiene una única responsabilidad de acceso a datos, y el dominio no conoce la infraestructura. El riesgo aparece cuando el dominio necesita usar un detalle de infraestructura y termina importándolo directamente.

### 8.2 Arquitectura hexagonal (puertos y adaptadores)

Propuesta por Alistair Cockburn, invierte esa dependencia: el núcleo de la aplicación define **puertos** (interfaces) y el mundo exterior se conecta mediante **adaptadores** (HTTP, base de datos, cola de mensajes, reloj).

```typescript
// Puerto definido por la aplicación
interface GeneradorFacturas {
  emitir(pedidoId: string): Promise<Factura>;
}

// Adaptador de infraestructura
class GeneradorFacturasHttp implements GeneradorFacturas {
  constructor(private readonly cliente: HttpClient) {}
  async emitir(pedidoId: string) {
    return this.cliente.post('/facturas', { pedidoId });
  }
}

// Caso de uso: depende solo de la interfaz
class CasoUsoFacturar {
  constructor(private readonly generador: GeneradorFacturas) {}
  async ejecutar(pedidoId: string) {
    return this.generador.emitir(pedidoId);
  }
}
```

La prueba de fuego de una arquitectura hexagonal es poder cambiar de base de datos o de proveedor sin tocar el dominio, y poder probar los casos de uso con dobles en memoria. Modelos cercanos como **Onion Architecture** y **Clean Architecture** comparten exactamente la misma regla de dependencia hacia el núcleo del dominio; difieren sobre todo en cómo nombran los anillos internos.

Los patrones de diseño aplicados a estos principios y los criterios de comparación entre estilos arquitectónicos se amplían en [[libro:05-patrones-frontend#patrones-de-diseno]] y [[libro:04-arquitectura#estilos-arquitectonicos]].

### 8.3 Monolito modular frente a microservicios

No existe una respuesta universal. Los microservicios ofrecen despliegue independiente y propiedad por equipo, a cambio de complejidad operativa: red, latencia, consistencia distribuida, observabilidad, contratos entre servicios. Un **monolito modular** bien delimitado por contexto (módulos con interfaces públicas y dependencias explícitas) obtiene buena parte del aislamiento sin ese coste.

| Criterio | Monolito modular | Microservicios |
|----------|------------------|----------------|
| Tamaño de equipo | Hasta decenas de personas con disciplina | Varios equipos autónomos |
| Complejidad operativa | Baja o media | Alta (orquestación, red, trazas) |
| Despliegue independiente | No por módulo | Sí por servicio |
| Consistencia de datos | Transacciones locales | Sagas y consistencia eventual |
| Velocidad inicial | Alta | Baja |
| Coste de cambio de límites | Medio | Alto |

La regla contemporánea (2025-2026) es clara: **empezar con un monolito modular** y evaluar la extracción de servicios cuando existan una necesidad medida (escalado desigual, autonomía de equipos, ciclos de despliegue) y la madurez operativa suficiente. El patrón *strangler fig* permite migrar de forma incremental.

### 8.4 DDD táctico y lenguajes ubicuos

Un módulo bien delimitado (contexto acotado) se organiza alrededor de entidades (con identidad), objetos de valor (inmutables, por sus atributos), agregados (fronteras de consistencia transaccional) y repositorios (acceso a persistencia). El lenguaje ubicuo —nombres del negocio usados de forma consistente en el código y en las conversaciones— reduce la traducción mental entre dominio y software.

El lenguaje ubicuo no es un estilo de redacción: es una restricción de nombrado que hace que el código y el lenguaje de dominio coincidan, lo que reduce la ambigüedad en las conversaciones del equipo.

### Ideas clave

- La arquitectura hexagonal invierte la dependencia: el dominio define puertos y la infraestructura los implementa.
- Monolito modular y microservicios son opciones con costes distintos; se elige con criterios de equipo, dominio y madurez operativa.
- DDD táctico ayuda a delimitar módulos con fronteras claras y nombres del negocio.

### Autoevaluación rápida

1. ¿Qué es un puerto en arquitectura hexagonal y qué es un adaptador?
2. Enuncie dos condiciones que justificarían extraer un módulo de un monolito modular.

## 9. Arquitectura orientada a eventos y garantías de entrega

Cuando los sistemas crecen en integraciones y flujos asíncronos, la comunicación por eventos permite desacoplar productores y consumidores. Conviene dominar sus garantías de entrega y sus modos de coordinación para no perder mensajes ni duplicar efectos secundarios.

> **Por qué importa:** Los sistemas asíncronos desacoplan disponibilidad y escalado, pero introducen duplicados, desorden y fallos parciales; dominarlos evita pérdidas silenciosas de datos.

### 9.1 Eventos, comandos y mensajes

Un **comando** expresa una intención («confirmar pedido») y suele tener un solo procesador; un **evento** expresa un hecho ya ocurrido («pedido confirmado») y puede tener varios suscriptores. Los eventos son inmutables y su nombre está en pasado. Un sistema **event-driven** desacopla productores y consumidores mediante un bus o broker (RabbitMQ, Kafka, SNS/SQS, Redis Streams).

El desacoplamiento no elimina la coordinación: los productores publican eventos ya concretados y los consumidores deciden por sí mismos qué hacer con ellos. En flujos compuestos de varios pasos conviene distinguir entre **coreografía** (cada servicio reacciona a eventos de forma autónoma, bajo acoplamiento pero difícil de trazar globalmente) y **orquestación** (un coordinador central dirige el flujo mediante comandos, más fácil de auditar). Además, cuando el orden importa, se utiliza una **clave de partición** (por ejemplo, `pedidoId`) para garantizar entrega ordenada dentro de una misma partición.

### 9.2 Garantías de entrega, idempotencia y outbox

La mayoría de los brokers ofrecen entrega **al menos una vez** (*at-least-once*): un consumidor debe estar preparado para recibir el mismo mensaje más de una vez. La solución es la **idempotencia** (por ejemplo, registrar el `messageId` ya procesado o diseñar la operación para que repetirla no cambie el resultado) y, cuando se requiere exactamente una vez efectiva, implementarla sobre la base de una clave de idempotencia.

El **patrón outbox** resuelve el problema clásico «se guardó en la base de datos pero falló la publicación del evento»: la transacción local guarda el estado de negocio y un registro pendiente en una tabla `outbox` dentro de la **misma base de datos**; un trabajador asíncrono (o *Change Data Capture* como Debezium) lee el `outbox` y publica el mensaje hacia el broker de forma segura.

```typescript
interface EventoDominio<T> {
  id: string;
  tipo: string;
  schemaVersion: number;
  ocurridoEn: string;
  payload: T;
}

async function procesarConIdempotencia<T>(
  evento: EventoDominio<T>,
  registro: { yaProcesado(id: string): Promise<boolean>; marcar(id: string): Promise<void> },
  manejar: (payload: T) => Promise<void>,
): Promise<void> {
  if (await registro.yaProcesado(evento.id)) return;
  await manejar(evento.payload);
  await registro.marcar(evento.id);
}
```

| Garantía de entrega | Comportamiento | Efecto ante fallo de red | Estrategia necesaria en consumidor |
|---------------------|----------------|--------------------------|------------------------------------|
| *At-most-once* | Envía y olvida sin reintentar | Pérdida posible de mensajes | Aceptar pérdidas (métricas no críticas) |
| *At-least-once* | Reintenta hasta recibir ACK | Posibles entregas duplicadas | Consumidor idempotente |
| *Exactly-once* (efectivo) | Resultado único de negocio | Se logra sobre *at-least-once* | Idempotencia atómica + Transactional Outbox |

### 9.3 Errores, reintentos y dead-letter queues

Los consumidores deben reintentar fallos transitorios con **backoff exponencial y jitter**, limitar los reintentos y enviar los fallos persistentes a una **dead-letter queue (DLQ)** para análisis y reprocesamiento controlado. Los timeouts deben ser explícitos en toda llamada entre servicios, y los eventos deben versionarse (campo `schemaVersion`) para que los consumidores convivan con productores más nuevos sin romper la deserialización.

El *jitter* (variación aleatoria añadida al tiempo de espera) evita que todos los consumidores reintenten exactamente al mismo tiempo tras una caída transitoria (efecto *thundering herd*), reduciendo picos de congestión sobre el servicio afectado. Una DLQ sin alertas ni procedimiento operativo de inspección se convierte en un cementerio silencioso de datos perdidos, por lo que debe monitorizarse como métrica de primer nivel.

### Ideas clave

- Comandos y eventos se diferencian por su intención y por su semántica de suscripción.
- *At-least-once* exige idempotencia en el consumidor; el patrón outbox asegura coherencia entre base de datos y broker.
- Coreografía y orquestación equilibran acoplamiento frente a trazabilidad centralizada.

### Autoevaluación rápida

1. ¿Qué problema resuelve el patrón outbox y por qué una transacción ordinaria no basta?
2. ¿Cuándo conviene elegir orquestación frente a coreografía en un flujo de negocio?

## 10. CQRS y Event Sourcing

Cuando las cargas de lectura y escritura divergen en escala o requisitos de auditoría, los patrones CQRS y Event Sourcing ofrecen modelos especializados. Su coste estructural es alto, por lo que conviene entender exactamente cuándo justifican su complejidad.

> **Por qué importa:** Introducir CQRS o Event Sourcing en un dominio CRUD simple multiplica la infraestructura y la consistencia eventual sin retorno real; reservarlos para dominios con asimetría de lectura o auditoría estricta maximiza su valor.

### 10.1 CQRS: separación de lecturas y escrituras

CQRS (*Command Query Responsibility Segregation*) separa el modelo de escritura (validación de invariantes y comandos) del modelo de lectura (consultas optimizadas para la interfaz). No es obligatorio usar dos bases de datos físicas: puede comenzar como dos módulos o conjuntos de funciones distintos sobre la misma base relacional (por ejemplo, escrituras transaccionales sobre tablas normalizadas y lecturas sobre vistas materializadas o consultas `SELECT` directas sin ORM).

Cuando las lecturas son órdenes de magnitud más frecuentes o requieren agregaciones costosas que bloquearían las escrituras, se proyectan vistas de lectura desnormalizadas (en PostgreSQL, Elasticsearch o Redis) que se actualizan de forma asíncrona a partir de eventos. Esto introduce **consistencia eventual** entre el momento en que se acepta un comando y el instante en que la vista de lectura refleja el cambio, un compromiso que la interfaz de usuario debe contemplar explícitamente.

### 10.2 Event Sourcing y proyecciones

En Event Sourcing el estado actual no se almacena sobrescribiendo filas, sino derivándolo de un **registro append-only de eventos** inmutables (*Event Store*). Cada cambio de estado válido emite un nuevo hecho histórico. Esto permite auditar la historia completa sin tablas de *logs* paralelas, reconstruir el estado en cualquier instante pasado (*time travel*), depurar incidentes reproduciendo eventos reales y proyectar vistas analíticas nuevas meses después sin perder información histórica.

```typescript
type EventoCuenta =
  | { tipo: 'CuentaAbierta'; saldoInicial: number }
  | { tipo: 'DepositoRealizado'; monto: number }
  | { tipo: 'RetiroRealizado'; monto: number };

function proyectarSaldo(eventos: readonly EventoCuenta[]): number {
  return eventos.reduce((saldo, ev) => {
    if (ev.tipo === 'CuentaAbierta') return ev.saldoInicial;
    if (ev.tipo === 'DepositoRealizado') return saldo + ev.monto;
    return saldo - ev.monto;
  }, 0);
}
```

### 10.3 Costes operativos: snapshots, versionado y comparación

El coste de Event Sourcing es significativo: consistencia eventual en las proyecciones, necesidad de **snapshots** periódicos cuando una entidad acumula miles de eventos para no ralentizar su reconstrucción, y estrategias de **versionado / upcasting** de eventos antiguos cuando el esquema del dominio evoluciona (ya que los eventos pasados son inmutables y nunca se editan en sitio). Por eso está indicado en dominios con trazabilidad y auditoría críticas (finanzas, contabilidad, inventario regulado, cumplimiento), no como arquitectura por defecto.

| Enfoque | Modelo de almacenamiento | Auditabilidad nativa | Complejidad operativa | Caso de uso ideal |
|---------|--------------------------|----------------------|-----------------------|-------------------|
| CRUD tradicional | Estado actual sobrescrito | Baja (requiere tablas de auditoría) | Baja | Aplicaciones de gestión estándar |
| CQRS ligero | Misma BD, modelos separados | Media | Baja-Media | Lecturas complejas sin acoplar dominio |
| CQRS + Event Sourcing | *Event Store* append-only + proyecciones | Total (*time travel*) | Alta (*snapshots*, *upcasting*) | Finanzas, contabilidad, sistemas regulados |

### Ideas clave

- CQRS puede aplicarse de forma ligera dentro de una misma base antes de separar almacenes físicos.
- Event Sourcing guarda hechos inmutables en modo *append-only* y reconstruye el estado mediante proyecciones.
- Snapshots y versionado de eventos son obligatorios en sistemas duraderos, elevando el coste operativo.

### Autoevaluación rápida

1. Explique un caso donde CQRS tiene sentido sin necesidad de Event Sourcing.
2. ¿Por qué el versionado de eventos es más delicado en Event Sourcing que una migración de columnas en una tabla CRUD?

## 11. Documentación técnica: ADR, C4 y documentación viva

El código no se documenta por cortesía, sino para permitir que otras personas (o el mismo equipo dentro de seis meses) tomen decisiones informadas. La documentación útil es breve, está cerca del trabajo y se actualiza con él.

> **Por qué importa:** El conocimiento que vive solo en la memoria del equipo desaparece con la rotación; documentar decisiones y contratos reduce drásticamente el coste de incorporación y evita repetir errores ya resueltos.

### 11.1 ADR: registros de decisiones de arquitectura

Un **ADR** (*Architecture Decision Record*) documenta una decisión de arquitectura en el momento en que se toma. Formato clásico:

| Sección | Contenido |
|---------|-----------|
| Título | Decisión en una frase (ADR-005: usar Vercel KV para progreso) |
| Estado | Propuesto, aceptado, deprecado, reemplazado |
| Contexto | Fuerzas, restricciones y problema |
| Decisión | Lo elegido y por qué |
| Consecuencias | Lo que mejora, lo que empeora, lo que habrá que revisar |
| Alternativas | Opciones descartadas y motivo |

Los ADR viven versionados en el repositorio (`docs/adr/`), numerados e inmutables: si cambia la decisión, se crea un ADR nuevo que reemplaza al anterior. Este repositorio usa el formato en `issues/README.md` y en los issues de la fase 0.

La inmutabilidad del registro es deliberada: las decisiones ya tomadas no se reescriben; una decisión nueva documenta el cambio de criterio.

### 11.2 El modelo C4

C4 propone cuatro niveles de diagramas, cada uno con una audiencia distinta:

1. **Contexto:** el sistema y sus usuarios y sistemas externos.
2. **Contenedores:** aplicaciones, APIs, bases de datos, colas.
3. **Componentes:** piezas dentro de un contenedor.
4. **Código:** clases o módulos (opcional, suele generarse o derivarse).

Los diagramas C4 se pueden escribir como código (Structurizr, Mermaid, PlantUML), lo que permite versionarlos y revisarlos en el mismo PR que el cambio arquitectónico.

El modelo C4 separa el diagrama por audiencia: el diagrama de contexto sirve a los stakeholders, el de contenedores al equipo de despliegue y el de componentes al equipo de desarrollo.

```mermaid
flowchart LR
  U[Usuario] --> W[Biblioteca web]
  W --> A[API /api]
  A --> K[(Vercel KV)]
  W --> C[Libros Markdown]
```

### 11.3 README, contratos vivos y changelog

Un README eficaz responde: qué es el proyecto, cómo se ejecuta, cómo se despliega, dónde están las decisiones y las guías. El **changelog** (Keep a Changelog o Conventional Commits) registra cambios relevantes para consumidores. La documentación «viva» evita duplicar información: una sola fuente de verdad —el código, los esquemas **OpenAPI** o **AsyncAPI**— y generación automática o enlaces en lugar de copias manuales que envejecen.

### 11.4 Documentación continua y revisión asistida (2025–2026)

Documentar no es un evento final: cada PR puede actualizar el README, añadir un ADR o ajustar un diagrama si el cambio lo amerita. La regla «si no se entiende sin una reunión, se documenta» ahorra semanas de fricción. En los flujos modernos de 2025–2026, los asistentes de **IA integrados en la revisión de código** ayudan a detectar desajustes entre código, contratos y documentación o proponer casos borde en pull requests, pero el criterio arquitectónico y la aprobación final siguen siendo responsabilidad del equipo revisor (ver [[libro:14-metodologias#revision-de-codigo]]).

### Referencias

- Martin, R. C. — *Clean Code* (2008).
- Liskov, B. — "Data Abstraction and Hierarchy" (1987).
- Hunt, A. & Thomas, D. — *The Pragmatic Programmer* (1999; 2.ª ed. 2019).
- Beck, K. — *Test-Driven Development: By Example* (2002).
- Gamma, E., Helm, R., Johnson, R. & Vlissides, J. — *Design Patterns* (1994).
- Meyer, B. — *Object-Oriented Software Construction* (2.ª ed., 1997).
- Cockburn, A. — *Hexagonal Architecture* (2005).
- Evans, E. — *Domain-Driven Design* (2003).
- Martin, R. C. — *Clean Architecture* (2017).
- Fowler, M. — *Refactoring: Improving the Design of Existing Code* (1999; 2.ª ed. 2018).
- Spolsky, J. — "The Law of Leaky Abstractions" (2002).
- Metz, S. — "The Wrong Abstraction" (2016).
- Ousterhout, J. — *A Philosophy of Software Design* (2018).
- Newman, S. — *Building Microservices* (2015; 2.ª ed. 2021).
- Nygard, M. — "Documenting Architecture Decisions" (2011).
- Brown, S. — *The C4 Model for Visualising Software Architecture* (2011).
- Beyer, B., Jones, C., Petoff, J. & Murphy, N. R. — *Site Reliability Engineering* (Google, 2016).

### Ideas clave

- Un ADR fija contexto, decisión, consecuencias y alternativas; las decisiones posteriores lo reemplazan sin borrar historia.
- El modelo C4 cubre contexto, contenedores, componentes y código según audiencia.
- La documentación debe ser versionada, cercana al código y revisada como parte del cambio.

### Autoevaluación rápida

1. Redacte un ADR de una decisión de su proyecto actual en cinco líneas.
2. ¿Cuál es la diferencia entre un diagrama de contexto y uno de contenedores en C4?
