// Portada de la biblioteca: progreso total y estantería con los 18 volúmenes.

import { CATALOGO, numeroLibro } from './catalog.js';
import { iniciarSesionUI } from './auth-ui.js';
import { calcularPorcentaje, obtenerSeccionesLeidas } from './progress.js';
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

function estadoPorPorcentaje(pct) {
  if (pct === 0) return 'Sin empezar';
  if (pct >= 100) return 'Completo';
  return 'En curso';
}

function crearTarjetaDisponible(libroCatalogo, info) {
  const slugsValidos = new Set(info.sections.map((s) => s.slug));
  const leidas = obtenerSeccionesLeidas(info.bookId).filter((slug) =>
    slugsValidos.has(slug),
  );
  const total = info.sections.length;
  const pct = calcularPorcentaje(leidas.length, total);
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
  let totalSecciones = 0;
  let totalLeidas = 0;

  for (const info of manifiesto.libros) {
    const slugsValidos = new Set(info.sections.map((s) => s.slug));
    const leidas = obtenerSeccionesLeidas(info.bookId).filter((slug) =>
      slugsValidos.has(slug),
    );
    totalSecciones += info.sections.length;
    totalLeidas += leidas.length;
  }

  const pctTotal = calcularPorcentaje(totalLeidas, totalSecciones);
  elementos.pctTotal.textContent = String(pctTotal);
  elementos.barraTotalRelleno.style.width = `${pctTotal}%`;
  elementos.barraTotal.setAttribute('aria-valuenow', String(pctTotal));
  elementos.barraTotal.setAttribute('aria-valuetext', `${pctTotal} %`);
  elementos.detalleTotal.textContent =
    totalSecciones > 0
      ? `${totalLeidas} de ${totalSecciones} secciones leídas · ${manifiesto.libros.length} de ${CATALOGO.length} libros disponibles`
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
    const respuesta = await fetch('/content/libros.json', {
      cache: 'no-cache',
    });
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

function refrescarSiVisible() {
  if (manifiesto) renderizar();
}

iniciarSesionUI();
elementos.btnReintentar.addEventListener('click', cargarBiblioteca);
window.addEventListener('pageshow', refrescarSiVisible);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refrescarSiVisible();
});
window.addEventListener('storage', (evento) => {
  if (evento.key && evento.key.startsWith('biblioteca:')) refrescarSiVisible();
});

cargarBiblioteca();
