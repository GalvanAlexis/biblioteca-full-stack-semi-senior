// Build del sitio estático:
// 1. Copia los libros de content/*.md a public/content/.
// 2. Genera public/content/libros.json con los metadatos y secciones (h2).
// 3. Copia marked y DOMPurify desde node_modules a public/vendor/.
// 4. Genera public/js/config.js con el hash de la contraseña de editor (MVP).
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

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..');
const DIR_CONTENT = join(RAIZ, 'content');
const DIR_PUBLIC = join(RAIZ, 'public');
const DIR_SALIDA_CONTENT = join(DIR_PUBLIC, 'content');
const DIR_SALIDA_VENDOR = join(DIR_PUBLIC, 'vendor');
const RUTA_CONFIG = join(DIR_PUBLIC, 'js', 'config.js');

// Carga .env local si existe (Node >= 20.12). En Vercel las variables llegan por entorno.
const rutaEnv = join(RAIZ, '.env');
if (existsSync(rutaEnv)) {
  try {
    process.loadEnvFile(rutaEnv);
  } catch {
    console.warn(
      '[build] No se pudo leer .env; se usan solo variables de entorno.',
    );
  }
}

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

function extraerSecciones(cuerpo) {
  const secciones = [];
  const usados = new Set();
  let dentroDeCodigo = false;

  for (const linea of cuerpo.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(linea)) {
      dentroDeCodigo = !dentroDeCodigo;
      continue;
    }
    if (dentroDeCodigo) continue;

    const coincidencia = /^##\s+(.+?)\s*$/.exec(linea);
    if (!coincidencia) continue;

    const titulo = coincidencia[1];
    secciones.push({
      slug: slugUnico(slugify(titulo), usados),
      title: titulo,
    });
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

  for (const archivo of archivos) {
    const markdown = readFileSync(join(DIR_CONTENT, archivo), 'utf8').replace(
      /^\uFEFF/,
      '',
    );
    const { datos, cuerpo } = parsearFrontmatter(markdown);
    const bookId = datos.bookId || archivo.replace(/\.md$/i, '');
    const number = Number.parseInt(datos.number ?? '', 10);
    const title = datos.title || bookId;
    const sections = extraerSecciones(cuerpo);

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
    console.log(
      `[build] Libro ${String(number).padStart(2, '0')}: ${archivo} (${sections.length} secciones)`,
    );
  }

  libros.sort((a, b) => a.number - b.number);
  writeFileSync(
    join(DIR_SALIDA_CONTENT, 'libros.json'),
    `${JSON.stringify({ libros }, null, 2)}\n`,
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

function generarConfig() {
  const hash = String(process.env.ADMIN_PASSWORD_HASH ?? '')
    .trim()
    .toLowerCase();
  const valido = /^[a-f0-9]{64}$/.test(hash);

  if (hash && !valido) {
    throw new Error(
      '[build] ADMIN_PASSWORD_HASH debe ser un SHA-256 hexadecimal de 64 caracteres.',
    );
  }
  if (!valido) {
    console.warn(
      '[build] ADMIN_PASSWORD_HASH no definido: el modo editor quedará deshabilitado en esta compilación.',
    );
  }

  mkdirSync(dirname(RUTA_CONFIG), { recursive: true });
  writeFileSync(
    RUTA_CONFIG,
    `// Archivo generado por scripts/build.mjs. No editar a mano.\nexport const CONFIG = Object.freeze({ adminPasswordHash: '${valido ? hash : ''}' });\n`,
    'utf8',
  );
}

const manifiesto = construirContenido();
copiarVendor();
generarConfig();
console.log(
  `[build] Listo: ${manifiesto.libros.length} libro(s) en public/content, vendor copiado y config generada.`,
);
