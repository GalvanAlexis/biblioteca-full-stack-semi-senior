// Sesión de editor contra /api/auth (cookie httpOnly firmada en servidor).
// El estado se guarda en memoria y se sincroniza con GET /api/auth/me.
// `esEditor()` es síncrono para que la UI pueda pintar sin esperar a la red.

const estado = {
  authed: false,
  username: null,
  inicializado: false,
};

function notificarSesion() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('biblioteca:sesion', {
      detail: { authed: estado.authed, username: estado.username },
    }),
  );
}

function aplicarEstado(datos) {
  const authed = Boolean(datos?.authed);
  estado.authed = authed;
  estado.username =
    authed && typeof datos?.username === 'string' ? datos.username : null;
  estado.inicializado = true;
}

async function pedirJson(url, opciones = {}) {
  const headers = { Accept: 'application/json' };
  if (opciones.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  let respuesta;
  try {
    respuesta = await fetch(url, {
      credentials: 'same-origin',
      ...opciones,
      headers,
    });
  } catch {
    const error = new Error(
      'No se pudo conectar con el servidor. Inténtalo de nuevo.',
    );
    error.status = 0;
    throw error;
  }

  if (respuesta.status === 204) return { status: 204, cuerpo: null };

  let cuerpo = null;
  try {
    cuerpo = await respuesta.json();
  } catch {
    cuerpo = null;
  }
  return { status: respuesta.status, cuerpo };
}

/**
 * Indica si hay sesión de editor (estado en memoria).
 * @returns {boolean}
 */
export function esEditor() {
  return estado.authed;
}

/**
 * Nombre del editor autenticado o null.
 * @returns {string | null}
 */
export function usuarioEditor() {
  return estado.username;
}

/**
 * Indica si la sesión ya se consultó al menos una vez.
 * @returns {boolean}
 */
export function sesionInicializada() {
  return estado.inicializado;
}

/**
 * Sincroniza el estado con GET /api/auth/me. No lanza en errores de red:
 * ante un fallo se mantiene el estado actual (visitante por defecto).
 * @returns {Promise<{ authed: boolean, username: string | null }>}
 */
export async function inicializarSesion() {
  try {
    const { status, cuerpo } = await pedirJson('/api/auth/me');
    if (status === 200 && cuerpo && typeof cuerpo.authed === 'boolean') {
      aplicarEstado(cuerpo);
    } else {
      estado.inicializado = true;
    }
  } catch {
    estado.inicializado = true;
  }
  notificarSesion();
  return { authed: estado.authed, username: estado.username };
}

/**
 * Inicia sesión como editor.
 * @param {string} username
 * @param {string} password
 * @returns {Promise<{ ok: true } | { ok: false, mensaje: string }>}
 */
export async function iniciarSesion(username, password) {
  const usuario = String(username ?? '').trim();
  const clave = String(password ?? '');
  if (!usuario) {
    return { ok: false, mensaje: 'Escribe el usuario de editor.' };
  }
  if (!clave) {
    return { ok: false, mensaje: 'Escribe la contraseña de editor.' };
  }

  try {
    const { status, cuerpo } = await pedirJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: usuario, password: clave }),
    });

    if (status === 200 && cuerpo?.authed) {
      aplicarEstado(cuerpo);
      notificarSesion();
      return { ok: true };
    }

    if (status === 429) {
      return {
        ok: false,
        mensaje:
          cuerpo?.error?.message ??
          'Demasiados intentos. Espera unos minutos antes de volver a intentarlo.',
      };
    }

    if (status === 401) {
      return {
        ok: false,
        mensaje: 'Credenciales inválidas. Comprueba usuario y contraseña.',
      };
    }

    if (status === 500 && cuerpo?.error?.code === 'configuracion') {
      return {
        ok: false,
        mensaje: 'El modo editor no está configurado en el servidor.',
      };
    }

    return {
      ok: false,
      mensaje:
        cuerpo?.error?.message ??
        'No se pudo iniciar sesión. Inténtalo de nuevo.',
    };
  } catch (error) {
    return {
      ok: false,
      mensaje:
        error?.message ?? 'No se pudo iniciar sesión. Inténtalo de nuevo.',
    };
  }
}

/**
 * Cierra la sesión de editor en el servidor y limpia el estado local.
 * @returns {Promise<void>}
 */
export async function cerrarSesion() {
  try {
    await pedirJson('/api/auth/logout', { method: 'POST' });
  } catch {
    // Aunque falle la red, limpiamos el estado local de la interfaz.
  }
  aplicarEstado({ authed: false });
  notificarSesion();
}
