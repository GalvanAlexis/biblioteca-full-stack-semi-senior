// GET /api/highlights?book=<slug>  (solo editor)
// POST /api/highlights              (solo editor)

import {
  obtenerCatalogo,
  exigirLibroCatalogo,
  exigirSeccionCatalogo,
} from '../../lib/catalogo.js';
import { obtenerDb } from '../../lib/db.js';
import {
  consultaLibroSchema,
  crearRemarqueSchema,
} from '../../lib/esquemas.js';
import {
  crearManejador,
  enviarJson,
  exigirMetodo,
  leerCuerpoJson,
  parametroQuery,
} from '../../lib/http.js';
import { serializarRemarque } from '../../lib/remarques.js';
import { requireAuth } from '../../lib/sesion.js';
import { validar } from '../../lib/validacion.js';

export default crearManejador(async (req, res) => {
  const metodo = exigirMetodo(req, ['GET', 'POST']);
  const sesion = requireAuth(req);
  const db = obtenerDb();
  const catalogo = obtenerCatalogo();

  if (metodo === 'GET') {
    const { book } = validar(consultaLibroSchema, {
      book: parametroQuery(req, 'book'),
    });
    exigirLibroCatalogo(catalogo, book, 'book');
    const highlights = await db.getHighlights(sesion.sub, book);
    enviarJson(res, 200, { highlights: highlights.map(serializarRemarque) });
    return;
  }

  const cuerpo = await leerCuerpoJson(req);
  const datos = validar(crearRemarqueSchema, cuerpo);
  exigirSeccionCatalogo(catalogo, datos.bookId, datos.sectionId);
  const highlight = await db.createHighlight(sesion.sub, datos);
  enviarJson(res, 201, { highlight: serializarRemarque(highlight) });
});
