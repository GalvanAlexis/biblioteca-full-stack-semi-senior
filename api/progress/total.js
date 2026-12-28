// GET /api/progress/total - progreso agregado de la biblioteca (público).
// Fórmula: round(100 * suma(readSections) / suma(totalSections)).

import { obtenerCatalogo } from '../../lib/catalogo.js';
import { obtenerDb } from '../../lib/db.js';
import { crearManejador, enviarJson, exigirMetodo } from '../../lib/http.js';
import { limitarPeticiones } from '../../lib/limites.js';
import { calcularPorcentaje } from '../../lib/progreso.js';
import { usuarioAdmin } from '../../lib/sesion.js';

export default crearManejador(async (req, res) => {
  exigirMetodo(req, ['GET']);
  const db = obtenerDb();
  await limitarPeticiones(db, req, {
    clave: 'publico-total',
    maximo: 300,
    ventanaSegundos: 60,
    mensaje: 'Demasiadas solicitudes. Inténtalo de nuevo en un minuto.',
  });

  const catalogo = obtenerCatalogo();
  const progreso = await db.getAllProgress(usuarioAdmin());

  let totalSections = 0;
  let readSections = 0;
  const books = [];

  for (const libro of catalogo.libros) {
    const totalLibro = libro.sections.length;
    const mapa = progreso[libro.bookId];
    const leidos = new Set(
      mapa && typeof mapa === 'object' ? Object.keys(mapa) : [],
    );
    const leidosValidos = libro.sections.filter((seccion) =>
      leidos.has(seccion.slug),
    ).length;
    totalSections += totalLibro;
    readSections += leidosValidos;
    books.push({
      bookId: libro.bookId,
      title: libro.title,
      totalSections: totalLibro,
      readSections: leidosValidos,
      percent: calcularPorcentaje(leidosValidos, totalLibro),
    });
  }

  enviarJson(res, 200, {
    percent: calcularPorcentaje(readSections, totalSections),
    books,
    readSections,
    totalSections,
  });
});
