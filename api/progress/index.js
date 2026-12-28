// GET    /api/progress?book=<slug>  (público: solo porcentajes y contadores)
// POST   /api/progress              (solo editor; body { bookId, sectionId })
// DELETE /api/progress              (solo editor; body { bookId, sectionId })

import {
  exigirLibroCatalogo,
  exigirSeccionCatalogo,
  obtenerCatalogo,
} from '../../lib/catalogo.js';
import { obtenerDb } from '../../lib/db.js';
import { consultaLibroSchema, progresoSchema } from '../../lib/esquemas.js';
import {
  crearManejador,
  enviarJson,
  enviarSinContenido,
  exigirMetodo,
  leerCuerpoJson,
  parametroQuery,
} from '../../lib/http.js';
import { limitarPeticiones } from '../../lib/limites.js';
import { calcularPorcentaje } from '../../lib/progreso.js';
import { requireAuth, usuarioAdmin } from '../../lib/sesion.js';
import { validar } from '../../lib/validacion.js';

function slugsLeidosValidos(libro, leidos) {
  const conjunto = new Set(leidos);
  return libro.sections
    .map((seccion) => seccion.slug)
    .filter((slug) => conjunto.has(slug));
}

export default crearManejador(async (req, res) => {
  const metodo = exigirMetodo(req, ['GET', 'POST', 'DELETE']);
  const db = obtenerDb();
  const catalogo = obtenerCatalogo();

  if (metodo === 'GET') {
    await limitarPeticiones(db, req, {
      clave: 'publico-progreso',
      maximo: 300,
      ventanaSegundos: 60,
      mensaje: 'Demasiadas solicitudes. Inténtalo de nuevo en un minuto.',
    });
    const { book } = validar(consultaLibroSchema, {
      book: parametroQuery(req, 'book'),
    });
    const libro = exigirLibroCatalogo(catalogo, book, 'book');
    const leidos = await db.getReadSections(usuarioAdmin(), book);
    const validos = slugsLeidosValidos(libro, leidos);
    const totalSections = libro.sections.length;
    enviarJson(res, 200, {
      bookId: book,
      totalSections,
      readSections: validos.length,
      percent: calcularPorcentaje(validos.length, totalSections),
      readSectionIds: validos,
    });
    return;
  }

  const sesion = requireAuth(req);
  const cuerpo = await leerCuerpoJson(req);
  const datos = validar(progresoSchema, cuerpo);
  exigirSeccionCatalogo(catalogo, datos.bookId, datos.sectionId);

  if (metodo === 'POST') {
    await db.setSectionRead(sesion.sub, datos);
  } else {
    await db.setSectionUnread(sesion.sub, datos);
  }
  enviarSinContenido(res, 204);
});
