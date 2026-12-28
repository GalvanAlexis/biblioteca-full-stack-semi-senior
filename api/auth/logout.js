// POST /api/auth/logout - cierre de sesión (elimina la cookie).

import {
  crearManejador,
  enviarSinContenido,
  exigirMetodo,
} from '../../lib/http.js';
import { crearCookieDeCierre } from '../../lib/sesion.js';

export default crearManejador(async (req, res) => {
  exigirMetodo(req, ['POST']);
  enviarSinContenido(res, 204, { 'Set-Cookie': crearCookieDeCierre(req) });
});
