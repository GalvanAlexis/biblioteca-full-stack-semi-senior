// Errores de aplicación con forma uniforme para la API HTTP.
// Cada error lleva status, código legible por máquina y mensaje para el cliente.

export class ErrorAplicacion extends Error {
  /**
   * @param {{ status?: number, codigo?: string, mensaje?: string, detalles?: Array<{ field?: string, message: string }>, headers?: Record<string, string> }} [opciones]
   */
  constructor(opciones = {}) {
    const {
      status = 500,
      codigo = 'error_interno',
      mensaje = 'No se pudo completar la operación.',
      detalles,
      headers = {},
    } = opciones;
    super(mensaje);
    this.name = 'ErrorAplicacion';
    this.status = status;
    this.codigo = codigo;
    this.mensaje = mensaje;
    this.detalles = detalles;
    this.headers = headers;
  }
}

export class ErrorValidacion extends ErrorAplicacion {
  /**
   * @param {string} mensaje
   * @param {Array<{ field?: string, message: string }>} [detalles]
   */
  constructor(mensaje = 'La solicitud no es válida.', detalles = []) {
    super({
      status: 400,
      codigo: 'validacion',
      mensaje,
      detalles,
    });
    this.name = 'ErrorValidacion';
  }
}

export class ErrorNoAutenticado extends ErrorAplicacion {
  constructor(mensaje = 'Sesión no válida o expirada.') {
    super({ status: 401, codigo: 'no_autenticado', mensaje });
    this.name = 'ErrorNoAutenticado';
  }
}

export class ErrorNoEncontrado extends ErrorAplicacion {
  /**
   * @param {string} mensaje
   * @param {string} [codigo]
   */
  constructor(mensaje = 'Recurso no encontrado.', codigo = 'no_encontrado') {
    super({ status: 404, codigo, mensaje });
    this.name = 'ErrorNoEncontrado';
  }
}

export class ErrorConflicto extends ErrorAplicacion {
  /**
   * @param {string} codigo
   * @param {string} mensaje
   */
  constructor(codigo, mensaje) {
    super({ status: 409, codigo, mensaje });
    this.name = 'ErrorConflicto';
  }
}

export class ErrorLimite extends ErrorAplicacion {
  /**
   * @param {string} mensaje
   * @param {Record<string, string>} [headers]
   */
  constructor(mensaje, headers = {}) {
    super({ status: 429, codigo: 'demasiados_intentos', mensaje, headers });
    this.name = 'ErrorLimite';
  }
}
