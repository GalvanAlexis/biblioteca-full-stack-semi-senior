// Lector de libros en Markdown: renderizado sanitizado, índice, progreso,
// resaltados en dos colores (amarillo y verde claro) y sesión de editor.

import { marked } from '../vendor/marked.esm.js';
import DOMPurify from '../vendor/purify.es.mjs';
import { CATALOGO, buscarLibroPorSlug, numeroLibro } from './catalog.js';
import { esEditor, inicializarSesion } from './auth.js';
import { iniciarSesionUI, pintarBotonesSesion } from './auth-ui.js';
import {
  alternarSeccionLeida,
  calcularPorcentaje,
  cambiarColorRemarque,
  cargarProgresoLibro,
  cargarRemarques,
  crearRemarque,
  eliminarRemarque,
  limpiarRemarques,
  marcarSeccionLeida,
  obtenerRemarques,
  obtenerSeccionesLeidas,
} from './progress.js';
import { slugUnico, slugify } from './slug.js';
import {
  ICONOS,
  escaparHtml,
  mostrarAviso,
  prefiereMovimientoReducido,
} from './util.js';

const ETIQUETAS_COLOR = Object.freeze({
  yellow: { nombre: 'amarillo', significado: 'importante' },
  green: { nombre: 'verde claro', significado: 'aprendido' },
});

const LONGITUD_CONTEXTO = 30;
const LONGITUD_MAXIMA_CITA = 500;

const REGLA_ENLACE_CRUZADO = /\[\[libro:([a-z0-9-]+)(?:#([a-z0-9-]+))?\]\]/g;
const ESQUELETO_HTML = `
  <div class="esqueleto esqueleto--titulo"></div>
  <div class="esqueleto"></div>
  <div class="esqueleto"></div>
  <div class="esqueleto esqueleto--corto"></div>
  <div class="esqueleto esqueleto--titulo"></div>
  <div class="esqueleto"></div>
  <div class="esqueleto"></div>
  <div class="esqueleto esqueleto--corto"></div>
`;

const elementos = {
  contenido: document.getElementById('contenido'),
  kicker: document.getElementById('libro-kicker'),
  titulo: document.getElementById('titulo-libro'),
  subtitulo: document.getElementById('subtitulo-libro'),
  meta: document.getElementById('meta-libro'),
  pctLibro: document.getElementById('pct-libro'),
  pctBarra: document.getElementById('pct-barra'),
  barraLibro: document.getElementById('barra-libro'),
  barraLibroRelleno: document.getElementById('barra-libro-relleno'),
  detalleLibro: document.getElementById('detalle-libro'),
  modoLectura: document.getElementById('modo-lectura'),
  indiceEscritorio: document.getElementById('indice-escritorio'),
  indiceMovil: document.getElementById('indice-movil'),
  btnIndice: document.getElementById('btn-indice'),
  btnSiguiente: document.getElementById('btn-siguiente'),
  hojaIndice: document.getElementById('hoja-indice'),
  hojaProgreso: document.getElementById('hoja-progreso'),
  btnCerrarIndice: document.getElementById('btn-cerrar-indice'),
  menuRemarque: document.getElementById('menu-remarque'),
  errorLibro: document.getElementById('error-libro'),
  errorLibroTexto: document.getElementById('error-libro-texto'),
  btnReintentarLibro: document.getElementById('btn-reintentar-libro'),
};

const estado = {
  catalogo: null,
  libro: null,
  manifiesto: null,
  secciones: [],
  porSlug: new Map(),
  actual: 0,
  seleccion: null,
  aplicandoColor: false,
};

let versionRemarques = 0;

// ---------------------------------------------------------------------------
// Arranque
// ---------------------------------------------------------------------------

const parametros = new URLSearchParams(window.location.search);
const slugSolicitado = parametros.get('libro') || '01-fundamentos';
const libroCatalogo = buscarLibroPorSlug(slugSolicitado);

if ('scrollRestoration' in history) {
  // La restauración la gestionamos tras montar el contenido asíncrono.
  history.scrollRestoration = 'manual';
}

iniciarSesionUI({ alCambiar: aplicarCambioDeSesion });
enlazarEventosGenerales();

if (!libroCatalogo) {
  elementos.kicker.textContent = 'Biblioteca';
  elementos.titulo.textContent = 'Libro no encontrado';
  mostrarErrorLibro(
    'El libro solicitado no existe en el catálogo de la biblioteca.',
    {
      permitirReintentar: false,
    },
  );
} else {
  estado.catalogo = libroCatalogo;
  const numero = numeroLibro(libroCatalogo.number);
  elementos.kicker.textContent = `Libro ${numero} · Volumen ${numero} de ${CATALOGO.length}`;
  elementos.titulo.textContent = libroCatalogo.title;
  document.title = `${libroCatalogo.title} — Biblioteca`;
  cargarLibro();
}

// ---------------------------------------------------------------------------
// Carga y renderizado del libro
// ---------------------------------------------------------------------------

function mostrarCargando() {
  elementos.errorLibro.hidden = true;
  elementos.contenido.hidden = false;
  elementos.contenido.setAttribute('aria-busy', 'true');
  elementos.contenido.innerHTML = ESQUELETO_HTML;
  elementos.indiceEscritorio.replaceChildren();
  elementos.indiceMovil.replaceChildren();
  elementos.btnIndice.disabled = true;
  elementos.btnSiguiente.disabled = true;
  elementos.pctLibro.textContent = '0';
  elementos.pctBarra.textContent = '0 %';
}

function mostrarErrorLibro(mensaje, { permitirReintentar }) {
  elementos.errorLibroTexto.textContent = mensaje;
  elementos.errorLibro.hidden = false;
  elementos.btnReintentarLibro.hidden = !permitirReintentar;
  elementos.contenido.hidden = true;
  elementos.contenido.setAttribute('aria-busy', 'false');
  elementos.contenido.replaceChildren();
  elementos.indiceEscritorio.replaceChildren();
  elementos.indiceMovil.replaceChildren();
  elementos.btnIndice.disabled = true;
  elementos.btnSiguiente.disabled = true;
  elementos.btnSiguiente.textContent = 'Siguiente sección';
}

async function cargarLibro() {
  if (!estado.catalogo) return;
  mostrarCargando();

  try {
    const [respuestaManifiesto, respuestaMarkdown] = await Promise.all([
      fetch('/content/libros.json', { cache: 'no-cache' }),
      fetch(`/content/${estado.catalogo.slug}.md`),
    ]);

    if (!respuestaManifiesto.ok)
      throw new Error(`Manifiesto: HTTP ${respuestaManifiesto.status}`);
    const manifiesto = await respuestaManifiesto.json();
    estado.manifiesto = manifiesto;

    const info = Array.isArray(manifiesto?.libros)
      ? manifiesto.libros.find((libro) => libro.bookId === estado.catalogo.slug)
      : null;
    if (!info) {
      mostrarErrorLibro('Este libro todavía no está disponible para lectura.', {
        permitirReintentar: false,
      });
      return;
    }

    if (!respuestaMarkdown.ok)
      throw new Error(`Markdown: HTTP ${respuestaMarkdown.status}`);
    const markdown = await respuestaMarkdown.text();

    estado.libro = info;
    montarLibro(markdown, info);
  } catch (error) {
    console.error('No se pudo cargar el libro:', error);
    mostrarErrorLibro(
      'No se pudo cargar el libro. Comprueba la conexión e inténtalo de nuevo.',
      { permitirReintentar: true },
    );
  }
}

function montarLibro(markdown, info) {
  const cuerpoMarkdown = markdown.replace(
    /^---\r?\n[\s\S]*?\r?\n---\r?\n?/,
    '',
  );
  const htmlCrudo = marked.parse(cuerpoMarkdown, {
    gfm: true,
    breaks: false,
    async: false,
  });
  const htmlLimpio = DOMPurify.sanitize(htmlCrudo, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select'],
    FORBID_ATTR: ['style'],
  });

  const plantilla = document.createElement('div');
  plantilla.innerHTML = htmlLimpio;

  // El encabezado de la página ya muestra el título del libro.
  plantilla.querySelector(':scope > h1')?.remove();

  const intro = document.createElement('div');
  intro.className = 'libro__intro';
  const secciones = [];
  const usados = new Set();
  let cuerpoActual = null;

  for (const nodo of Array.from(plantilla.childNodes)) {
    if (nodo.nodeType === Node.ELEMENT_NODE && nodo.tagName === 'H2') {
      const titulo = nodo.textContent.trim();
      const slug = slugUnico(slugify(titulo), usados);
      nodo.id = slug;

      const elemento = document.createElement('section');
      elemento.className = 'seccion';
      elemento.dataset.slug = slug;
      elemento.setAttribute('aria-labelledby', slug);

      const cuerpo = document.createElement('div');
      cuerpo.className = 'seccion__cuerpo';
      cuerpo.appendChild(nodo);

      const pie = document.createElement('footer');
      pie.className = 'seccion__pie';

      elemento.append(cuerpo, pie);
      secciones.push({
        slug,
        titulo,
        elemento,
        cuerpo,
        pie,
        idEncabezado: slug,
      });
      cuerpoActual = cuerpo;
    } else if (!cuerpoActual) {
      if (nodo.nodeType === Node.TEXT_NODE && !nodo.textContent.trim())
        continue;
      intro.appendChild(nodo);
    } else {
      cuerpoActual.appendChild(nodo);
    }
  }

  for (const seccion of secciones) {
    for (const encabezado of seccion.cuerpo.querySelectorAll('h3, h4')) {
      if (!encabezado.id) {
        encabezado.id = slugUnico(slugify(encabezado.textContent), usados);
      }
    }
  }

  elementos.contenido.replaceChildren();
  if (intro.textContent.trim() || intro.querySelector('*')) {
    elementos.contenido.appendChild(intro);
  }
  for (const seccion of secciones) {
    elementos.contenido.appendChild(seccion.elemento);
  }
  elementos.contenido.setAttribute('aria-busy', 'false');

  estado.secciones = secciones;
  estado.porSlug = new Map(secciones.map((seccion) => [seccion.slug, seccion]));
  estado.actual = 0;
  estado.seleccion = null;

  elementos.subtitulo.textContent = info.subtitle || '';
  elementos.subtitulo.hidden = !info.subtitle;
  const minutos =
    info.estimatedMinutes > 0
      ? ` · ${info.estimatedMinutes} min de lectura estimada`
      : '';
  elementos.meta.textContent = `${secciones.length} secciones${minutos}`;

  procesarEnlaces(elementos.contenido);
  mejorarCodigo(elementos.contenido);
  mejorarTablas(elementos.contenido);
  procesarEnlacesCruzados(elementos.contenido);

  restaurarPosicionLectura();
  irAlHashInicial();
  aplicarCambioDeSesion();
  void sincronizarProgreso();
}

async function sincronizarProgreso() {
  const libro = estado.libro;
  if (!libro) return;
  try {
    await cargarProgresoLibro(libro.bookId);
  } catch (error) {
    console.error('No se pudo cargar el progreso del libro:', error);
  }
  if (estado.libro !== libro) return;
  actualizarProgreso();
}

function procesarEnlaces(raiz) {
  for (const enlace of raiz.querySelectorAll('a[href]')) {
    const href = enlace.getAttribute('href') ?? '';
    if (/^https?:\/\//i.test(href)) {
      enlace.setAttribute('target', '_blank');
      enlace.setAttribute('rel', 'noopener noreferrer');
    }
  }
}

function mejorarTablas(raiz) {
  for (const tabla of raiz.querySelectorAll('table')) {
    const contenedor = document.createElement('div');
    contenedor.className = 'tabla-scroll';
    contenedor.setAttribute('role', 'region');
    contenedor.setAttribute(
      'aria-label',
      'Tabla con desplazamiento horizontal',
    );
    contenedor.tabIndex = 0;
    tabla.replaceWith(contenedor);
    contenedor.appendChild(tabla);
  }
}

function mejorarCodigo(raiz) {
  for (const pre of raiz.querySelectorAll('pre')) {
    const code = pre.querySelector('code');
    const claseLenguaje = code?.className ?? '';
    const coincidencia = /language-([a-z0-9+#-]+)/i.exec(claseLenguaje);
    const lenguaje = coincidencia ? coincidencia[1] : 'código';

    const bloque = document.createElement('div');
    bloque.className = 'bloque-codigo';

    const barra = document.createElement('div');
    barra.className = 'bloque-codigo__barra';

    const etiqueta = document.createElement('span');
    etiqueta.className = 'bloque-codigo__lenguaje';
    etiqueta.textContent = lenguaje;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'btn-copiar';
    boton.setAttribute('aria-label', 'Copiar código');
    boton.innerHTML = `${ICONOS.copiar}<span>Copiar</span>`;
    boton.addEventListener('click', async () => {
      const texto = code?.textContent ?? pre.textContent ?? '';
      try {
        if (!navigator.clipboard?.writeText)
          throw new Error('Portapapeles no disponible');
        await navigator.clipboard.writeText(texto);
        boton.classList.add('btn-copiar--ok');
        boton.setAttribute('aria-label', 'Código copiado');
        mostrarAviso('Código copiado al portapapeles.');
        setTimeout(() => {
          boton.classList.remove('btn-copiar--ok');
          boton.setAttribute('aria-label', 'Copiar código');
        }, 1800);
      } catch {
        mostrarAviso('No se pudo copiar el código.');
      }
    });

    barra.append(etiqueta, boton);
    pre.replaceWith(bloque);
    bloque.append(barra, pre);
  }
}

function crearEnlaceCruzado(slugLibro, slugSeccion) {
  const libro = buscarLibroPorSlug(slugLibro);
  if (!libro) {
    return document.createTextNode(
      `[[libro:${slugLibro}${slugSeccion ? `#${slugSeccion}` : ''}]]`,
    );
  }

  const info = estado.manifiesto?.libros?.find(
    (entrada) => entrada.bookId === slugLibro,
  );
  const etiqueta = `Libro ${numeroLibro(libro.number)} · ${libro.title}`;

  if (info) {
    const enlace = document.createElement('a');
    enlace.className = 'enlace-cruzado';
    enlace.href = `/leer?libro=${encodeURIComponent(slugLibro)}${slugSeccion ? `#${slugSeccion}` : ''}`;
    enlace.innerHTML = `<span class="enlace-cruzado__libro">${escaparHtml(etiqueta)}</span>`;
    return enlace;
  }

  const aviso = document.createElement('span');
  aviso.className = 'enlace-cruzado enlace-cruzado--proxima';
  aviso.innerHTML = `
    <span class="enlace-cruzado__libro">${escaparHtml(etiqueta)}</span>
    <span class="enlace-cruzado__estado">Próximamente</span>
  `;
  return aviso;
}

function procesarEnlacesCruzados(raiz) {
  const caminante = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const nodos = [];
  let nodo;
  while ((nodo = caminante.nextNode())) {
    if (nodo.parentElement?.closest('pre, code, a')) continue;
    REGLA_ENLACE_CRUZADO.lastIndex = 0;
    if (REGLA_ENLACE_CRUZADO.test(nodo.nodeValue)) nodos.push(nodo);
  }

  for (const nodoTexto of nodos) {
    const texto = nodoTexto.nodeValue;
    const fragmento = document.createDocumentFragment();
    let ultimo = 0;
    let coincidencia;
    REGLA_ENLACE_CRUZADO.lastIndex = 0;
    while ((coincidencia = REGLA_ENLACE_CRUZADO.exec(texto)) !== null) {
      if (coincidencia.index > ultimo) {
        fragmento.appendChild(
          document.createTextNode(texto.slice(ultimo, coincidencia.index)),
        );
      }
      fragmento.appendChild(
        crearEnlaceCruzado(coincidencia[1], coincidencia[2]),
      );
      ultimo = coincidencia.index + coincidencia[0].length;
    }
    if (ultimo < texto.length) {
      fragmento.appendChild(document.createTextNode(texto.slice(ultimo)));
    }
    nodoTexto.replaceWith(fragmento);
  }
}

// ---------------------------------------------------------------------------
// Sesión, progreso e índice
// ---------------------------------------------------------------------------

function aplicarCambioDeSesion() {
  const editor = esEditor();
  document.body.dataset.modo = editor ? 'editor' : 'visitante';
  pintarBotonesSesion();
  if (!estado.libro) return;

  elementos.modoLectura.textContent = editor
    ? 'Modo editor · puedes marcar secciones y resaltar texto'
    : 'Modo lectura · solo ves el contenido y los porcentajes';

  if (editor) {
    void cargarRemarquesDelLibro();
  } else {
    versionRemarques += 1;
    limpiarRemarques();
    limpiarTodosLosRemarques();
    ocultarMenu();
  }
  actualizarProgreso();
  actualizarSeccionActual();
}

async function cargarRemarquesDelLibro() {
  const libro = estado.libro;
  if (!libro || !esEditor()) return;
  const version = ++versionRemarques;
  try {
    await cargarRemarques(libro.bookId);
    if (version !== versionRemarques || estado.libro !== libro) return;
    if (!esEditor()) {
      limpiarTodosLosRemarques();
      return;
    }
    pintarTodosLosRemarques();
  } catch (error) {
    if (version !== versionRemarques) return;
    console.error('No se pudieron cargar los remarques:', error);
    if (error?.status === 401) {
      mostrarAviso('Tu sesión de editor expiró. Vuelve a entrar.');
    } else if (error?.status !== 0) {
      mostrarAviso('No se pudieron cargar los resaltados guardados.');
    }
  }
}

function actualizarProgreso() {
  if (!estado.libro) return;

  const total = estado.secciones.length;
  const validos = new Set(estado.secciones.map((seccion) => seccion.slug));
  const leidas = new Set(
    obtenerSeccionesLeidas(estado.libro.bookId).filter((slug) =>
      validos.has(slug),
    ),
  );
  const pct = calcularPorcentaje(leidas.size, total);

  elementos.pctLibro.textContent = String(pct);
  elementos.pctBarra.textContent = `${pct} %`;
  elementos.barraLibroRelleno.style.width = `${pct}%`;
  elementos.barraLibro.setAttribute('aria-valuenow', String(pct));
  elementos.barraLibro.setAttribute('aria-valuetext', `${pct} %`);
  elementos.detalleLibro.textContent = `${leidas.size} de ${total} secciones leídas`;
  elementos.hojaProgreso.textContent = `${pct} % · ${leidas.size} de ${total} secciones leídas`;

  pintarPies(leidas);
  pintarIndices(leidas);
  actualizarSeccionActual();
}

function pintarPies(leidas) {
  for (const seccion of estado.secciones) {
    const leida = leidas.has(seccion.slug);
    seccion.pie.replaceChildren();

    const chip = document.createElement('span');
    chip.className = `chip-estado solo-visitante${leida ? ' chip-estado--leida' : ''}`;
    chip.innerHTML = `${leida ? ICONOS.check : ICONOS.circulo}<span>${
      leida ? 'Sección leída' : 'Sección pendiente'
    }</span>`;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = `btn btn--marcar solo-editor${leida ? ' btn--marcar-leida' : ''}`;
    boton.dataset.marcar = seccion.slug;
    boton.setAttribute('aria-pressed', String(leida));
    boton.title = leida
      ? 'Tocar para marcar como pendiente'
      : 'Marcar esta sección como leída';
    boton.innerHTML = `${leida ? ICONOS.check : ICONOS.circulo}<span>${
      leida ? 'Sección leída' : 'Marcar como leída'
    }</span>`;

    seccion.pie.append(chip, boton);
  }
}

function crearListaIndice(leidas) {
  const lista = document.createElement('ol');
  lista.className = 'indice__lista';

  estado.secciones.forEach((seccion, indice) => {
    const leida = leidas.has(seccion.slug);
    const actual = indice === estado.actual;

    const item = document.createElement('li');
    item.className = `indice__item${actual ? ' indice__item--actual' : ''}`;
    item.dataset.seccion = seccion.slug;

    const enlace = document.createElement('a');
    enlace.className = `indice__enlace${leida ? ' indice__enlace--leida' : ''}`;
    enlace.href = `#${seccion.slug}`;
    enlace.dataset.seccion = seccion.slug;
    if (actual) enlace.setAttribute('aria-current', 'location');
    enlace.innerHTML = `
      <span class="indice__num" aria-hidden="true">${String(indice + 1).padStart(2, '0')}</span>
      <span class="indice__titulo">${escaparHtml(seccion.titulo)}</span>
      <span class="indice__marca${leida ? ' indice__marca--leida' : ''}" aria-hidden="true">${
        leida ? ICONOS.check : ''
      }</span>
    `;
    item.appendChild(enlace);

    if (esEditor()) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.className = `indice__palomita${leida ? ' indice__palomita--leida' : ''}`;
      boton.dataset.marcar = seccion.slug;
      boton.setAttribute('aria-pressed', String(leida));
      boton.setAttribute(
        'aria-label',
        `${leida ? 'Desmarcar' : 'Marcar'} como leída: ${seccion.titulo}`,
      );
      boton.innerHTML = leida ? ICONOS.check : ICONOS.circulo;
      item.appendChild(boton);
    }

    lista.appendChild(item);
  });

  return lista;
}

function pintarIndices(leidas) {
  const activo = document.activeElement;
  const foco = activo?.dataset?.marcar
    ? {
        contenedor: activo.closest('.indice, .hoja'),
        slug: activo.dataset.marcar,
        tipo: 'marcar',
      }
    : null;

  elementos.indiceEscritorio.replaceChildren(crearListaIndice(leidas));
  elementos.indiceMovil.replaceChildren(crearListaIndice(leidas));
  elementos.btnIndice.disabled = estado.secciones.length === 0;

  if (foco?.contenedor) {
    const boton = foco.contenedor.querySelector(`[data-marcar="${foco.slug}"]`);
    boton?.focus({ preventScroll: true });
  }
}

function calcularSeccionActual() {
  const referencia = 140;
  let actual = 0;
  for (let i = 0; i < estado.secciones.length; i += 1) {
    const { top } = estado.secciones[i].elemento.getBoundingClientRect();
    if (top <= referencia) actual = i;
    else break;
  }
  const alFinal =
    window.scrollY > 0 &&
    window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 4;
  if (alFinal) actual = estado.secciones.length - 1;
  return actual;
}

function actualizarSeccionActual() {
  if (!estado.secciones.length) return;
  const actual = Math.min(
    Math.max(calcularSeccionActual(), 0),
    estado.secciones.length - 1,
  );
  estado.actual = actual;
  const slugActual = estado.secciones[actual].slug;

  for (const item of document.querySelectorAll('.indice__item')) {
    const esActual = item.dataset.seccion === slugActual;
    item.classList.toggle('indice__item--actual', esActual);
    const enlace = item.querySelector('.indice__enlace');
    if (!enlace) continue;
    if (esActual) enlace.setAttribute('aria-current', 'location');
    else enlace.removeAttribute('aria-current');
  }

  const esUltima = actual >= estado.secciones.length - 1;
  elementos.btnSiguiente.disabled = esUltima;
  elementos.btnSiguiente.textContent = esUltima
    ? 'Fin del libro'
    : 'Siguiente sección';
}

function irASeccion(slug) {
  const seccion = estado.porSlug.get(slug);
  if (!seccion) return;
  history.replaceState(null, '', `#${slug}`);
  seccion.elemento.scrollIntoView({
    behavior: prefiereMovimientoReducido() ? 'auto' : 'smooth',
    block: 'start',
  });
}

function irAlHashInicial() {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  if (!hash || !estado.porSlug.has(hash)) return;
  requestAnimationFrame(() => {
    estado.porSlug.get(hash).elemento.scrollIntoView({ block: 'start' });
    actualizarSeccionActual();
  });
}

function clavePosicionLectura() {
  return `bib:posicion:${window.location.pathname}${window.location.search}`;
}

function guardarPosicionLectura() {
  if (!estado.libro || !estado.secciones.length) return;
  try {
    sessionStorage.setItem(
      clavePosicionLectura(),
      String(Math.round(window.scrollY)),
    );
  } catch {
    // Sin sessionStorage disponible se pierde solo la restauración de scroll.
  }
}

function restaurarPosicionLectura() {
  const hash = decodeURIComponent(window.location.hash.slice(1));
  if (hash && estado.porSlug.has(hash)) return;
  let guardada;
  try {
    guardada = sessionStorage.getItem(clavePosicionLectura());
  } catch {
    return;
  }
  const posicion = Number.parseInt(guardada ?? '', 10);
  if (!Number.isFinite(posicion) || posicion <= 0) return;
  window.scrollTo({ top: posicion, left: 0, behavior: 'auto' });
  actualizarSeccionActual();
}

function enlazarEventosProgreso() {
  document.addEventListener('click', async (evento) => {
    const boton = evento.target.closest('[data-marcar]');
    if (!boton || !estado.libro || !esEditor()) return;
    const slug = boton.dataset.marcar;
    if (!estado.porSlug.has(slug)) return;

    const contenedor = boton.closest('.indice, .seccion__pie');
    const libro = estado.libro;
    boton.disabled = true;
    let leida;
    try {
      leida = await alternarSeccionLeida(libro.bookId, slug);
    } catch (error) {
      boton.disabled = false;
      manejarErrorSesion(error, 'No se pudo actualizar el progreso.');
      return;
    }
    if (estado.libro !== libro) return;
    actualizarProgreso();

    const equivalente = contenedor?.querySelector(`[data-marcar="${slug}"]`);
    equivalente?.focus({ preventScroll: true });

    const titulo = estado.porSlug.get(slug)?.titulo ?? '';
    mostrarAviso(
      leida
        ? `Sección marcada como leída: ${titulo}`
        : `Sección marcada como pendiente: ${titulo}`,
    );
  });
}

function manejarErrorSesion(error, mensajePorDefecto) {
  if (error?.status === 401) {
    mostrarAviso('Tu sesión de editor expiró. Vuelve a entrar.');
    // Fuerza un cambio de modo para no dejar la interfaz en modo editor.
    void inicializarSesion().then(() => aplicarCambioDeSesion());
    return;
  }
  mostrarAviso(error?.message ?? mensajePorDefecto);
}

// ---------------------------------------------------------------------------
// Resaltados (remarques)
// ---------------------------------------------------------------------------

function cuerpoDeNodo(nodo) {
  if (!nodo) return null;
  const elemento =
    nodo.nodeType === Node.ELEMENT_NODE ? nodo : nodo.parentElement;
  const cuerpo = elemento?.closest('.seccion__cuerpo');
  return cuerpo && elementos.contenido.contains(cuerpo) ? cuerpo : null;
}

function offsetEnCuerpo(cuerpo, nodo, offset) {
  const rango = document.createRange();
  rango.selectNodeContents(cuerpo);
  try {
    rango.setEnd(nodo, offset);
  } catch {
    return null;
  }
  return rango.toString().length;
}

function capturarSeleccion() {
  const seleccion = window.getSelection();
  if (!seleccion || seleccion.isCollapsed || seleccion.rangeCount === 0)
    return null;

  const rango = seleccion.getRangeAt(0);
  if (!elementos.contenido.contains(rango.commonAncestorContainer)) return null;

  const elementoInicio =
    rango.startContainer.nodeType === Node.ELEMENT_NODE
      ? rango.startContainer
      : rango.startContainer.parentElement;
  if (elementoInicio?.closest('.seccion__pie, .bloque-codigo__barra, button'))
    return null;

  const cuerpoInicio = cuerpoDeNodo(rango.startContainer);
  if (!cuerpoInicio) return null;

  const seccion = cuerpoInicio.closest('.seccion');
  const slug = seccion?.dataset.slug;
  if (!slug) return null;

  const rangoAjustado = rango.cloneRange();
  const cuerpoFin = cuerpoDeNodo(rango.endContainer);
  if (cuerpoFin !== cuerpoInicio) {
    try {
      rangoAjustado.setEnd(cuerpoInicio, cuerpoInicio.childNodes.length);
    } catch {
      return null;
    }
  }

  const texto = rangoAjustado.toString();
  const inicioBruto = offsetEnCuerpo(
    cuerpoInicio,
    rangoAjustado.startContainer,
    rangoAjustado.startOffset,
  );
  const finBruto = offsetEnCuerpo(
    cuerpoInicio,
    rangoAjustado.endContainer,
    rangoAjustado.endOffset,
  );
  if (inicioBruto === null || finBruto === null) return null;

  let desde = 0;
  let hasta = texto.length;
  while (desde < hasta && /\s/.test(texto[desde])) desde += 1;
  while (hasta > desde && /\s/.test(texto[hasta - 1])) hasta -= 1;
  if (hasta - desde < 2) return null;

  const inicio = inicioBruto + desde;
  const fin = inicioBruto + hasta;
  if (fin <= inicio) return null;

  const quote = texto.slice(desde, hasta);
  const textoCuerpo = cuerpoInicio.textContent ?? '';
  const prefix = textoCuerpo.slice(
    Math.max(0, inicio - LONGITUD_CONTEXTO),
    inicio,
  );
  const suffix = textoCuerpo.slice(fin, fin + LONGITUD_CONTEXTO);

  return {
    slug,
    start: inicio,
    end: fin,
    quote,
    prefix,
    suffix,
    rango: rangoAjustado,
  };
}

function mostrarMenu(rango) {
  const menu = elementos.menuRemarque;
  const rectSeleccion = rango.getBoundingClientRect();
  if (rectSeleccion.width === 0 && rectSeleccion.height === 0) {
    ocultarMenu();
    return;
  }

  menu.hidden = false;
  const rectMenu = menu.getBoundingClientRect();
  const vista = window.visualViewport;
  const anchoVista = vista ? vista.width : window.innerWidth;
  const altoVista = vista ? vista.height : window.innerHeight;
  const desplazamientoX = vista ? vista.offsetLeft : 0;
  const desplazamientoY = vista ? vista.offsetTop : 0;
  const margen = 8;

  let top = rectSeleccion.top - rectMenu.height - 12;
  if (top < desplazamientoY + margen) top = rectSeleccion.bottom + 12;
  if (top + rectMenu.height > desplazamientoY + altoVista - margen) {
    top = Math.max(
      desplazamientoY + margen,
      desplazamientoY + altoVista - rectMenu.height - margen,
    );
  }

  let left = rectSeleccion.left + rectSeleccion.width / 2 - rectMenu.width / 2;
  left = Math.min(
    Math.max(desplazamientoX + margen, left),
    desplazamientoX + anchoVista - rectMenu.width - margen,
  );

  menu.style.top = `${Math.round(top)}px`;
  menu.style.left = `${Math.round(left)}px`;
}

function ocultarMenu() {
  elementos.menuRemarque.hidden = true;
  elementos.menuRemarque.removeAttribute('style');
  estado.seleccion = null;
}

let temporizadorSeleccion = null;
let pulsacionLarga = null;

const DURACION_PULSACION_LARGA = 350;
const MOVIMIENTO_MAXIMO_TOQUE = 10;

function programarRevisionSeleccion(retraso) {
  clearTimeout(temporizadorSeleccion);
  temporizadorSeleccion = setTimeout(revisarSeleccion, retraso);
}

function cancelarPulsacionLarga() {
  if (!pulsacionLarga) return;
  clearTimeout(pulsacionLarga.temporizador);
  pulsacionLarga = null;
}

function esZonaSeleccionable(elemento) {
  return !elemento?.closest(
    'a, button, pre, code, .seccion__pie, .bloque-codigo__barra, .tabla-scroll',
  );
}

// Selecciona la palabra bajo el dedo cuando el navegador no inició por sí
// mismo una selección nativa durante la pulsación larga.
function seleccionarPalabraEnPunto(cuerpo, x, y) {
  const seleccion = window.getSelection();
  if (!seleccion) return false;
  if (!seleccion.isCollapsed && seleccion.rangeCount > 0) {
    const actual = seleccion.getRangeAt(0);
    if (cuerpo.contains(actual.commonAncestorContainer)) return true;
  }

  let rangoCaret = null;
  if (typeof document.caretRangeFromPoint === 'function') {
    rangoCaret = document.caretRangeFromPoint(x, y);
  } else if (typeof document.caretPositionFromPoint === 'function') {
    const posicion = document.caretPositionFromPoint(x, y);
    if (posicion) {
      rangoCaret = document.createRange();
      rangoCaret.setStart(posicion.offsetNode, posicion.offset);
    }
  }
  if (!rangoCaret || rangoCaret.startContainer.nodeType !== Node.TEXT_NODE) {
    return false;
  }

  const nodo = rangoCaret.startContainer;
  if (!cuerpo.contains(nodo)) return false;
  const texto = nodo.nodeValue ?? '';
  const esLetraONumero = (caracter) => /[\p{L}\p{N}]/u.test(caracter);

  let indice = Math.min(rangoCaret.startOffset, texto.length);
  if (indice >= texto.length || !esLetraONumero(texto[indice])) indice -= 1;
  if (indice < 0 || !esLetraONumero(texto[indice])) return false;

  let inicio = indice;
  while (inicio > 0 && esLetraONumero(texto[inicio - 1])) inicio -= 1;
  let fin = indice + 1;
  while (fin < texto.length && esLetraONumero(texto[fin])) fin += 1;

  const rango = document.createRange();
  rango.setStart(nodo, inicio);
  rango.setEnd(nodo, fin);
  seleccion.removeAllRanges();
  seleccion.addRange(rango);
  return true;
}

function revisarSeleccion() {
  if (!esEditor() || !estado.libro) return;
  const seleccion = window.getSelection();
  if (!seleccion || seleccion.isCollapsed || seleccion.rangeCount === 0) return;

  const capturada = capturarSeleccion();
  if (!capturada) {
    ocultarMenu();
    return;
  }

  if (capturada.quote.length > LONGITUD_MAXIMA_CITA) {
    estado.seleccion = null;
    ocultarMenu();
    mostrarAviso(
      `La selección supera los ${LONGITUD_MAXIMA_CITA} caracteres permitidos para un resaltado.`,
    );
    return;
  }

  estado.seleccion = {
    slug: capturada.slug,
    start: capturada.start,
    end: capturada.end,
    quote: capturada.quote,
    prefix: capturada.prefix,
    suffix: capturada.suffix,
  };
  mostrarMenu(capturada.rango);
}

function quitarMarcas(cuerpo) {
  for (const marca of cuerpo.querySelectorAll('mark.remarque')) {
    marca.replaceWith(document.createTextNode(marca.textContent ?? ''));
  }
  cuerpo.normalize();
}

function pintarRango(cuerpo, inicio, fin, color) {
  let acumulado = 0;
  const nodos = [];
  const caminante = document.createTreeWalker(cuerpo, NodeFilter.SHOW_TEXT);
  let nodo;
  while ((nodo = caminante.nextNode())) {
    nodos.push(nodo);
  }

  for (const textoNodo of nodos) {
    const largo = textoNodo.nodeValue.length;
    const desde = acumulado;
    const hasta = acumulado + largo;
    acumulado = hasta;

    if (hasta <= inicio) continue;
    if (desde >= fin) break;

    const inicioLocal = Math.max(0, inicio - desde);
    const finLocal = Math.min(largo, fin - desde);
    if (finLocal <= inicioLocal) continue;

    let objetivo = textoNodo;
    if (inicioLocal > 0) objetivo = objetivo.splitText(inicioLocal);
    if (finLocal - inicioLocal < objetivo.nodeValue.length) {
      objetivo.splitText(finLocal - inicioLocal);
    }

    const marca = document.createElement('mark');
    marca.className = `remarque remarque--${color}`;
    marca.dataset.color = color;
    objetivo.replaceWith(marca);
    marca.appendChild(objetivo);
  }
}

function pintarSeccion(seccion) {
  quitarMarcas(seccion.cuerpo);
  if (!esEditor() || !estado.libro) return;

  const rangos = obtenerRemarques(estado.libro.bookId)
    .filter((remarque) => remarque.sectionId === seccion.slug)
    .sort((a, b) => b.startOffset - a.startOffset);

  for (const remarque of rangos) {
    if (!ETIQUETAS_COLOR[remarque.color]) continue;
    pintarRango(
      seccion.cuerpo,
      remarque.startOffset,
      remarque.endOffset,
      remarque.color,
    );
  }
}

function pintarTodosLosRemarques() {
  for (const seccion of estado.secciones) pintarSeccion(seccion);
}

function limpiarTodosLosRemarques() {
  for (const seccion of estado.secciones) quitarMarcas(seccion.cuerpo);
}

async function aplicarColor(color) {
  const seleccion = estado.seleccion;
  if (
    !seleccion ||
    !estado.libro ||
    !ETIQUETAS_COLOR[color] ||
    estado.aplicandoColor
  ) {
    return;
  }

  const seccion = estado.porSlug.get(seleccion.slug);
  if (!seccion) return;

  const libro = estado.libro;
  const lista = obtenerRemarques(libro.bookId);
  const igual = lista.find(
    (remarque) =>
      remarque.sectionId === seleccion.slug &&
      remarque.startOffset === seleccion.start &&
      remarque.endOffset === seleccion.end,
  );

  estado.aplicandoColor = true;
  const menu = elementos.menuRemarque;
  menu.setAttribute('aria-busy', 'true');

  try {
    if (igual && igual.color === color) {
      await eliminarRemarque(libro.bookId, igual.id);
      pintarSeccion(seccion);
      mostrarAviso('Remarque eliminado.');
    } else if (igual) {
      await cambiarColorRemarque(libro.bookId, igual.id, color);
      pintarSeccion(seccion);
      const { nombre, significado } = ETIQUETAS_COLOR[color];
      mostrarAviso(`Resaltado en ${nombre}: ${significado}.`);
    } else {
      const solapados = lista.filter(
        (remarque) =>
          remarque.sectionId === seleccion.slug &&
          seleccion.start < remarque.endOffset &&
          seleccion.end > remarque.startOffset,
      );
      for (const solapado of solapados) {
        await eliminarRemarque(libro.bookId, solapado.id);
      }
      await crearRemarque(libro.bookId, {
        sectionId: seleccion.slug,
        color,
        quote: seleccion.quote,
        prefix: seleccion.prefix,
        suffix: seleccion.suffix,
        startOffset: seleccion.start,
        endOffset: seleccion.end,
      });

      // Auto-leer: el primer remarque de una sección la marca como leída.
      try {
        await marcarSeccionLeida(libro.bookId, seleccion.slug);
      } catch (error) {
        console.error('No se pudo marcar la sección como leída:', error);
      }
      if (estado.libro === libro) actualizarProgreso();

      pintarSeccion(seccion);
      const { nombre, significado } = ETIQUETAS_COLOR[color];
      mostrarAviso(`Resaltado en ${nombre}: ${significado}.`);
    }
  } catch (error) {
    manejarErrorSesion(error, 'No se pudo guardar el resaltado.');
  } finally {
    estado.aplicandoColor = false;
    menu.removeAttribute('aria-busy');
    ocultarMenu();
    window.getSelection()?.removeAllRanges();
  }
}

// ---------------------------------------------------------------------------
// Eventos generales
// ---------------------------------------------------------------------------

function abrirIndice() {
  if (!estado.libro || !estado.secciones.length) return;
  if (!elementos.hojaIndice.open) elementos.hojaIndice.showModal();
}

function enlazarEventosGenerales() {
  enlazarEventosProgreso();

  elementos.btnReintentarLibro.addEventListener('click', cargarLibro);

  elementos.btnIndice.addEventListener('click', abrirIndice);
  elementos.btnCerrarIndice.addEventListener('click', () =>
    elementos.hojaIndice.close(),
  );

  elementos.hojaIndice.addEventListener('click', (evento) => {
    if (evento.target === elementos.hojaIndice) {
      elementos.hojaIndice.close();
      return;
    }
    if (evento.target.closest('a.indice__enlace')) {
      elementos.hojaIndice.close();
    }
  });

  elementos.btnSiguiente.addEventListener('click', () => {
    const siguiente = estado.actual + 1;
    const seccion = estado.secciones[siguiente];
    if (seccion) irASeccion(seccion.slug);
  });

  elementos.menuRemarque.addEventListener('pointerdown', (evento) => {
    evento.preventDefault();
  });

  elementos.menuRemarque.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-color]');
    if (boton) void aplicarColor(boton.dataset.color);
  });

  document.addEventListener('pointerdown', (evento) => {
    if (!evento.target.closest('#menu-remarque')) ocultarMenu();
  });

  elementos.contenido.addEventListener('pointerdown', (evento) => {
    cancelarPulsacionLarga();
    if (!esEditor() || !estado.libro) return;
    if (evento.pointerType !== 'touch' && evento.pointerType !== 'pen') return;
    if (evento.button > 0) return;
    if (!esZonaSeleccionable(evento.target)) return;
    const cuerpo = cuerpoDeNodo(evento.target);
    if (!cuerpo) return;

    const pulsacion = {
      pointerId: evento.pointerId,
      cuerpo,
      x: evento.clientX,
      y: evento.clientY,
      larga: false,
      temporizador: null,
    };
    pulsacion.temporizador = setTimeout(() => {
      pulsacion.larga = true;
    }, DURACION_PULSACION_LARGA);
    pulsacionLarga = pulsacion;
  });

  elementos.contenido.addEventListener('pointermove', (evento) => {
    if (!pulsacionLarga || evento.pointerId !== pulsacionLarga.pointerId) {
      return;
    }
    const distancia = Math.hypot(
      evento.clientX - pulsacionLarga.x,
      evento.clientY - pulsacionLarga.y,
    );
    if (distancia > MOVIMIENTO_MAXIMO_TOQUE) cancelarPulsacionLarga();
  });

  elementos.contenido.addEventListener('pointerup', (evento) => {
    const pulsacion = pulsacionLarga;
    if (pulsacion && evento.pointerId === pulsacion.pointerId) {
      cancelarPulsacionLarga();
      if (
        pulsacion.larga &&
        esEditor() &&
        estado.libro &&
        seleccionarPalabraEnPunto(pulsacion.cuerpo, pulsacion.x, pulsacion.y)
      ) {
        revisarSeleccion();
        return;
      }
    }
    programarRevisionSeleccion(10);
  });

  elementos.contenido.addEventListener('pointercancel', cancelarPulsacionLarga);

  document.addEventListener('selectionchange', () => {
    if (!esEditor()) return;
    programarRevisionSeleccion(170);
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') ocultarMenu();
  });

  window.addEventListener(
    'scroll',
    () => {
      ocultarMenu();
      if (cuadroPendiente) return;
      cuadroPendiente = true;
      requestAnimationFrame(() => {
        cuadroPendiente = false;
        actualizarSeccionActual();
      });
    },
    { passive: true },
  );

  window.addEventListener('resize', ocultarMenu);

  window.addEventListener('pagehide', guardarPosicionLectura);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') guardarPosicionLectura();
  });

  window.addEventListener('hashchange', () => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const seccion = estado.porSlug.get(hash);
    if (!seccion) return;
    seccion.elemento.scrollIntoView({
      behavior: prefiereMovimientoReducido() ? 'auto' : 'smooth',
      block: 'start',
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !estado.libro) return;
    if (!esEditor()) {
      void sincronizarProgreso();
    } else {
      void cargarRemarquesDelLibro();
    }
  });
}

let cuadroPendiente = false;
