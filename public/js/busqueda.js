// Buscador global de la biblioteca (ISS-032).
// Busca por título de libro, número de volumen y título de sección,
// ignorando mayúsculas, acentos y signos de puntuación.

import { CATALOGO, numeroLibro } from './catalog.js';
import { calcularPorcentaje, obtenerSeccionesLeidas } from './progress.js';

/**
 * Normaliza texto para comparación: minúsculas, sin tildes ni signos,
 * espacios colapsados.
 * @param {string} texto
 * @returns {string}
 */
export function normalizarTexto(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Divide la consulta en palabras (la frase se conserva como varios tokens).
 * @param {string} consulta
 * @returns {string[]}
 */
export function tokensDeConsulta(consulta) {
  return String(consulta ?? '')
    .trim()
    .split(/\s+/)
    .filter((tokeno) => tokeno.length > 0);
}

/**
 * Indica si todos los tokens aparecen en el texto (sinónimos por
 * subcadena: «base» coincide con «bases»).
 * @param {string} texto
 * @param {string[]} tokens
 * @returns {boolean}
 */
export function coincide(texto, tokens) {
  if (!tokens || tokens.length === 0) return true;
  const normalizado = normalizarTexto(texto);
  return tokens.every((tokeno) =>
    normalizado.includes(normalizarTexto(tokeno)),
  );
}

/**
 * Devuelve los resultados de búsqueda para una consulta sobre el índice.
 * Cada libro puede coincidir por su título o por su número; cada sección
 * por su título.
 * @param {string} consulta
 * @param {{ libros: Array<object> }} indice
 * @returns {Array<object>}
 */
export function buscarResultados(consulta, indice) {
  const tokens = tokensDeConsulta(consulta);
  if (tokens.length === 0) return [];

  const resultados = [];
  for (const libro of indice.libros) {
    if (coincide(libro.titulo, tokens) || coincide(libro.numero, tokens)) {
      resultados.push({
        tipo: 'libro',
        libro,
        seccion: null,
        titulo: libro.titulo,
      });
    }
    for (const seccion of libro.secciones ?? []) {
      if (coincide(seccion.titulo, tokens)) {
        resultados.push({
          tipo: 'seccion',
          libro,
          seccion,
          titulo: seccion.titulo,
        });
      }
    }
  }
  return resultados;
}

// ---------------------------------------------------------------------------
// Índice de búsqueda (catálogo + secciones del manifiesto) e interfaz.
// ---------------------------------------------------------------------------

let dialogo = null;
let indice = null;

async function cargarIndice() {
  const libros = CATALOGO.map((cat) => ({
    numero: numeroLibro(cat.number),
    slug: cat.slug,
    titulo: cat.title,
    disponible: false,
    porcentaje: 0,
    secciones: [],
  }));

  try {
    const respuesta = await fetch('/content/libros.json', {
      cache: 'no-cache',
    });
    if (!respuesta.ok) return libros;
    const datos = await respuesta.json();
    if (!datos || !Array.isArray(datos.libros)) return libros;

    const porSlug = new Map(datos.libros.map((info) => [info.bookId, info]));
    for (const libro of libros) {
      const info = porSlug.get(libro.slug);
      if (!info) continue;
      const slugsValidos = new Set(info.sections.map((s) => s.slug));
      const leidas = obtenerSeccionesLeidas(info.bookId).filter((slug) =>
        slugsValidos.has(slug),
      );
      libro.disponible = true;
      libro.secciones = info.sections.map((s) => ({
        slug: s.slug,
        titulo: s.title,
      }));
      libro.porcentaje = calcularPorcentaje(
        leidas.length,
        info.sections.length,
      );
    }
  } catch {
    // Sin manifiesto: el índice queda con títulos de libros únicamente.
  }

  return { libros };
}

function hrefDeResultado(resultado) {
  if (resultado.tipo === 'seccion') {
    return `/leer?libro=${encodeURIComponent(resultado.libro.slug)}#${encodeURIComponent(resultado.seccion.slug)}`;
  }
  return `/leer?libro=${encodeURIComponent(resultado.libro.slug)}`;
}

function textoDeResultado(resultado) {
  const partes = [
    `${resultado.tipo === 'seccion' ? 'Sección' : 'Libro'} ${resultado.libro.numero} · ${resultado.titulo}`,
  ];
  if (!resultado.libro.disponible) partes.push('Próximamente');
  partes.push(`${resultado.libro.porcentaje} %`);
  return partes.join(' · ');
}

function renderizarResultados() {
  const input = document.getElementById('busqueda-input');
  const contenedor = document.getElementById('resultados-busqueda');
  const mensajeVacio = document.getElementById('busqueda-vacio');
  if (!input || !contenedor || !indice) return;

  const consulta = input.value;
  const tokens = tokensDeConsulta(consulta);
  if (tokens.length === 0) {
    contenedor.hidden = true;
    if (mensajeVacio) mensajeVacio.hidden = false;
    return;
  }
  if (mensajeVacio) mensajeVacio.hidden = true;

  const resultados = buscarResultados(consulta, indice);
  contenedor.replaceChildren();
  contenedor.hidden = resultados.length === 0;

  for (const resultado of resultados) {
    const enlace = document.createElement('a');
    enlace.className = 'resultado-busqueda';
    enlace.href = hrefDeResultado(resultado);
    enlace.textContent = textoDeResultado(resultado);
    enlace.setAttribute(
      'aria-label',
      `${textoDeResultado(resultado)}. Abre el libro o la sección.`,
    );
    contenedor.appendChild(enlace);
  }
}

function construirDialogo() {
  const contenedor = document.createElement('dialog');
  contenedor.className = 'dialogo';
  contenedor.id = 'dialogo-busqueda';
  contenedor.setAttribute('aria-labelledby', 'dialogo-busqueda-titulo');
  contenedor.innerHTML = `
    <div class="dialogo__caja">
      <p class="sobretitulo">Buscar en la biblioteca</p>
      <h2 class="dialogo__titulo" id="dialogo-busqueda-titulo">Búsqueda global</h2>
      <p class="dialogo__texto">
        Busca por título de libro, número de volumen o título de sección.
        La búsqueda ignora mayúsculas y tildes.
      </p>
      <label class="campo" for="busqueda-input">
        <span class="campo__etiqueta">Palabra clave o frase</span>
        <input
          class="campo__control"
          id="busqueda-input"
          name="busqueda"
          type="search"
          autocomplete="off"
        >
      </label>
      <p class="dialogo__texto" id="busqueda-vacio" hidden>
        Escribe al menos una palabra para buscar.
      </p>
      <div class="resultados-busqueda" id="resultados-busqueda" hidden></div>
    </div>
  `;
  document.body.appendChild(contenedor);

  const input = contenedor.querySelector('#busqueda-input');
  input.addEventListener('input', renderizarResultados);

  contenedor.addEventListener('click', (evento) => {
    if (evento.target === contenedor) contenedor.close();
  });

  return contenedor;
}

function abrirDialogoBusqueda() {
  if (!indice) {
    void cargarIndice().then((indiceCargado) => {
      indice = indiceCargado;
      mostrarDialogo();
    });
    return;
  }
  mostrarDialogo();
}

function mostrarDialogo() {
  if (!dialogo) dialogo = construirDialogo();
  dialogo.showModal();
  const input = dialogo.querySelector('#busqueda-input');
  input?.focus();
}

function enlazarEventosBusqueda() {
  document.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-accion="buscar"]');
    if (!boton || dialogo?.open) return;
    abrirDialogoBusqueda();
  });
}

function iniciarBusquedaUI() {
  enlazarEventosBusqueda();
  void cargarIndice().then((indiceCargado) => {
    indice = indiceCargado;
  });
}

if (typeof document !== 'undefined') {
  iniciarBusquedaUI();
}
