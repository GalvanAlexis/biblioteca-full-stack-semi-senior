// Portada de la biblioteca: progreso total y estantería con los 18 volúmenes.
// Los porcentajes se consultan a la API pública (/api/progress/total).

import { CATALOGO, numeroLibro } from './catalog.js';
import { iniciarSesionUI } from './auth-ui.js';
import { cargarProgresoTotal, porcentajeDeLibro } from './progress.js';
import { escaparHtml } from './util.js';

const elementos = {
  pctTotal: document.getElementById('pct-total'),
  barraTotal: document.getElementById('barra-total'),
  barraTotalRelleno: document.getElementById('barra-total-relleno'),
  detalleTotal: document.getElementById('detalle-total'),
  estadoCarga: document.getElementById('estado-carga'),
  rejilla: document.getElementById('rejilla-libros'),
  error: document.getElementById('error-biblioteca'),
  btnReintentar: document.getElementById('btn-reintentar'),
};

let manifiesto = null;
let totalEnMemoria = null;

function obtenerTotal() {
  return (
    totalEnMemoria ?? {
      percent: 0,
      readSections: 0,
      totalSections: 0,
      books: [],
    }
  );
}

function estadoPorPorcentaje(pct) {
  if (pct === 0) return 'Sin empezar';
  if (pct >= 100) return 'Completo';
  return 'En curso';
}

function crearTarjetaDisponible(libroCatalogo, info) {
  const total = info.sections.length;
  const pct = porcentajeDeLibro(info.bookId) ?? 0;
  const estado = estadoPorPorcentaje(pct);
  const numero = numeroLibro(libroCatalogo.number);
  const minutos =
    info.estimatedMinutes > 0 ? ` · ${info.estimatedMinutes} min` : '';
  const etiqueta = `Libro ${numero}: ${libroCatalogo.title}. ${pct} % leído, ${estado.toLowerCase()}. Abrir libro.`;

  return `
    <a
      class="tarjeta-libro tarjeta-libro--disponible"
      href="/leer?libro=${encodeURIComponent(libroCatalogo.slug)}"
      aria-label="${escaparHtml(etiqueta)}"
    >
      <span class="tarjeta-libro__lomo" aria-hidden="true">
        <span class="tarjeta-libro__numero">${numero}</span>
      </span>
      <span class="tarjeta-libro__cuerpo">
        <span class="tarjeta-libro__meta">
          <span class="tarjeta-libro__etiqueta">Disponible</span>
          <span class="tarjeta-libro__estado">${escaparHtml(estado)}</span>
        </span>
        <span class="tarjeta-libro__titulo">${escaparHtml(libroCatalogo.title)}</span>
        <span class="tarjeta-libro__pie">
          <span
            class="barra-progreso barra-progreso--mini"
            role="progressbar"
            aria-label="Progreso del libro ${numero}"
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow="${pct}"
          >
            <span class="barra-progreso__relleno" style="width: ${pct}%"></span>
          </span>
          <span class="tarjeta-libro__pct">${pct} %</span>
        </span>
        <span class="tarjeta-libro__detalle">${total} secciones${minutos}</span>
      </span>
    </a>
  `;
}

function crearTarjetaProxima(libroCatalogo) {
  const numero = numeroLibro(libroCatalogo.number);
  return `
    <div class="tarjeta-libro tarjeta-libro--proxima" aria-disabled="true">
      <span class="tarjeta-libro__lomo" aria-hidden="true">
        <span class="tarjeta-libro__numero">${numero}</span>
      </span>
      <span class="tarjeta-libro__cuerpo">
        <span class="tarjeta-libro__meta">
          <span class="tarjeta-libro__estado">Próximamente</span>
        </span>
        <span class="tarjeta-libro__titulo">${escaparHtml(libroCatalogo.title)}</span>
      </span>
    </div>
  `;
}

function renderizar() {
  if (!manifiesto) return;

  const porSlug = new Map(
    manifiesto.libros.map((libro) => [libro.bookId, libro]),
  );
  const total = obtenerTotal();
  const pctTotal = total.percent;
  elementos.pctTotal.textContent = String(pctTotal);
  elementos.barraTotalRelleno.style.width = `${pctTotal}%`;
  elementos.barraTotal.setAttribute('aria-valuenow', String(pctTotal));
  elementos.barraTotal.setAttribute('aria-valuetext', `${pctTotal} %`);
  elementos.detalleTotal.textContent =
    total.totalSections > 0
      ? `${total.readSections} de ${total.totalSections} secciones leídas · ${manifiesto.libros.length} de ${CATALOGO.length} libros disponibles`
      : 'Todavía no hay libros disponibles.';

  elementos.rejilla.innerHTML = CATALOGO.map((libroCatalogo) => {
    const info = porSlug.get(libroCatalogo.slug);
    return info
      ? crearTarjetaDisponible(libroCatalogo, info)
      : crearTarjetaProxima(libroCatalogo);
  }).join('');
}

async function cargarBiblioteca() {
  elementos.error.hidden = true;
  elementos.rejilla.hidden = true;
  elementos.estadoCarga.hidden = false;
  elementos.estadoCarga.textContent = 'Cargando biblioteca…';

  try {
    const [respuesta] = await Promise.all([
      fetch('/content/libros.json', { cache: 'no-cache' }),
      cargarProgresoTotal()
        .then((total) => {
          totalEnMemoria = total;
        })
        .catch((error) => {
          console.error('No se pudo cargar el progreso total:', error);
          totalEnMemoria = null;
        }),
    ]);
    if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
    const datos = await respuesta.json();
    if (!datos || !Array.isArray(datos.libros))
      throw new Error('Manifiesto inválido');

    manifiesto = datos;
    renderizar();
    elementos.estadoCarga.hidden = true;
    elementos.rejilla.hidden = false;
  } catch (error) {
    console.error('No se pudo cargar la biblioteca:', error);
    manifiesto = null;
    elementos.estadoCarga.hidden = true;
    elementos.error.hidden = false;
  }
}

async function refrescarProgreso() {
  try {
    totalEnMemoria = await cargarProgresoTotal();
  } catch (error) {
    console.error('No se pudo actualizar el progreso total:', error);
  }
  if (manifiesto) renderizar();
}

function refrescarSiVisible() {
  if (!manifiesto) return;
  renderizar();
  void refrescarProgreso();
}

iniciarSesionUI();
elementos.btnReintentar.addEventListener('click', cargarBiblioteca);
window.addEventListener('pageshow', refrescarSiVisible);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refrescarSiVisible();
});
window.addEventListener('biblioteca:progreso', () => {
  void refrescarProgreso();
});

cargarBiblioteca();
