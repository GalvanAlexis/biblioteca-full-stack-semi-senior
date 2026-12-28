// Buscador global de la biblioteca (ISS-032 + búsqueda full-text).
// Busca por título de libro, número de volumen, título de sección,
// subtítulos y contenido completo de cada lección, ordenando por relevancia
// y mostrando un extracto de contexto.

import { CATALOGO, numeroLibro } from './catalog.js';
import { cargarProgresoTotal, porcentajeDeLibro } from './progress.js';

const MAX_RESULTADOS_UI = 30;
const LONGITUD_EXTRACTO = 150;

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
 * Divide la consulta en palabras (conservando orden para detectar frase).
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

function contarApariciones(textoNormalizado, tokeno) {
  if (!tokeno || !textoNormalizado) return 0;
  let total = 0;
  let pos = 0;
  while ((pos = textoNormalizado.indexOf(tokeno, pos)) !== -1) {
    total += 1;
    pos += tokeno.length;
  }
  return total;
}

/**
 * Extrae un fragmento legible alrededor de la primera coincidencia de frase o token.
 * @param {string} textoOriginal
 * @param {string} fraseNorm
 * @param {string[]} tokensNorm
 * @returns {string}
 */
export function extraerContexto(textoOriginal, fraseNorm, tokensNorm) {
  const texto = String(textoOriginal ?? '').trim();
  if (!texto) return '';

  const lower = texto.toLowerCase();
  const sinTildes = lower.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  let indice = -1;
  if (fraseNorm.length >= 3) {
    indice = sinTildes.indexOf(fraseNorm);
  }
  if (indice === -1) {
    for (const tokeno of tokensNorm) {
      const pos = sinTildes.indexOf(tokeno);
      if (pos !== -1) {
        indice = pos;
        break;
      }
    }
  }
  if (indice === -1) return '';

  const mitad = Math.floor(LONGITUD_EXTRACTO / 2);
  let inicio = Math.max(0, indice - mitad);
  let fin = Math.min(texto.length, inicio + LONGITUD_EXTRACTO);

  if (inicio > 0) {
    const espacio = texto.indexOf(' ', inicio);
    if (espacio !== -1 && espacio < indice) inicio = espacio + 1;
  }
  if (fin < texto.length) {
    const espacio = texto.lastIndexOf(' ', fin);
    if (espacio > indice) fin = espacio;
  }

  const prefijo = inicio > 0 ? '…' : '';
  const sufijo = fin < texto.length ? '…' : '';
  return `${prefijo}${texto.slice(inicio, fin).trim()}${sufijo}`;
}

function puntuarSeccion(seccion, fraseNorm, tokensNorm) {
  const tituloNorm = normalizarTexto(seccion.titulo);
  const subsNorm = normalizarTexto((seccion.subtitulos ?? []).join(' '));
  const textoNorm = normalizarTexto(seccion.texto ?? '');

  let puntaje = 0;

  if (tokensNorm.every((t) => tituloNorm.includes(t))) {
    puntaje += 100;
    if (fraseNorm && tituloNorm.includes(fraseNorm)) puntaje += 40;
  }

  if (subsNorm && tokensNorm.every((t) => subsNorm.includes(t))) {
    puntaje += 55;
    if (fraseNorm && subsNorm.includes(fraseNorm)) puntaje += 25;
  }

  if (textoNorm && tokensNorm.every((t) => textoNorm.includes(t))) {
    puntaje += 25;
    if (fraseNorm && textoNorm.includes(fraseNorm)) puntaje += 35;
    let frecuencia = 0;
    for (const t of tokensNorm) {
      frecuencia += Math.min(5, contarApariciones(textoNorm, t));
    }
    puntaje += frecuencia * 2;
  }

  // Si la consulta combina título + cuerpo (p. ej. "outbox eventos")
  if (puntaje === 0 && (subsNorm || textoNorm)) {
    const combinado = `${tituloNorm} ${subsNorm} ${textoNorm}`;
    if (tokensNorm.every((t) => combinado.includes(t))) {
      puntaje += 18;
    }
  }

  return puntaje;
}

/**
 * Devuelve los resultados de búsqueda ordenados por relevancia para una consulta.
 * @param {string} consulta
 * @param {{ libros: Array<object> }} indice
 * @returns {Array<object>}
 */
export function buscarResultados(consulta, indice) {
  const tokens = tokensDeConsulta(consulta);
  if (tokens.length === 0) return [];

  const tokensNorm = tokens
    .map((t) => normalizarTexto(t))
    .filter((t) => t.length > 0);
  if (tokensNorm.length === 0) return [];
  const fraseNorm = normalizarTexto(consulta);

  const resultados = [];
  for (const libro of indice.libros) {
    const coincideTituloLibro = coincide(libro.titulo, tokens);
    const coincideNumero = coincide(libro.numero, tokens);
    if (coincideTituloLibro || coincideNumero) {
      resultados.push({
        tipo: 'libro',
        libro,
        seccion: null,
        titulo: libro.titulo,
        extracto: '',
        puntaje: coincideTituloLibro ? 150 : 120,
      });
    }

    for (const seccion of libro.secciones ?? []) {
      const puntaje = puntuarSeccion(seccion, fraseNorm, tokensNorm);
      if (puntaje <= 0) continue;

      const extracto = seccion.texto
        ? extraerContexto(seccion.texto, fraseNorm, tokensNorm)
        : '';

      resultados.push({
        tipo: 'seccion',
        libro,
        seccion,
        titulo: seccion.titulo,
        extracto,
        puntaje,
      });
    }
  }

  resultados.sort((a, b) => b.puntaje - a.puntaje);
  return resultados;
}

// ---------------------------------------------------------------------------
// Índice de búsqueda (catálogo + manifiesto + contenido) e interfaz.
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
    const [respLibros, respFull] = await Promise.all([
      fetch('/content/libros.json', { cache: 'no-cache' }),
      fetch('/content/indice-busqueda.json', { cache: 'no-cache' }).catch(
        () => null,
      ),
      cargarProgresoTotal().catch(() => null),
    ]);
    if (!respLibros.ok) return { libros };
    const datos = await respLibros.json();
    if (!datos || !Array.isArray(datos.libros)) return { libros };

    let mapaTexto = new Map();
    if (respFull && respFull.ok) {
      const datosFull = await respFull.json().catch(() => null);
      if (datosFull && Array.isArray(datosFull.libros)) {
        mapaTexto = new Map(
          datosFull.libros.map((entry) => [
            entry.bookId,
            new Map((entry.sections ?? []).map((s) => [s.slug, s])),
          ]),
        );
      }
    }

    const porSlug = new Map(datos.libros.map((info) => [info.bookId, info]));
    for (const libro of libros) {
      const info = porSlug.get(libro.slug);
      if (!info) continue;
      libro.disponible = true;
      const seccionesFull = mapaTexto.get(info.bookId);
      libro.secciones = info.sections.map((s) => {
        const extra = seccionesFull?.get(s.slug);
        return {
          slug: s.slug,
          titulo: s.title,
          subtitulos: extra?.subheadings ?? [],
          texto: extra?.text ?? '',
        };
      });
      libro.porcentaje = porcentajeDeLibro(info.bookId) ?? 0;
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

function construirExtractoResaltado(extracto, tokens) {
  const p = document.createElement('span');
  p.className = 'resultado-busqueda__extracto';

  const limpios = tokens
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter((t) => t.length >= 2);
  if (limpios.length === 0) {
    p.textContent = extracto;
    return p;
  }

  const regex = new RegExp(`(${limpios.join('|')})`, 'gi');
  let ultimo = 0;
  let match;
  while ((match = regex.exec(extracto)) !== null) {
    if (match.index > ultimo) {
      p.appendChild(
        document.createTextNode(extracto.slice(ultimo, match.index)),
      );
    }
    const marca = document.createElement('mark');
    marca.className = 'resultado-busqueda__coincidencia';
    marca.textContent = match[0];
    p.appendChild(marca);
    ultimo = regex.lastIndex;
  }
  if (ultimo < extracto.length) {
    p.appendChild(document.createTextNode(extracto.slice(ultimo)));
  }
  return p;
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
    if (mensajeVacio) {
      mensajeVacio.textContent = 'Escribe al menos una palabra para buscar.';
      mensajeVacio.hidden = false;
    }
    return;
  }

  const resultados = buscarResultados(consulta, indice).slice(
    0,
    MAX_RESULTADOS_UI,
  );
  contenedor.replaceChildren();
  contenedor.hidden = resultados.length === 0;

  if (mensajeVacio) {
    if (resultados.length === 0) {
      mensajeVacio.textContent =
        'Sin coincidencias en títulos ni en el contenido de las lecciones.';
      mensajeVacio.hidden = false;
    } else {
      mensajeVacio.hidden = true;
    }
  }

  for (const resultado of resultados) {
    const enlace = document.createElement('a');
    enlace.className = 'resultado-busqueda';
    enlace.href = hrefDeResultado(resultado);
    enlace.setAttribute(
      'aria-label',
      `${textoDeResultado(resultado)}. Abre el libro o la sección.`,
    );

    const encabezado = document.createElement('span');
    encabezado.className = 'resultado-busqueda__titulo';
    encabezado.textContent = textoDeResultado(resultado);
    enlace.appendChild(encabezado);

    if (resultado.extracto) {
      enlace.appendChild(
        construirExtractoResaltado(resultado.extracto, tokens),
      );
    }

    enlace.addEventListener('click', () => {
      if (dialogo?.open) dialogo.close();
    });

    contenedor.appendChild(enlace);
  }
}

function construirDialogo() {
  const contenedor = document.createElement('dialog');
  contenedor.className = 'dialogo dialogo--busqueda';
  contenedor.id = 'dialogo-busqueda';
  contenedor.setAttribute('aria-labelledby', 'dialogo-busqueda-titulo');
  contenedor.innerHTML = `
    <div class="dialogo__caja">
      <div class="dialogo__cabecera">
        <div>
          <p class="sobretitulo">Buscar en la biblioteca</p>
          <h2 class="dialogo__titulo" id="dialogo-busqueda-titulo">Búsqueda global</h2>
        </div>
        <button
          type="button"
          class="boton boton--secundario dialogo__cerrar"
          id="btn-cerrar-busqueda"
          aria-label="Cerrar búsqueda"
        >
          Cerrar
        </button>
      </div>
      <p class="dialogo__texto">
        Busca palabras clave, frases o conceptos en títulos y dentro de cada lección.
      </p>
      <label class="campo" for="busqueda-input">
        <span class="campo__etiqueta">Palabra clave, frase o concepto</span>
        <input
          class="campo__control"
          id="busqueda-input"
          name="busqueda"
          type="search"
          placeholder="Ej. patrón outbox, event loop, LSP..."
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

  const btnCerrar = contenedor.querySelector('#btn-cerrar-busqueda');
  btnCerrar.addEventListener('click', () => contenedor.close());

  contenedor.addEventListener('click', (evento) => {
    if (evento.target === contenedor) contenedor.close();
  });

  return contenedor;
}

function inyectarBotonFlotante() {
  if (document.getElementById('fab-busqueda')) return;
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.id = 'fab-busqueda';
  boton.className = 'fab-busqueda';
  boton.dataset.accion = 'buscar';
  boton.setAttribute('aria-label', 'Buscar en la biblioteca');
  boton.setAttribute('title', 'Buscar en la biblioteca (Ctrl+K)');
  boton.innerHTML = `
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  `;
  document.body.appendChild(boton);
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

  document.addEventListener('keydown', (evento) => {
    if ((evento.ctrlKey || evento.metaKey) && evento.key.toLowerCase() === 'k') {
      evento.preventDefault();
      if (dialogo?.open) {
        dialogo.close();
      } else {
        abrirDialogoBusqueda();
      }
    }
  });
}

function iniciarBusquedaUI() {
  inyectarBotonFlotante();
  enlazarEventosBusqueda();
  void cargarIndice().then((indiceCargado) => {
    indice = indiceCargado;
  });
}

if (typeof document !== 'undefined') {
  iniciarBusquedaUI();
}
