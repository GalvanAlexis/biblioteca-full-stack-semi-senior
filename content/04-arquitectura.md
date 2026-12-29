---
bookId: 04-arquitectura
number: 4
title: Arquitectura de Software
subtitle: Patrones GoF y de aplicación, DDD táctico, sistemas distribuidos y mensajería
estimatedMinutes: 135
---

# Arquitectura de Software

La arquitectura de software abarca las decisiones estructurales que resultan costosas de cambiar una vez que el sistema está en producción: los límites entre módulos, el flujo de dependencias, la estrategia de persistencia, la comunicación entre procesos y la tolerancia a fallos. Mientras el código limpio optimiza la legibilidad local de una función o clase, la arquitectura gobierna la capacidad del sistema completo para evolucionar sin colapsar bajo su propio peso.

Este cuarto volumen recorre los niveles táctico y estratégico de la arquitectura moderna: desde los patrones clásicos del *Gang of Four* (GoF) y los patrones de aplicación empresarial (Repository, Unit of Work, Service Layer, Inyección de Dependencias), hasta las fronteras de integración, el diseño guiado por el dominio (DDD táctico), la transición controlada de monolito modular a microservicios, la mensajería asíncrona con garantías de entrega y las tendencias arquitectónicas vigentes en 2025–2026.

Cada sección incluye bloques **Por qué importa**, ejemplos en TypeScript y ecosistemas de servidor actuales, tablas comparativas, **Ideas clave** y **Autoevaluación rápida**. El propósito no es aplicar patrones por inercia, sino desarrollar criterio para evaluar qué complejidad merece pagarse en cada contexto.

## 1. Fundamentos de la arquitectura de software y atributos de calidad

En ingeniería de software, la arquitectura no es un diagrama estático ni una preferencia estética por capas o microservicios; es el conjunto de **compromisos explícitos entre atributos de calidad** (también llamados requisitos no funcionales) que sostienen las capacidades de negocio. Como se introduce en [[libro:01-fundamentos#8-patrones-arquitectonicos-de-codigo-capas-hexagonal-y-modular]], separar el núcleo de negocio de los detalles de infraestructura protege la longevidad del sistema.

> **Por qué importa:** Ninguna arquitectura optimiza todos los atributos a la vez. Mejorar la consistencia estricta suele penalizar la latencia y disponibilidad; distribuir en exceso mejora el aislamiento de despliegue a costa de complejidad operativa.

### 1.1 Decisiones arquitectónicas y su reversibilidad

Una forma práctica de distinguir una decisión arquitectónica de un detalle de implementación es preguntar cuánto cuesta revertirla dentro de seis meses. Elegir una biblioteca de formateo de fechas es un detalle; elegir si dos módulos comparten base de datos o se comunican mediante eventos asíncronos es una decisión arquitectónica.

Para evitar la deriva arquitectónica (cuando el código real diverge de la arquitectura prevista), los equipos modernos emplean **fitness functions**: comprobaciones automatizadas en CI que validan invariantes estructurales, como prohibir que la capa de dominio importe módulos de HTTP o SQL, o verificar presupuestos de latencia y tamaño de *bundle*.

### 1.2 Atributos de calidad y compromisos habituales

| Atributo de calidad | Qué mide en producción | Mecanismo arquitectónico típico | Compromiso (*trade-off*) habitual |
|---------------------|------------------------|---------------------------------|-----------------------------------|
| Mantenibilidad | Coste y riesgo de modificar código | Modularidad, bajo acoplamiento, DI | Mayor indirección y número de archivos |
| Escalabilidad | Capacidad de absorber carga creciente | *Stateless* services, particionado, colas | Consistencia eventual y complejidad de red |
| Disponibilidad | Porcentaje de tiempo operativo | Redundancia, *circuit breakers*, réplicas | Mayor coste de infraestructura y sincronización |
| Latencia | Tiempo de respuesta por petición | Caché, *edge*, monolito en proceso | Riesgo de datos obsoletos (*stale reads*) |
| Consistencia | Validez simultánea de los datos | Transacciones ACID, bloqueos | Contención y menor rendimiento concurrente |

```typescript
// Ejemplo conceptual de frontera arquitectónica explícita mediante puertos
export interface RepositorioOrdenes {
  guardar(orden: Orden): Promise<void>;
  buscarPorId(id: string): Promise<Orden | null>;
}

// El caso de uso depende únicamente del contrato abstracto, nunca del ORM ni del driver SQL
export class ConfirmarOrden {
  constructor(private readonly repo: RepositorioOrdenes) {}

  async ejecutar(ordenId: string): Promise<void> {
    const orden = await this.repo.buscarPorId(ordenId);
    if (!orden) throw new Error(`Orden no encontrada: ${ordenId}`);
    orden.confirmar();
    await this.repo.guardar(orden);
  }
}
```

### Ideas clave

- La arquitectura trata sobre las decisiones estructurales difíciles de revertir y los límites entre componentes.
- Cada decisión intercambia unos atributos de calidad por otros; no existe una «mejor arquitectura» universal.
- Las *fitness functions* automatizan en CI la verificación de reglas arquitectónicas para evitar degradación silenciosa.

### Autoevaluación rápida

1. ¿Qué diferencia a una decisión arquitectónica de una decisión de implementación local?
2. Si un sistema de pagos prioriza consistencia estricta frente a disponibilidad parcial durante una partición de red, ¿qué compromiso asume ante una caída de conectividad entre nodos?

## 2. Patrones de diseño creacionales (GoF): Factory, Builder, Prototype y reservas al Singleton

Los patrones creacionales abstraen el proceso de instanciación de objetos para desacoplar al consumidor de cómo se construyen, configuran o componen las implementaciones concretas. Aunque el catálogo original del *Gang of Four* (1994) nació en C++ y Smalltalk, sus principios siguen vigentes en TypeScript, Java, C# y Go cuando se adaptan a lenguajes con funciones de primera clase.

> **Por qué importa:** Acoplar código de negocio directamente a operadores `new ClaseConcreta()` con dependencias de red o configuración fija dificulta el testing unitario y bloquea la sustitución de implementaciones.

### 2.1 Singleton y por qué usarlo con reservas

El patrón **Singleton** garantiza que una clase tenga una única instancia global accesible desde un punto estático. En la práctica moderna de backend y frontend, el Singleton clásico implementado con estado estático global se considera un **antipatrón** en la mayoría de los casos porque:

- Introduce estado global oculto que acopla módulos de forma invisible.
- Contamina pruebas unitarias ejecutadas en paralelo, ya que distintas pruebas comparten y mutan la misma instancia.
- Viola el principio de responsabilidad única (la clase gestiona su propia lógica y además su ciclo de vida).

La alternativa correcta en 2025–2026 consiste en crear una **única instancia controlada por el contenedor de Inyección de Dependencias** (alcance *singleton* en el *composition root*), donde la clase sigue recibiendo sus dependencias por constructor y desconoce que solo habrá una copia en memoria.

### 2.2 Factory Method, Abstract Factory, Builder y Prototype

- **Factory Method:** define una función o método creador que encapsula la lógica de decisión sobre qué subtipo o implementación devolver, evitando exponer constructores complejos o condicionales repetidos en los llamadores.
- **Abstract Factory:** agrupa fábricas relacionadas para crear familias enteras de objetos compatibles entre sí (por ejemplo, proveedores de almacenamiento `S3` vs. `GCS` junto con sus respectivos firmadores de URL y clientes).
- **Builder:** separa la construcción paso a paso de un objeto complejo o inmutable respecto a su representación final. Es muy valioso en TypeScript para construir consultas, configuraciones o *fixtures* de prueba con múltiples parámetros opcionales y validación al invocar `.build()`.
- **Prototype:** crea objetos nuevos clonando una instancia prototípica existente cuando inicializar desde cero es costoso (por ejemplo, plantillas de documentos o configuraciones base con `structuredClone`).

```typescript
interface Notificacion {
  readonly destinatario: string;
  readonly asunto: string;
  readonly cuerpo: string;
  readonly prioridad: 'alta' | 'normal';
}

export class NotificacionBuilder {
  private destinatario = '';
  private asunto = '';
  private cuerpo = '';
  private prioridad: 'alta' | 'normal' = 'normal';

  para(email: string): this {
    this.destinatario = email;
    return this;
  }

  conAsunto(asunto: string): this {
    this.asunto = asunto;
    return this;
  }

  conCuerpo(cuerpo: string): this {
    this.cuerpo = cuerpo;
    return this;
  }

  urgente(): this {
    this.prioridad = 'alta';
    return this;
  }

  build(): Notificacion {
    if (!this.destinatario || !this.asunto) {
      throw new Error('Destinatario y asunto son obligatorios.');
    }
    return Object.freeze({
      destinatario: this.destinatario,
      asunto: this.asunto,
      cuerpo: this.cuerpo,
      prioridad: this.prioridad,
    });
  }
}
```

| Patrón creacional | Problema que resuelve | Cuándo evitarlo | Alternativa moderna |
|-------------------|-----------------------|-----------------|---------------------|
| Singleton | Única instancia compartida | Casi siempre si es global estático | Instancia *singleton* gestionada por DI |
| Factory Method | Selección dinámica de implementación | Si solo hay una implementación estable | Función fábrica simple |
| Abstract Factory | Familias de objetos coherentes entre sí | En dominios pequeños con 1–2 variantes | Módulos/objetos de configuración |
| Builder | Objetos con muchos parámetros opcionales | Objetos simples de 2–3 campos | Objeto de opciones + validación Zod |
| Prototype | Coste alto de inicialización repetida | Objetos con referencias compartidas ambiguas | `structuredClone` o copias inmutables |

### Ideas clave

- Evitar Singletons globales estáticos; delegar la unicidad de instancia al contenedor de dependencias.
- Factory Method encapsula decisiones de instanciación detrás de una interfaz común.
- Builder aporta legibilidad fluida y validación centralizada antes de emitir objetos complejos inmutables.

### Autoevaluación rápida

1. ¿Por qué un Singleton con `private static instance` dificulta la ejecución paralela de pruebas unitarias?
2. En TypeScript, ¿cuándo aporta valor real escribir un `Builder` frente a aceptar un objeto de opciones `crearX({ ... })`?

## 3. Patrones de diseño estructurales (GoF): Adapter, Decorator, Facade, Proxy y Composite

Los patrones estructurales organizan clases, objetos y módulos en composiciones mayores manteniendo las interfaces flexibles y desacopladas. En desarrollo full stack aparecen constantemente al integrar SDKs de terceros, añadir políticas transversales (caché, *logging*, reintentos) y modelar jerarquías de datos.

> **Por qué importa:** Los patrones estructurales permiten extender el comportamiento de componentes existentes sin modificar su código fuente ni caer en jerarquías rígidas de herencia múltiple.

### 3.1 Adapter, Facade y Proxy: diferencias clave

Aunque los tres envuelven a otro componente, sus intenciones difieren por completo:

- **Adapter:** convierte la interfaz de un servicio existente (por ejemplo, un SDK externo de pagos como Stripe o Mercado Pago) en la interfaz que espera nuestro dominio. **Cambia la interfaz.**
- **Facade:** ofrece una interfaz unificada y simplificada frente a un subsistema complejo compuesto por múltiples clases o llamadas (por ejemplo, un módulo de facturación que coordina impuestos, PDF y correo). **Simplifica la interfaz.**
- **Proxy:** mantiene **exactamente la misma interfaz** del objeto real, pero intercepta las llamadas para controlar acceso, aplicar caché, diferir inicialización (*lazy loading*) o registrar métricas.

### 3.2 Decorator y Composite

- **Decorator:** añade responsabilidades dinámicamente envolviendo un objeto con otro que implementa el mismo contrato. A diferencia de la herencia, permite apilar combinaciones arbitrarias en tiempo de ejecución (por ejemplo, `ConReintentos(ConMetricas(ClienteHttp))`).
- **Composite:** trata de manera uniforme a objetos individuales (hojas) y a composiciones de objetos (ramas) bajo una misma interfaz. Es el patrón natural para árboles de menús, permisos jerárquicos, expresiones booleanas de filtros (`AND`/`OR`) y componentes de interfaz.

```typescript
interface ClienteCorreo {
  enviar(para: string, asunto: string, cuerpo: string): Promise<void>;
}

// Decorator: añade registro y medición sin tocar la implementación real de SMTP/SES
class ClienteCorreoConLog implements ClienteCorreo {
  constructor(
    private readonly interno: ClienteCorreo,
    private readonly log: (msg: string) => void,
  ) {}

  async enviar(para: string, asunto: string, cuerpo: string): Promise<void> {
    const inicio = performance.now();
    await this.interno.enviar(para, asunto, cuerpo);
    const duracion = Math.round(performance.now() - inicio);
    this.log(`Correo enviado a ${para} en ${duracion} ms`);
  }
}

// Adapter: adapta un SDK externo con firma incompatible al contrato interno ClienteCorreo
class AdaptadorProveedorExterno implements ClienteCorreo {
  constructor(private readonly sdk: { sendMail: (p: { to: string; subject: string; body: string }) => Promise<unknown> }) {}

  async enviar(para: string, asunto: string, cuerpo: string): Promise<void> {
    await this.sdk.sendMail({ to: para, subject: asunto, body: cuerpo });
  }
}
```

| Patrón estructural | Intención principal | ¿Cambia la interfaz? | Ejemplo típico Full Stack |
|--------------------|---------------------|----------------------|---------------------------|
| Adapter | Compatibilizar interfaces distintas | Sí | Envolver SDK externo tras puerto propio |
| Decorator | Añadir comportamiento apilable | No | *Logging*, caché o *retry* sobre un repositorio |
| Facade | Simplificar un subsistema complejo | Sí (la resume) | Servicio único de *checkout* sobre 4 módulos |
| Proxy | Controlar acceso o ciclo de vida | No | `Proxy` de JS, *rate limiter*, *lazy load* |
| Composite | Tratar árbol y hoja uniformemente | No | Árbol de reglas de negocio o categorías |

### Ideas clave

- Adapter traduce interfaces incompatibles; Proxy conserva la interfaz para controlar el acceso; Decorator conserva la interfaz para añadir capacidades apilables.
- Facade reduce la superficie cognitiva al ocultar la coordinación de múltiples componentes detrás de un punto de entrada claro.
- Composite elimina condicionales de «si es hoja o carpeta» al unificar ambos bajo un contrato común.

### Autoevaluación rápida

1. Si necesitas agregar caché en Redis delante de un `RepositorioProductos` sin modificar el repositorio ni los casos de uso que lo consumen, ¿qué patrón estás aplicando?
2. ¿Cuál es la diferencia práctica entre un `Adapter` y una `Facade` al integrar una pasarela de pagos externa?

## 4. Patrones de diseño de comportamiento (GoF): Strategy, Observer, Command, State, Template Method, Iterator y Mediator

Los patrones de comportamiento definen cómo colaboran y se reparten responsabilidades los objetos en tiempo de ejecución. Su valor principal radica en eliminar cadenas frágiles de `if/else` o `switch` y desacoplar emisores de receptores.

> **Por qué importa:** Gran parte de la lógica de negocio compleja —reglas de precios, flujos de aprobación, colas de acciones y coordinación entre componentes— se vuelve legible y extensible cuando se modela con estos patrones.

### 4.1 Strategy, State y Template Method

- **Strategy:** encapsula una familia de algoritmos intercambiables detrás de una interfaz común (cálculo de envío por peso, tarifa plana o envío exprés). Permite añadir estrategias nuevas cumpliendo el principio abierto/cerrado sin tocar el contexto. En TypeScript, muchas estrategias simples se expresan directamente como funciones puras o mapas de funciones.
- **State:** permite que un objeto altere su comportamiento cuando cambia su estado interno, encapsulando cada estado y sus transiciones válidas en objetos o transiciones explícitas. Reemplaza múltiples *flags* booleanos contradictorios (`isPaid`, `isCancelled`, `isShipped`) por transiciones seguras.
- **Template Method:** define el esqueleto de un algoritmo en una clase base y delega pasos concretos a subclases o *hooks*. Hoy se prefiere implementarlo mediante composición (inyectando funciones *callback* o estrategias) antes que mediante herencia rígida.

```typescript
// State mediante uniones discriminadas y transiciones explícitas en TypeScript
type EstadoPedido =
  | { tipo: 'borrador'; items: string[] }
  | { tipo: 'pagado'; pagadoEn: Date; referencia: string }
  | { tipo: 'enviado'; guia: string };

function pagarPedido(estado: EstadoPedido, referencia: string): EstadoPedido {
  if (estado.tipo !== 'borrador') {
    throw new Error(`No se puede pagar un pedido en estado "${estado.tipo}".`);
  }
  if (estado.items.length === 0) {
    throw new Error('El pedido no tiene ítems.');
  }
  return { tipo: 'pagado', pagadoEn: new Date(), referencia };
}
```

### 4.2 Observer, Command, Iterator y Mediator

- **Observer:** establece una relación uno-a-muchos donde un sujeto notifica cambios a múltiples suscriptores sin conocer sus detalles concretos (eventos de dominio en memoria, señales reactivas, `EventEmitter`). Exige gestionar la desuscripción para evitar fugas de memoria.
- **Command:** encapsula una solicitud como un objeto con los datos necesarios para ejecutarla, diferirla, encolarla, auditarla o revertirla (*undo/redo*). Es la base de colas de trabajos y sistemas de comandos en editores.
- **Iterator:** proporciona acceso secuencial a los elementos de una colección sin exponer su estructura interna. En JavaScript/TypeScript moderno está integrado en el lenguaje mediante el protocolo `[Symbol.iterator]()` y generadores (`function*`).
- **Mediator:** centraliza la comunicación compleja entre múltiples componentes que de otro modo mantendrían referencias cruzadas todos contra todos ($O(n^2)$ dependencias), reduciendo el grafo a $O(n)$ conexiones hacia el mediador (muy usado en orquestación de formularios complejos o *chat rooms*).

| Patrón de comportamiento | Problema que resuelve | Riesgo si se abusa |
|--------------------------|-----------------------|--------------------|
| Strategy | Múltiples variantes de un cálculo o regla | Sobreingeniería si solo hay 2 ramas simples |
| State | Transiciones inválidas y explosión de *flags* | Boilerplate si la máquina tiene pocos estados |
| Observer | Desacoplar emisor de múltiples reacciones | Flujos difíciles de trazar y *memory leaks* |
| Command | Encolar, auditar o deshacer operaciones | Clases triviales para acciones sin historial |
| Template Method | Reutilizar flujo fijo variando pasos internos | Acoplamiento por herencia si no se usa composición |
| Iterator | Recorrer colecciones heterogéneas | Innecesario si `Iterable` nativo ya basta |
| Mediator | Comunicación en malla entre colegas | Convertir al mediador en un *God Object* |

### Ideas clave

- Strategy sustituye condicionales por composición intercambiable; State hace imposibles las transiciones de estado ilegales.
- Command convierte acciones en datos serializables, encolables o reversibles.
- Observer y Mediator desacoplan colaboradores, pero exigen disciplina para evitar flujos opacos o mediadores monolíticos.

### Autoevaluación rápida

1. ¿En qué se diferencia estructuralmente el patrón **Strategy** del patrón **State**, aunque ambos usen composición sobre una interfaz?
2. ¿Cómo mitiga el protocolo `Iterable` (`Symbol.iterator` / generadores) la necesidad de implementar manualmente el patrón Iterator en TypeScript?

## 5. Patrones de aplicación empresarial: Repository, Unit of Work, Service Layer y DAO

Al construir backends de negocio, mezclar consultas SQL directamente dentro de controladores HTTP o entidades de dominio genera código frágil y difícil de probar. Los patrones de aplicación empresarial organizan la frontera entre la lógica de negocio y la persistencia.

> **Por qué importa:** Confundir DAO con Repository o prescindir de Unit of Work provoca transacciones rotas entre múltiples tablas y lógica de negocio duplicada en controladores.

### 5.1 DAO frente a Repository

Aunque suelen usarse como sinónimos, tienen propósitos distintos:

- **DAO (*Data Access Object*):** abstracción cercana a la base de datos. Típicamente existe un DAO por tabla o vista, exponiendo operaciones CRUD sobre filas o DTOs de persistencia (`insertRow`, `updateStatusById`).
- **Repository:** abstracción cercana al **dominio**. Modela una colección en memoria de **agregados completos** (`repositorioPedidos.guardar(pedido)`), ocultando si un pedido se persiste en una tabla o en cuatro tablas normalizadas. No debería exponer métodos genéricos como `query(sql)` ni filtrar detalles de columnas SQL hacia los casos de uso.

### 5.2 Service Layer y Unit of Work

- **Service Layer (Capa de Servicios / Casos de Uso):** define la frontera de operaciones de la aplicación. Coordina la obtención de entidades desde los repositorios, invoca reglas de dominio, persiste cambios y dispara eventos o notificaciones. Los controladores HTTP (REST/GraphQL) solo validan la entrada HTTP, llaman al servicio y traducen el resultado a códigos de estado.
- **Unit of Work (Unidad de Trabajo):** mantiene el registro de objetos modificados durante una operación de negocio y coordina su escritura conjunta dentro de una **única transacción atómica** (`BEGIN ... COMMIT / ROLLBACK`). Si un caso de uso descuenta inventario y crea una factura, ambos repositorios deben compartir la misma transacción vía Unit of Work.

```typescript
// Unit of Work explícita sobre un pool transaccional (ej. PostgreSQL / Prisma / Drizzle)
export interface UnidadDeTrabajo {
  ejecutar<T>(trabajo: (tx: ContextoTransaccional) => Promise<T>): Promise<T>;
}

export interface ContextoTransaccional {
  ordenes: RepositorioOrdenes;
  inventario: RepositorioInventario;
}

export class ProcesarCompraService {
  constructor(private readonly uow: UnidadDeTrabajo) {}

  async ejecutar(usuarioId: string, sku: string, cantidad: number): Promise<void> {
    await this.uow.ejecutar(async ({ ordenes, inventario }) => {
      const stock = await inventario.reservar(sku, cantidad);
      if (!stock.suficiente) {
        throw new Error('Stock insuficiente.');
      }
      const orden = Orden.crear(usuarioId, sku, cantidad);
      await ordenes.guardar(orden);
    });
  }
}
```

| Patrón | Nivel de abstracción | Responsabilidad principal | Error común |
|--------|----------------------|---------------------------|-------------|
| DAO | Persistencia / tabla | Traducir filas SQL a objetos de datos | Exponer SQL/ORMs al dominio |
| Repository | Dominio / agregado | Simular colección en memoria de agregados | Crear un repositorio por cada tabla auxiliar |
| Unit of Work | Transacción | Garantizar atomicidad entre varios repositorios | Hacer `commit` parcial por repositorio |
| Service Layer | Caso de uso | Orquestar flujo, transacciones y seguridad | Convertir el servicio en lógica anémica o duplicar reglas |

### Ideas clave

- El DAO refleja la estructura de la base de datos; el Repository refleja el lenguaje y los agregados del dominio.
- La Service Layer mantiene los controladores HTTP delgados y reutilizables desde CLI, colas o APIs.
- Unit of Work asegura que múltiples operaciones de repositorio compartan una única transacción atómica.

### Autoevaluación rápida

1. Si un caso de uso actualiza simultáneamente `RepositorioCuentas` y `RepositorioMovimientos`, ¿qué ocurre si cada repositorio abre y cierra su propia transacción independiente ante un fallo en el segundo paso?
2. ¿Por qué un método `buscarPorSqlRaw(query: string)` en un Repository rompe el propósito del patrón?

## 6. Inyección de Dependencias (DI) e Inversión de Control (IoC)

La **Inversión de Control (IoC)** establece que un componente no debe crear ni buscar por sí mismo sus colaboradores de infraestructura, sino recibirlos desde el exterior. La **Inyección de Dependencias (DI)** es el mecanismo concreto mediante el cual esos colaboradores se entregan al componente, habitualmente por constructor.

> **Por qué importa:** La DI es el habilitador práctico de los principios SOLID (especialmente la inversión de dependencias), permitiendo intercambiar implementaciones reales por *fakes* o *mocks* en pruebas rápidas sin levantar bases de datos ni servicios externos.

### 6.1 Formas de inyección y *Composition Root*

- **Constructor Injection (recomendada):** declara explícitamente todas las dependencias obligatorias en la firma del constructor. Garantiza que el objeto nunca exista en un estado parcialmente inicializado y facilita las pruebas unitarias sin contenedores mágicos.
- **Property / Method Injection:** útil solo para dependencias verdaderamente opcionales, ya que oculta requisitos en la firma de creación.
- **Composition Root:** el único punto cercano al arranque de la aplicación (`main.ts`, `server.ts`, `Program.cs`) donde se ensamblan las dependencias concretas y se inyectan hacia el interior.

### 6.2 Contenedores de DI y ciclos de vida en 2025–2026

En proyectos pequeños o medianos de Node.js/TypeScript, la **DI manual** (instanciar explícitamente en un archivo de ensamblaje) evita magia de reflexión y mantiene un tipado 100 % estático. En aplicaciones grandes o frameworks empresariales —**NestJS** (TypeScript), **Spring Boot** (Java) y **ASP.NET Core** (C#)— un contenedor IoC gestiona automáticamente el grafo y los ciclos de vida:

- **Singleton:** una sola instancia compartida durante toda la vida del proceso (pools de conexión, clientes HTTP, configuración).
- **Scoped / Request:** una instancia nueva por cada petición HTTP o mensaje procesado (contexto de usuario autenticado, *Unit of Work*, *correlation ID*).
- **Transient:** una instancia nueva cada vez que se solicita.

Un error clásico consiste en inyectar una dependencia *Scoped* dentro de un servicio *Singleton*: la instancia *Scoped* queda capturada para siempre y filtra datos de un usuario a otro (*captive dependency*).

```typescript
// Ejemplo estilo NestJS (TypeScript con DI por constructor e interfaz/token)
import { Injectable, Inject } from '@nestjs/common';

export const REPO_USUARIOS = Symbol('REPO_USUARIOS');

export interface RepositorioUsuarios {
  buscarPorEmail(email: string): Promise<{ id: string; email: string } | null>;
}

@Injectable()
export class AutenticacionService {
  constructor(
    @Inject(REPO_USUARIOS)
    private readonly usuarios: RepositorioUsuarios,
  ) {}

  async existeCuenta(email: string): Promise<boolean> {
    const usuario = await this.usuarios.buscarPorEmail(email);
    return usuario !== null;
  }
}
```

| Mecanismo | TypeScript (DI manual / NestJS) | Java (Spring Boot) | C# (ASP.NET Core) |
|-----------|---------------------------------|--------------------|-------------------|
| Inyección preferida | Constructor | Constructor (`final` fields) | Constructor (`readonly`) |
| Contratos | Interfaces + `Symbol` / clases abstractas | Interfaces Java | Interfaces C# nativas |
| Resolución | Manual o grafo en módulo NestJS | *ApplicationContext* en arranque | `IServiceCollection` nativo |
| Riesgo frecuente | Dependencias circulares entre módulos | Abuso de `@Autowired` en campos | *Captive dependency* (Scoped en Singleton) |

### Ideas clave

- La inyección por constructor hace explícitas las dependencias y permite probar sin contenedores.
- El *Composition Root* concentra el acoplamiento hacia las implementaciones concretas en el borde de arranque.
- Mezclar ciclos de vida (inyectar un servicio *Request-scoped* en un *Singleton*) provoca fugas de estado entre peticiones.
- Si dos servicios tienen dependencia circular, suele ser síntoma de una responsabilidad mal dividida o falta de un tercer módulo/evento.

### Autoevaluación rápida

1. ¿Qué diferencia hay entre el patrón **Service Locator** (pedir `container.get(Servicio)` dentro de un método) y la **Inyección de Dependencias** por constructor?
2. ¿Por qué no debes guardar el `userId` de la petición actual en una propiedad de un servicio registrado como *Singleton*?

## 7. Fronteras de integración: Facade, API Gateway y Anti-Corruption Layer (ACL)

Ningún sistema vive aislado: casi toda aplicación integra pasarelas de pago, ERPs legados, proveedores de identidad (OAuth/OIDC) o APIs de terceros. Si el modelo de datos y las inconsistencias del proveedor externo se filtran directamente al dominio propio, cada cambio en la API externa rompe la lógica interna.

> **Por qué importa:** Una **Anti-Corruption Layer** y un **API Gateway** delimitan qué entra y qué sale del sistema, absorbiendo cambios de formato, códigos crípticos y diferencias de vocabulario en una sola capa traducible y testeable.

### 7.1 Facade interna, API Gateway y BFF

- **Facade:** simplifica la interacción con un subsistema complejo dentro del mismo proceso.
- **API Gateway:** actúa como punto de entrada único para clientes externos frente a múltiples servicios internos. Centraliza terminación TLS, autenticación JWT/OAuth, *rate limiting*, enrutamiento y observabilidad, evitando duplicar esa lógica en cada servicio.
- **BFF (*Backend for Frontend*):** variante especializada del *gateway* diseñada para las necesidades exactas de un cliente concreto (por ejemplo, un BFF para aplicación móvil que agrega tres llamadas en una sola respuesta compacta, distinto del BFF del panel web administrativo).

### 7.2 Anti-Corruption Layer (ACL)

Introducida por Eric Evans en DDD, la **Anti-Corruption Layer** es una capa traductora entre nuestro *Bounded Context* y un sistema externo (un ERP antiguo, un proveedor SOAP o una API de terceros con nombres confusos). Su función es traducir tipos, estados y errores externos al lenguaje ubicuo propio —usando internamente *Adapters* y *Translators*— de modo que el dominio nunca importe tipos del SDK externo.

```typescript
// Payload crudo del ERP externo legado (nombres crípticos y fechas como string local)
interface ErpClienteDTO {
  CUST_ID_NUM: number;
  ST_CD: 'A' | 'I' | 'B';
  CR_LIMIT_CENTS: string;
}

// Modelo limpio de nuestro dominio
export interface ClienteDominio {
  id: string;
  estado: 'activo' | 'inactivo' | 'bloqueado';
  limiteCreditoCentavos: number;
}

// Anti-Corruption Layer: valida, traduce y aísla al dominio
export function traducirClienteDesdeErp(dto: ErpClienteDTO): ClienteDominio {
  const mapaEstados: Record<ErpClienteDTO['ST_CD'], ClienteDominio['estado']> = {
    A: 'activo',
    I: 'inactivo',
    B: 'bloqueado',
  };

  const limite = Number.parseInt(dto.CR_LIMIT_CENTS, 10);
  if (!Number.isFinite(limite) || limite < 0) {
    throw new Error(`Límite de crédito inválido desde ERP: ${dto.CR_LIMIT_CENTS}`);
  }

  return {
    id: `erp-${dto.CUST_ID_NUM}`,
    estado: mapaEstados[dto.ST_CD],
    limiteCreditoCentavos: limite,
  };
}
```

| Mecanismo | Ubicación | Propósito principal | Qué evita |
|-----------|-----------|---------------------|-----------|
| Facade | Módulo interno | Simplificar llamadas a un subsistema | Duplicar orquestación compleja en llamadores |
| API Gateway | Borde de red (entrada) | Auth, *rate limit*, enrutamiento y SSL | Repetir infraestructura HTTP en cada servicio |
| BFF | Borde por tipo de cliente | Adaptar payloads a móvil/web específicos | *Over-fetching* o múltiples rondas desde el cliente |
| Anti-Corruption Layer | Frontera hacia externos | Traducir modelos y proteger el lenguaje ubicuo | Contaminar el dominio con esquemas legados |

### Ideas clave

- Un API Gateway centraliza políticas transversales de borde; un BFF adapta respuestas a las necesidades de una interfaz concreta.
- La Anti-Corruption Layer impide que los modelos de sistemas externos o legados dicten las estructuras internas de nuestro dominio.
- Validar y normalizar en la frontera (por ejemplo, con esquemas Zod en la ACL) detecta desviaciones de terceros antes de persistir datos corruptos.

### Autoevaluación rápida

1. ¿Qué diferencia existe entre un API Gateway genérico y un patrón BFF (*Backend for Frontend*)?
2. ¿Por qué no conviene reutilizar directamente los tipos TypeScript generados del OpenAPI de un proveedor externo dentro de nuestras entidades de dominio?

## 8. Evolución segura y despliegue continuo: Feature Flags y Branch by Abstraction

En integración y despliegue continuo (CI/CD), mantener ramas de Git abiertas durante semanas para desarrollar una funcionalidad grande o migrar un proveedor genera conflictos masivos al integrar. Los equipos maduros separan el **despliegue técnico (*deploy*)** de la **activación comercial (*release*)** mediante dos técnicas complementarias.

> **Por qué importa:** Poder desplegar código inactivo a producción varias veces al día y activar o revertir una funcionalidad en segundos sin re-desplegar reduce drásticamente el riesgo de incidentes.

### 8.1 Feature Flags (*Feature Toggles*)

Un *feature flag* evalúa en tiempo de ejecución si una funcionalidad o ruta de código está activa para todos, para un porcentaje de usuarios (*canary release*) o para un segmento específico (*beta testers* internos). Se clasifican según su vida útil y propósito:

- **Release Toggles:** ocultan funcionalidades en desarrollo integradas en `main`; deben eliminarse en días o semanas tras el lanzamiento completo.
- **Ops Toggles (Kill Switches):** permiten degradar funcionalidades costosas bajo picos de carga (por ejemplo, desactivar recomendaciones personalizadas y servir caché estática).
- **Experiment Toggles:** soportan pruebas A/B basadas en métricas de producto.
- **Permission Toggles:** habilitan capacidades según plan o rol del cliente (*enterprise*).

La principal deuda técnica de los *feature flags* es olvidarlos en el código: cada flag muerto duplica ramas de ejecución y pruebas. Todo *release toggle* debe tener fecha de caducidad o ticket de limpieza asociado.

### 8.2 Branch by Abstraction

Cuando se necesita reemplazar una pieza estructural (por ejemplo, migrar de un proveedor de búsqueda SQL `LIKE` a Elasticsearch o cambiar de pasarela de pagos) sin congelar el repositorio:

1. Se introduce una **abstracción** (interfaz) sobre el componente actual y se migran los consumidores a esa interfaz.
2. Se implementa la **nueva versión** detrás de la misma interfaz y se despliega en paralelo.
3. Un *feature flag* o modo sombra (*dark launch* comparando resultados) redirige tráfico gradualmente de la implementación vieja a la nueva.
4. Una vez validada la nueva implementación al 100 %, se elimina la implementación antigua y el flag.

```typescript
export interface BuscadorCatalogo {
  buscar(termino: string): Promise<string[]>;
}

export class BuscadorConFeatureFlag implements BuscadorCatalogo {
  constructor(
    private readonly legado: BuscadorCatalogo,
    private readonly nuevoMotor: BuscadorCatalogo,
    private readonly usarMotorNuevo: (usuarioId: string) => boolean,
    private readonly obtenerUsuarioId: () => string,
  ) {}

  async buscar(termino: string): Promise<string[]> {
    const activo = this.usarMotorNuevo(this.obtenerUsuarioId());
    return activo ? this.nuevoMotor.buscar(termino) : this.legado.buscar(termino);
  }
}
```

| Técnica | Problema que resuelve | Duración esperada | Riesgo principal |
|---------|-----------------------|-------------------|------------------|
| *Release Flag* | Integrar trabajo incompleto en `main` | Corta (días/semanas) | Acumular flags obsoletos (*flag debt*) |
| *Ops Toggle* | Degradación controlada ante incidentes | Permanente | No probar el modo degradado en *staging* |
| *Branch by Abstraction* | Migraciones grandes sin ramas largas | Media (semanas) | Mantener dos implementaciones sincronizadas temporalmente |

### Ideas clave

- *Deploy* (subir código a producción) y *release* (exponer la funcionalidad a usuarios) son eventos independientes gracias a los *feature flags*.
- *Branch by Abstraction* permite migraciones arquitectónicas incrementales sobre `main` sin conflictos de merge masivos.
- Todo flag temporal debe limpiarse del código una vez consolidado el cambio.

### Autoevaluación rápida

1. ¿Cómo ayuda *Branch by Abstraction* a evitar el «infierno de merges» cuando un equipo migra un motor de notificaciones durante un mes?
2. ¿Por qué un *Ops Toggle* (interruptor de emergencia) puede fallar justo cuando más se necesita si nunca se ejercita antes de un incidente?

## 9. Monolito modular frente a microservicios y migración Strangler Fig

La elección entre monolito y microservicios suele debatirse desde la moda tecnológica en lugar de la estructura organizacional y las restricciones técnicas. En 2025–2026, el consenso de la industria ha madurado hacia **Monolith-First** (empezar con un **monolito modular** bien delimitado) y extraer microservicios solo cuando existe un cuello de botella real de escalado, aislamiento de fallos o autonomía entre equipos.

> **Por qué importa:** Adoptar microservicios prematuramente en un equipo pequeño sustituye llamadas en memoria de nanosegundos por latencia de red, fallos parciales, transacciones distribuidas y complejidad operativa innecesaria.

### 9.1 Ley de Conway y monolito modular

La **Ley de Conway** señala que los sistemas reflejan la estructura de comunicación de las organizaciones que los construyen. Un equipo de 4 a 10 personas no necesita desplegar 12 servicios independientes: gana mucha más velocidad con un **monolito modular** (una única unidad desplegable dividida internamente en módulos con fronteras estrictas).

Para que un monolito modular no degenere en una «gran bola de barro», debe cumplir tres reglas:
1. Cada módulo expone únicamente una **fachada o API pública interna**; ningún otro módulo puede importar sus clases internas.
2. Cada módulo es dueño exclusivo de sus tablas o esquemas: **se prohíben `JOIN`s directos** entre tablas de módulos distintos.
3. Las dependencias entre módulos se verifican automáticamente en CI (mediante reglas de linter como `eslint-plugin-boundaries` o `dependency-cruiser`).

| Criterio | Monolito modular | Microservicios |
|----------|------------------|----------------|
| Despliegue | Unidad única (CI/CD simple) | Independiente por servicio (orquestación compleja) |
| Comunicación entre módulos | Llamadas en proceso ($< 1\,\mu\text{s}$) | Red: HTTP/gRPC/colas (ms, *timeouts*, reintentos) |
| Consistencia de datos | Transacciones ACID locales | Consistencia eventual (Sagas, Outbox) |
| Escalado | Vertical u horizontal del proceso completo | Granular por servicio con alta demanda |
| Cuándo elegirlo | Equipos pequeños/medianos, dominio en evolución | Múltiples equipos autónomos, requisitos dispares de carga |

### 9.2 Migración gradual: *Strangler Fig*

Cuando un monolito legado debe modernizarse o dividirse, reescribirlo desde cero (*Big Bang rewrite*) casi siempre fracasa por alcance móvil y pérdida de reglas implícitas. El patrón **Strangler Fig** coloca un *proxy* o *API Gateway* delante del sistema legado e intercepta rutas o capacidades específicas para redirigirlas gradualmente hacia nuevos módulos o servicios, hasta que el sistema antiguo queda vacío y se retira sin interrumpir el negocio.

```typescript
// Enrutador Strangler Fig conceptual en borde HTTP
async function manejarPeticion(req: Request): Promise<Response> {
  const ruta = new URL(req.url).pathname;
  if (ruta.startsWith('/api/v1/facturacion')) {
    return reenviarAServicioNuevo(req); // capacidad ya migrada
  }
  return reenviarAMonolitoLegado(req); // resto del tráfico sigue operando igual
}
```

### Ideas clave

- El monolito modular conserva transacciones ACID y latencia cero entre módulos manteniendo la puerta abierta a una extracción futura.
- Prohibir `JOIN`s entre módulos y validar fronteras en CI evita que el monolito modular se degrade.
- *Strangler Fig* permite modernizar sistemas legados incrementalmente con riesgo acotado por ruta o capacidad.

### Autoevaluación rápida

1. ¿Qué regla de persistencia distingue a un **monolito modular** de una «gran bola de barro» monolítica?
2. ¿Por qué el patrón *Strangler Fig* reduce el riesgo frente a una reescritura completa (*Big Bang*)?

## 10. Transacciones distribuidas con Sagas: Coreografía frente a Orquestación

En arquitecturas de microservicios donde cada servicio posee su propia base de datos, las transacciones ACID tradicionales ya no abarcan múltiples servicios. Usar protocolos bloqueantes de confirmación en dos fases (*Two-Phase Commit* o 2PC) sobre HTTP degrada la disponibilidad y bloquea recursos ante caídas parciales. El patrón **Saga** resuelve la consistencia entre servicios mediante secuencias de transacciones locales y acciones compensatorias.

> **Por qué importa:** Sin un diseño explícito de Sagas y compensaciones, un fallo en el último paso de un flujo distribuido (por ejemplo, fallo de envío tras cobrar y reservar stock) deja el sistema en estado inconsistente difícil de reconciliar manualmente.

### 10.1 Anatomía de una Saga y transacciones compensatorias

Una **Saga** divide una operación de negocio distribuida en pasos locales $T_1, T_2, \dots, T_n$. Cada $T_i$ actualiza su propia base de datos y publica un evento o comando para iniciar $T_{i+1}$. Si el paso $T_k$ falla por una regla de negocio o error irrecuperable, la Saga ejecuta **transacciones compensatorias** $C_{k-1}, \dots, C_1$ en orden inverso para deshacer semánticamente los efectos previos (por ejemplo, emitir un reembolso o liberar una reserva de inventario, dado que el cambio ya fue confirmado en la base local).

A diferencia de un `ROLLBACK` SQL, una compensación es una **nueva transacción de negocio** visible en el historial; además, las acciones posteriores al punto de no retorno (*pivot transaction*) deben diseñarse para reintentarse hasta completarse (*idempotencia*).

### 10.2 Coreografía frente a Orquestación

- **Coreografía (*Choreography*):** no existe coordinador central; cada servicio escucha eventos de dominio y reacciona autónomamente (`OrdenCreada` $\to$ Inventario reserva $\to$ `InventarioReservado` $\to$ Pagos cobra). Funciona muy bien en flujos cortos de 2 a 4 pasos, pero a medida que crecen los participantes resulta difícil visualizar el estado global o detectar ciclos ocultos.
- **Orquestación (*Orchestration*):** un servicio orquestador central (implementado como máquina de estados o sobre motores de ejecución duradera como Temporal) envía comandos explícitos a cada participante, controla *timeouts* y dispara las compensaciones exactas ante fallos.

```typescript
// Orquestador explícito de Saga con compensación ordenada e idempotente
async function ejecutarSagaCompra(datos: DatosCompra): Promise<void> {
  let reservaId: string | null = null;
  let cobroId: string | null = null;

  try {
    reservaId = await servicioInventario.reservar(datos.sku, datos.cantidad);
    cobroId = await servicioPagos.cobrar(datos.usuarioId, datos.total, datos.ordenId);
    await servicioEnvios.programar(datos.ordenId);
  } catch (error) {
    if (cobroId) {
      await servicioPagos.reembolsar(cobroId);
    }
    if (reservaId) {
      await servicioInventario.liberarReserva(reservaId);
    }
    throw error;
  }
}
```

| Criterio | Coreografía (eventos) | Orquestación (coordinador central) |
|----------|-----------------------|------------------------------------|
| Acoplamiento | Muy bajo entre servicios | Los servicios dependen de comandos del orquestador |
| Visibilidad del flujo | Dispersa en múltiples suscriptores | Centralizada en un solo lugar |
| Compensaciones complejas | Difíciles de coordinar y depurar | Explícitas y fáciles de auditar |
| Riesgo principal | Dependencias cíclicas implícitas | Convertir al orquestador en un monolito lógico |

### Ideas clave

- Las Sagas sustituyen el bloqueo distribuido (2PC) por transacciones locales y compensaciones semánticas.
- Las compensaciones deben ser **idempotentes** porque pueden reintentarse ante fallos de red.
- La coreografía brilla en flujos simples de pocos pasos; la orquestación es superior en flujos largos con múltiples ramas de compensación.

### Autoevaluación rápida

1. ¿Por qué en una Saga no existe un `ROLLBACK` automático de base de datos cuando falla el tercer servicio?
2. En una Saga de 6 pasos con reintentos, *timeouts* y compensaciones condicionales, ¿conviene más coreografía o orquestación, y por qué?

## 11. Domain-Driven Design (DDD) táctico: Bounded Context, lenguaje ubicuo y agregados

Cuando un sistema crece en reglas de negocio, el mayor origen de errores no es la sintaxis, sino la ambigüedad semántica: un mismo término como «Producto» o «Cuenta» significa cosas distintas para Ventas, Logística y Facturación. *Domain-Driven Design* (DDD) proporciona herramientas estratégicas y tácticas para alinear el código con la realidad del negocio.

> **Por qué importa:** Modelar con *Bounded Contexts*, *Value Objects* y *Agregados* evita modelos gigantes compartidos llenos de campos nulos y protege invariantes de negocio críticas frente a actualizaciones concurrentes.

### 11.1 Lenguaje Ubicuo y *Bounded Context*

- **Lenguaje Ubicuo (*Ubiquitous Language*):** vocabulario compartido y preciso entre expertos de negocio y desarrolladores, reflejado literalmente en nombres de clases, métodos y eventos (`ConfirmarDespacho`, no `updateStatusFlag`).
- **Bounded Context (Dominio Acotado):** frontera explícita dentro de la cual un modelo y su lenguaje tienen un significado único y consistente. En lugar de forzar una única tabla `users` con 80 columnas para todo el sistema, el contexto de *Identidad* maneja credenciales y roles, mientras el contexto de *Facturación* maneja razón social e historial fiscal, comunicándose mediante IDs o eventos.

### 11.2 Entidades, *Value Objects* y Agregados

- **Entidad:** objeto definido por su **identidad continua** a lo largo del tiempo, incluso si sus atributos cambian (dos usuarios llamados igual siguen siendo entidades distintas si tienen distinto `id`).
- **Value Object (Objeto de Valor):** objeto **inmutable** definido únicamente por el valor de sus atributos, sin identidad propia (`Dinero(100, 'USD')`, `Email`, `RangoFechas`). Valida sus invariantes en el constructor, garantizando que nunca exista un email inválido o un monto negativo circulando por el dominio.
- **Agregado (*Aggregate*) y *Aggregate Root*:** racimo de entidades y *Value Objects* tratados como una **unidad única de consistencia transaccional**. Toda modificación externa debe pasar por la raíz del agregado (*Aggregate Root*), que verifica las invariantes globales del grupo (por ejemplo, `Orden` controla sus `LineaOrden` para asegurar que el total coincida y no se añadan líneas tras confirmar). Los agregados distintos deben referenciarse entre sí **por ID**, nunca cargando grafos completos de otros agregados en la misma transacción.

```typescript
// Value Object inmutable y autovalidado
export class Dinero {
  private constructor(
    public readonly centavos: number,
    public readonly moneda: 'USD' | 'EUR' | 'ARS',
  ) {}

  static crear(centavos: number, moneda: 'USD' | 'EUR' | 'ARS'): Dinero {
    if (!Number.isInteger(centavos) || centavos < 0) {
      throw new Error('El monto debe ser un entero no negativo en centavos.');
    }
    return new Dinero(centavos, moneda);
  }

  sumar(otro: Dinero): Dinero {
    if (this.moneda !== otro.moneda) {
      throw new Error('No se pueden sumar monedas distintas sin conversión.');
    }
    return new Dinero(this.centavos + otro.centavos, this.moneda);
  }

  equals(otro: Dinero): boolean {
    return this.centavos === otro.centavos && this.moneda === otro.moneda;
  }
}
```

| Concepto DDD | Identidad | Mutabilidad | Igualdad | Responsabilidad |
|--------------|-----------|-------------|----------|-----------------|
| Entidad | Sí (`id` único) | Mutable vía métodos de negocio | Por `id` | Ciclo de vida e identidad continua |
| *Value Object* | No | Inmutable | Por atributos | Representar medidas, valores y reglas locales |
| *Aggregate Root* | Sí (`id` global) | Controla mutaciones internas | Por `id` | Frontera de consistencia e invariantes |

### Ideas clave

- Un *Bounded Context* delimita dónde cada término del lenguaje ubicuo tiene una definición exacta.
- Los *Value Objects* eliminan «obsesión por primitivos» encapsulando validación y operaciones seguras en tipos inmutables.
- Un Agregado define el tamaño exacto de la transacción de escritura; mantener agregados pequeños evita contención de bloqueos en base de datos.

### Autoevaluación rápida

1. ¿Por qué `Dinero` debería modelarse como un *Value Object* inmutable en lugar de un `number` flotante?
2. ¿Por qué DDD recomienda que un agregado `Factura` referencie al cliente mediante `clienteId: string` en vez de contener la instancia completa del agregado `Cliente`?

## 12. Mensajería asíncrona, colas y garantías de entrega

Desacoplar productores de consumidores mediante mensajería asíncrona absorbe picos de tráfico, aísla fallos de servicios externos (envío de correos, generación de PDFs, *webhooks*) y habilita arquitecturas orientadas a eventos. Sin embargo, la red es inherentemente poco fiable y exige comprender cómo se comportan las colas y qué garantías ofrecen.

> **Por qué importa:** Asumir que un *broker* de mensajes entrega cada mensaje «una sola vez mágicamente» provoca cobros duplicados, correos repetidos o pérdida silenciosa de tareas en producción.

### 12.1 Colas, *Exchanges* y *Dead-Letter Queues*

- **Cola punto a punto (SQS, RabbitMQ Queue):** cada mensaje es procesado por un único consumidor dentro de un grupo de *workers*, ideal para distribuir carga de trabajo (*task queues*).
- **Pub/Sub y *Exchanges* (RabbitMQ Exchange, SNS, Kafka Topics):** un productor publica un evento hacia un *exchange* o tópico; las reglas de enrutamiento (*routing keys*, suscripciones) distribuyen copias a múltiples colas independientes (Facturación, Analítica, Notificaciones).
- **Dead-Letter Queue (DLQ):** cola de respaldo donde el *broker* mueve un mensaje tras agotar el máximo de reintentos fallidos (usando *exponential backoff* + *jitter* para no saturar servicios caídos). Evita que un mensaje corrupto (*poison pill*) bloquee indefinidamente al consumidor y permite inspección o reprocesamiento manual posterior.

### 12.2 Garantías de entrega, idempotencia y *Transactional Outbox*

| Garantía | Significado | Riesgo | Caso de uso adecuado |
|----------|-------------|--------|----------------------|
| *At-most-once* | Se envía sin reintentar tras fallo | Pérdida de mensajes | Métricas de telemetría no críticas |
| *At-least-once* | Se reintenta hasta recibir ACK | Procesamiento duplicado | Estándar en casi todo sistema real |
| *Exactly-once* (efectivo) | Resultado único aunque haya reintentos | Mayor complejidad en consumidor | Pagos, inventario, facturación |

En sistemas distribuidos, el *exactly-once* real sobre la red es imposible sin coordinación costosa; en la práctica se logra combinando **entrega *at-least-once*** con un **consumidor idempotente**: aplicar la misma operación múltiples veces produce exactamente el mismo estado final que aplicarla una sola vez (por ejemplo, registrando el `eventId` en una tabla de mensajes procesados dentro de la misma transacción de negocio).

Para evitar inconsistencias en el productor (guardar en base de datos y fallar justo antes de publicar el evento en RabbitMQ/Kafka), se utiliza el patrón **Transactional Outbox**: el productor inserta el cambio de negocio y el evento pendiente en una tabla `outbox` dentro de la **misma transacción ACID**, y un proceso auxiliar publica los registros de `outbox` hacia el *broker*.

```typescript
// Consumidor idempotente: ignora eventos ya procesados de forma atómica
async function manejarEventoPago(
  evento: { eventId: string; ordenId: string },
  db: BaseDatosTransaccional,
): Promise<void> {
  await db.transaccion(async (tx) => {
    const yaProcesado = await tx.registrarEventoSiNuevo(evento.eventId);
    if (!yaProcesado) {
      return; // duplicado seguro: se confirma ACK sin repetir efecto secundario
    }
    await tx.marcarOrdenPagada(evento.ordenId);
  });
}
```

### Ideas clave

- Las *Dead-Letter Queues* aíslan mensajes venenosos (*poison pills*) sin detener el procesamiento del resto de la cola.
- En producción, el estándar práctico es *at-least-once* + consumidores idempotentes.
- El patrón *Transactional Outbox* garantiza atomicidad entre la escritura en base de datos y la publicación del evento.

### Autoevaluación rápida

1. ¿Qué ocurre si un *worker* procesa correctamente un pago y cae justo antes de enviar el `ACK` al *broker* bajo entrega *at-least-once*, y cómo protege la idempotencia al sistema?
2. ¿Qué problema resuelve el patrón *Transactional Outbox* frente a hacer `await db.save()` seguido de `await queue.publish()`?

## 13. Contratos de API, compatibilidad hacia atrás y tendencias 2025–2026

En arquitecturas distribuidas y plataformas con múltiples clientes (web, móvil, integraciones B2B), el contrato entre productor y consumidor es una promesa de estabilidad. Romper un contrato en producción detiene clientes móviles que tardan semanas en actualizarse o integraciones externas fuera de nuestro control.

> **Por qué importa:** Diseñar contratos evolutivos y adoptar las prácticas vigentes de 2025–2026 (monolitos modulares, *platform engineering* y asistencia de IA con criterio humano) distingue a un ingeniero capaz de sostener sistemas en crecimiento real.

### 13.1 Compatibilidad hacia atrás y *Expand and Contract*

Un cambio es **compatible hacia atrás (*backward compatible*)** si los clientes antiguos siguen funcionando sin modificaciones ante la nueva versión del servidor. Son seguros los cambios aditivos (agregar campos opcionales en respuestas o nuevos valores bien manejados), mientras que renombrar campos, cambiar tipos (`string` $\to$ `number`), volver obligatorio un campo antes opcional o eliminar endpoints son **cambios rupturistas (*breaking changes*)** (ver [[libro:09-apis-integracion#contratos]]).

Para migrar un campo o estructura sin tiempo de inactividad se aplica **Expand and Contract**:
1. **Expand:** el servidor publica el campo nuevo manteniendo el antiguo en paralelo.
2. **Migrate:** todos los consumidores migran progresivamente al campo nuevo.
3. **Contract:** tras comprobar en telemetría que ningún cliente usa el campo antiguo, se retira (o se avanza a `/v2/` si es un cambio estructural mayor).

Para validar contratos antes de desplegar, los equipos usan **Consumer-Driven Contract Testing** (como Pact) y validación estricta de esquemas OpenAPI, GraphQL o Protobuf en CI.

### 13.2 Tendencias arquitectónicas en 2025–2026

- **Monolitos modulares como punto de partida:** tras una década de sobreingeniería en microservicios innecesarios, la industria prioriza monolitos modulares tipados con límites estrictos y extracción selectiva solo ante cuellos de botella medidos.
- **Platform Engineering y *Golden Paths*:** en lugar de exigir que cada equipo configure infraestructura desde cero, los equipos de plataforma ofrecen *Internal Developer Platforms* (IDPs) con plantillas estandarizadas de observabilidad, seguridad y despliegue (ver [[libro:10-devops#platform-engineering]]).
- **Arquitecturas *event-driven* en el *edge* y serverless:** las colas, *workflows* duraderos y funciones en el borde permiten ejecutar procesamiento asíncrono y enrutamiento cerca del usuario con escalado a cero y menor latencia.
- **IA en decisiones arquitectónicas:** en 2025–2026, los asistentes de IA aceleran la redacción de ADRs, el análisis de dependencias entre módulos, la detección de deriva arquitectónica y la generación de pruebas de contrato; sin embargo, la evaluación de compromisos de negocio, consistencia y coste operativo sigue siendo responsabilidad del arquitecto e ingeniero revisor (ver [[libro:16-conceptos-emergentes#ia-en-ingenieria]]).

| Práctica de evolución | Propósito | Cuándo aplicarla |
|-----------------------|-----------|------------------|
| Cambios aditivos opcionales | Evolucionar sin versionar URL | Nuevos atributos en respuestas JSON |
| *Expand and Contract* | Migrar esquemas sin *downtime* | Renombrar columnas o campos en uso activo |
| Versionado explícito (`/v2/`) | Cambios semánticos incompatibles | Rediseño completo de recursos o autenticación |
| *Contract Testing* en CI | Detectar roturas antes del *deploy* | Múltiples equipos o clientes desacoplados |

### Ideas clave

- Todo cambio que elimine campos, cambie tipos o endurezca validaciones de entrada rompe la compatibilidad hacia atrás.
- *Expand and Contract* permite evolucionar esquemas de API y bases de datos con cero tiempo de inactividad.
- Las tendencias actuales priorizan simplicidad operativa (monolitos modulares, *golden paths*) y validación automatizada de contratos.

### Autoevaluación rápida

1. Necesitas reemplazar la propiedad `nombreCompleto: string` de un endpoint público por `nombre` y `apellido` sin romper aplicaciones móviles antiguas en circulación. ¿Cómo aplicarías *Expand and Contract*?
2. ¿Por qué el enfoque *Platform Engineering* complementa bien a las arquitecturas modulares en organizaciones con varios equipos de producto?
