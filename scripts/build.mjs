// Build del sitio estático:
// 1. Copia los libros de content/*.md a public/content/.
// 2. Genera public/content/libros.json con los metadatos y secciones (h2).
// 3. Copia marked y DOMPurify desde node_modules a public/vendor/.
//
// Uso: node scripts/build.mjs

import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugify, slugUnico } from '../public/js/slug.js';
import { cargarEnvArchivo } from '../lib/env.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..');

// Carga .env local sin sobrescribir variables ya presentes en el entorno.
cargarEnvArchivo(join(RAIZ, '.env'));

// Permite construir con un directorio de contenido alternativo (fixtures E2E).
const DIR_CONTENT = process.env.BIBLIOTECA_CONTENIDO_DIR
  ? resolve(RAIZ, process.env.BIBLIOTECA_CONTENIDO_DIR)
  : join(RAIZ, 'content');
const DIR_PUBLIC = join(RAIZ, 'public');
const DIR_SALIDA_CONTENT = join(DIR_PUBLIC, 'content');
const DIR_SALIDA_VENDOR = join(DIR_PUBLIC, 'vendor');

function parsearFrontmatter(markdown) {
  const coincidencia = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(markdown);
  if (!coincidencia) return { datos: {}, cuerpo: markdown };

  const datos = {};
  for (const linea of coincidencia[1].split(/\r?\n/)) {
    const separador = linea.indexOf(':');
    if (separador === -1) continue;
    const clave = linea.slice(0, separador).trim();
    let valor = linea.slice(separador + 1).trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"')) ||
      (valor.startsWith("'") && valor.endsWith("'"))
    ) {
      valor = valor.slice(1, -1);
    }
    datos[clave] = valor;
  }

  return { datos, cuerpo: markdown.slice(coincidencia[0].length) };
}

function limpiarMarkdown(texto) {
  return String(texto ?? '')
    .replace(/```[^\n]*\r?\n([\s\S]*?)```/g, ' $1 ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[\[libro:([a-z0-9-]+)(?:#([a-z0-9-]+))?\]\]/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_~|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extraerSecciones(cuerpo) {
  const secciones = [];
  const usados = new Set();
  let dentroDeCodigo = false;
  let actual = null;

  for (const linea of cuerpo.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(linea)) {
      dentroDeCodigo = !dentroDeCodigo;
      if (actual) actual.lineas.push(linea);
      continue;
    }

    if (!dentroDeCodigo) {
      const h2 = /^##\s+(.+?)\s*$/.exec(linea);
      if (h2) {
        const titulo = h2[1];
        actual = {
          slug: slugUnico(slugify(titulo), usados),
          title: titulo,
          subheadings: [],
          lineas: [],
        };
        secciones.push(actual);
        continue;
      }

      const h3 = /^###\s+(.+?)\s*$/.exec(linea);
      if (h3 && actual) {
        actual.subheadings.push(h3[1]);
        continue;
      }
    }

    if (actual) actual.lineas.push(linea);
  }

  return secciones;
}

function limpiarDirectorio(directorio) {
  rmSync(directorio, { recursive: true, force: true });
  mkdirSync(directorio, { recursive: true });
}

function construirContenido() {
  limpiarDirectorio(DIR_SALIDA_CONTENT);

  if (!existsSync(DIR_CONTENT)) {
    console.warn('[build] No existe content/; se genera un manifiesto vacío.');
    return { libros: [] };
  }

  const archivos = readdirSync(DIR_CONTENT)
    .filter((nombre) => nombre.toLowerCase().endsWith('.md'))
    .sort();

  const libros = [];
  const indiceBusqueda = [];

  for (const archivo of archivos) {
    const markdown = readFileSync(join(DIR_CONTENT, archivo), 'utf8').replace(
      /^\uFEFF/,
      '',
    );
    const { datos, cuerpo } = parsearFrontmatter(markdown);
    const bookId = datos.bookId || archivo.replace(/\.md$/i, '');
    const number = Number.parseInt(datos.number ?? '', 10);
    const title = datos.title || bookId;
    const seccionesCompletas = extraerSecciones(cuerpo);
    const sections = seccionesCompletas.map(({ slug, title: secTitle }) => ({
      slug,
      title: secTitle,
    }));

    if (!Number.isFinite(number)) {
      throw new Error(
        `[build] ${archivo}: falta el campo numérico "number" en el frontmatter.`,
      );
    }
    if (sections.length < 10) {
      console.warn(
        `[build] ${archivo}: ${sections.length} secciones h2 (el estándar pide al menos 10).`,
      );
    }

    cpSync(join(DIR_CONTENT, archivo), join(DIR_SALIDA_CONTENT, archivo));
    libros.push({
      bookId,
      number,
      title,
      subtitle: datos.subtitle || '',
      estimatedMinutes: Number.parseInt(datos.estimatedMinutes ?? '0', 10) || 0,
      file: archivo,
      sections,
    });
    indiceBusqueda.push({
      bookId,
      number,
      sections: seccionesCompletas.map((s) => ({
        slug: s.slug,
        title: s.title,
        subheadings: s.subheadings,
        text: limpiarMarkdown(s.lineas.join('\n')),
      })),
    });
    process.stdout.write(
      `[build] Libro ${String(number).padStart(2, '0')}: ${archivo} (${sections.length} secciones)\n`,
    );
  }

  libros.sort((a, b) => a.number - b.number);
  indiceBusqueda.sort((a, b) => a.number - b.number);
  writeFileSync(
    join(DIR_SALIDA_CONTENT, 'libros.json'),
    `${JSON.stringify({ libros }, null, 2)}\n`,
    'utf8',
  );
  writeFileSync(
    join(DIR_SALIDA_CONTENT, 'indice-busqueda.json'),
    `${JSON.stringify({ libros: indiceBusqueda })}\n`,
    'utf8',
  );
  return { libros };
}

function copiarVendor() {
  limpiarDirectorio(DIR_SALIDA_VENDOR);
  const archivos = [
    ['node_modules/marked/lib/marked.esm.js', 'marked.esm.js'],
    ['node_modules/dompurify/dist/purify.es.mjs', 'purify.es.mjs'],
  ];
  for (const [origenRelativo, destino] of archivos) {
    const origen = join(RAIZ, origenRelativo);
    if (!existsSync(origen)) {
      throw new Error(
        `[build] No se encontró ${origenRelativo}. Ejecuta npm install.`,
      );
    }
    cpSync(origen, join(DIR_SALIDA_VENDOR, destino));
  }
}

const manifiesto = construirContenido();
copiarVendor();
process.stdout.write(
  `[build] Listo: ${manifiesto.libros.length} libro(s) en public/content y vendor copiado.\n`,
);
