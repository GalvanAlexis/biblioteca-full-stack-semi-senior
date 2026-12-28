// GET /api/auth/me - estado de la sesión actual.

import { crearManejador, enviarJson, exigirMetodo } from '../../lib/http.js';
import { sesionDePeticion } from '../../lib/sesion.js';

export default crearManejador(async (req, res) => {
  exigirMetodo(req, ['GET']);
  const sesion = sesionDePeticion(req);
  if (!sesion) {
    enviarJson(res, 200, { authed: false });
    return;
  }
  enviarJson(res, 200, { authed: true, username: sesion.sub });
});
