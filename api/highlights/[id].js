// PATCH  /api/highlights/:id  body: { color }  (solo editor)
// DELETE /api/highlights/:id                   (solo editor, idempotente)

import { obtenerDb } from '../../lib/db.js';
import {
  crearManejador,
  enviarJson,
  enviarSinContenido,
  exigirMetodo,
  leerCuerpoJson,
  parametroQuery,
} from '../../lib/http.js';
import { serializarRemarque } from '../../lib/remarques.js';
import { requireAuth } from '../../lib/sesion.js';

export default crearManejador(async (req, res) => {
  const metodo = exigirMetodo(req, ['PATCH', 'DELETE']);
  const sesion = requireAuth(req);
  const db = obtenerDb();
  const id = parametroQuery(req, 'id');

  if (metodo === 'DELETE') {
    await db.deleteHighlight(sesion.sub, id);
    enviarSinContenido(res, 204);
    return;
  }

  const cuerpo = await leerCuerpoJson(req);
  const highlight = await db.updateHighlight(sesion.sub, id, cuerpo);
  enviarJson(res, 200, { highlight: serializarRemarque(highlight) });
});
