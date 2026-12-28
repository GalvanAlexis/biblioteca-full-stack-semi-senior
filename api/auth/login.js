// POST /api/auth/login - inicio de sesión del editor con cookie firmada.

import { obtenerDb } from '../../lib/db.js';
import { ErrorAplicacion } from '../../lib/errores.js';
import { loginSchema } from '../../lib/esquemas.js';
import {
  crearManejador,
  enviarJson,
  exigirMetodo,
  leerCuerpoJson,
} from '../../lib/http.js';
import { limitarPeticiones } from '../../lib/limites.js';
import {
  MENSAJE_CREDENCIALES_INVALIDAS,
  crearCookieDeSesion,
  usuarioAdmin,
  verificarCredenciales,
} from '../../lib/sesion.js';
import { validar } from '../../lib/validacion.js';

export default crearManejador(async (req, res) => {
  exigirMetodo(req, ['POST']);
  const cuerpo = await leerCuerpoJson(req);
  const { username, password } = validar(loginSchema, cuerpo);
  const db = obtenerDb();

  const limite = await limitarPeticiones(db, req, {
    clave: 'login',
    maximo: 5,
    ventanaSegundos: 15 * 60,
    mensaje:
      'Demasiados intentos de inicio de sesión. Espera unos minutos antes de volver a intentarlo.',
  });

  const valido = await verificarCredenciales(username, password);
  if (!valido) {
    console.warn('[auth] Intento de inicio de sesión fallido', {
      ip: limite.ip,
      username,
    });
    throw new ErrorAplicacion({
      status: 401,
      codigo: 'credenciales_invalidas',
      mensaje: MENSAJE_CREDENCIALES_INVALIDAS,
    });
  }

  // Un login correcto reinicia el contador de intentos de esa IP.
  await db.kv.del(limite.clave);
  const cookie = crearCookieDeSesion(req, usuarioAdmin());
  enviarJson(
    res,
    200,
    { authed: true, username: usuarioAdmin() },
    { 'Set-Cookie': cookie },
  );
});
