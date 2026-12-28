// Servidor local para previsualizar la biblioteca: estáticos de public/ y
// las mismas funciones serverless de api/ que se despliegan en Vercel.
// Uso: node scripts/serve.mjs  (PORT=4173 por defecto)

import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { cargarEnvArchivo } from '../lib/env.js';
import login from '../api/auth/login.js';
import logout from '../api/auth/logout.js';
import me from '../api/auth/me.js';
import highlightsIndex from '../api/highlights/index.js';
import highlightsId from '../api/highlights/[id].js';
import progressIndex from '../api/progress/index.js';
import progressTotal from '../api/progress/total.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ_PROYECTO = resolve(AQUI, '..');
const RAIZ_PUBLIC = join(RAIZ_PROYECTO, 'public');
const PUERTO = Number.parseInt(process.env.PORT ?? '4173', 10);
const HOST = '127.0.0.1';

cargarEnvArchivo(join(RAIZ_PROYECTO, '.env'));

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

const COMPRIMIBLES = new Set([
  '.html',
  '.css',
  '.js',
  '.mjs',
  '.json',
  '.md',
  '.svg',
  '.txt',
]);

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

function aplicarCabecerasSeguridad(respuesta) {
  respuesta.setHeader('Content-Security-Policy', CSP);
  respuesta.setHeader('X-Content-Type-Options', 'nosniff');
  respuesta.setHeader('X-Frame-Options', 'DENY');
  respuesta.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  respuesta.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=()',
  );
  respuesta.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
    respuesta.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains',
    );
  }
}

// ---------------------------------------------------------------------------
// API: mismas rutas que Vercel mapea a api/**/*.js
// ---------------------------------------------------------------------------

const RUTAS_API = [
  { metodo: 'exacta', ruta: '/api/auth/login', handler: login },
  { metodo: 'exacta', ruta: '/api/auth/logout', handler: logout },
  { metodo: 'exacta', ruta: '/api/auth/me', handler: me },
  { metodo: 'exacta', ruta: '/api/highlights', handler: highlightsIndex },
  { metodo: 'parametro', ruta: '/api/highlights/:id', handler: highlightsId },
  { metodo: 'exacta', ruta: '/api/progress', handler: progressIndex },
  { metodo: 'exacta', ruta: '/api/progress/total', handler: progressTotal },
];

function buscarRutaApi(pathname) {
  const ruta = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  for (const entrada of RUTAS_API) {
    if (entrada.metodo === 'exacta' && ruta === entrada.ruta) {
      return { handler: entrada.handler, parametros: {} };
    }
    if (entrada.metodo === 'parametro') {
      const prefijo = entrada.ruta.slice(0, entrada.ruta.indexOf(':'));
      if (ruta.startsWith(prefijo)) {
        const resto = ruta.slice(prefijo.length);
        if (resto && !resto.includes('/')) {
          try {
            return {
              handler: entrada.handler,
              parametros: { id: decodeURIComponent(resto) },
            };
          } catch {
            return null;
          }
        }
      }
    }
  }
  return null;
}

function responderJson(respuesta, status, cuerpo, headers = {}) {
  aplicarCabecerasSeguridad(respuesta);
  respuesta.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  respuesta.end(JSON.stringify(cuerpo));
}

async function atenderApi(peticion, respuesta, url) {
  const encontrada = buscarRutaApi(url.pathname);
  if (!encontrada) {
    responderJson(respuesta, 404, {
      error: {
        code: 'no_encontrado',
        message: 'Ruta de API no encontrada.',
      },
    });
    return;
  }

  const query = {};
  const vistos = new Set();
  for (const [clave, valor] of url.searchParams) {
    if (vistos.has(clave)) {
      query[clave] = Array.isArray(query[clave])
        ? [...query[clave], valor]
        : [query[clave], valor];
    } else {
      query[clave] = valor;
      vistos.add(clave);
    }
  }
  peticion.query = { ...query, ...encontrada.parametros };

  try {
    await encontrada.handler(peticion, respuesta);
  } catch (error) {
    console.error('[serve] Error no controlado en API:', error);
    if (!respuesta.headersSent) {
      responderJson(respuesta, 500, {
        error: {
          code: 'error_interno',
          message: 'No se pudo completar la operación.',
        },
      });
    } else if (!respuesta.writableEnded) {
      respuesta.end();
    }
  }
}

// ---------------------------------------------------------------------------
// Estáticos
// ---------------------------------------------------------------------------

const cacheGzip = new Map();

function resolverArchivo(rutaUrl) {
  let ruta;
  try {
    ruta = decodeURIComponent(rutaUrl);
  } catch {
    return { error: 400 };
  }
  if (ruta === '/') ruta = '/index.html';

  const candidato = normalize(join(RAIZ_PUBLIC, ruta));
  if (!candidato.startsWith(RAIZ_PUBLIC + sep) && candidato !== RAIZ_PUBLIC) {
    return { error: 400 };
  }

  if (existsSync(candidato) && statSync(candidato).isFile()) {
    return { archivo: candidato };
  }
  if (!extname(candidato) && existsSync(`${candidato}.html`)) {
    return { archivo: `${candidato}.html` };
  }
  if (existsSync(candidato) && statSync(candidato).isDirectory()) {
    const indice = join(candidato, 'index.html');
    if (existsSync(indice)) return { archivo: indice };
  }
  return null;
}

function atenderEstatico(peticion, respuesta, url) {
  aplicarCabecerasSeguridad(respuesta);
  const resuelto = resolverArchivo(url.pathname);
  if (resuelto?.error === 400) {
    respuesta.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    respuesta.end('400 - Solicitud inválida');
    return;
  }
  if (!resuelto?.archivo) {
    respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    respuesta.end('404 - No encontrado');
    return;
  }

  const archivo = resuelto.archivo;
  const stats = statSync(archivo);
  const extension = extname(archivo).toLowerCase();
  const tipo = TIPOS[extension] ?? 'application/octet-stream';
  const etag = `W/"${stats.size}-${Math.trunc(stats.mtimeMs)}"`;

  if (peticion.headers['if-none-match'] === etag) {
    respuesta.writeHead(304, { ETag: etag });
    respuesta.end();
    return;
  }

  const cabeceras = {
    'Content-Type': tipo,
    'Cache-Control': 'no-cache',
    ETag: etag,
    Vary: 'Accept-Encoding',
  };

  const aceptaGzip = String(peticion.headers['accept-encoding'] ?? '').includes(
    'gzip',
  );
  const comprimible = COMPRIMIBLES.has(extension) && stats.size > 512;

  if (aceptaGzip && comprimible) {
    const clave = `${archivo}:${stats.size}:${stats.mtimeMs}`;
    let comprimido = cacheGzip.get(clave);
    if (!comprimido) {
      comprimido = gzipSync(readFileSync(archivo));
      cacheGzip.set(clave, comprimido);
    }
    cabeceras['Content-Encoding'] = 'gzip';
    cabeceras['Content-Length'] = comprimido.length;
    respuesta.writeHead(200, cabeceras);
    if ((peticion.method ?? 'GET').toUpperCase() === 'HEAD') {
      respuesta.end();
    } else {
      respuesta.end(comprimido);
    }
    return;
  }

  cabeceras['Content-Length'] = stats.size;
  respuesta.writeHead(200, cabeceras);
  if ((peticion.method ?? 'GET').toUpperCase() === 'HEAD') {
    respuesta.end();
    return;
  }
  createReadStream(archivo).pipe(respuesta);
}

const servidor = createServer((peticion, respuesta) => {
  const url = new URL(peticion.url ?? '/', `http://${HOST}:${PUERTO}`);
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    void atenderApi(peticion, respuesta, url);
    return;
  }
  atenderEstatico(peticion, respuesta, url);
});

servidor.listen(PUERTO, HOST, () => {
  process.stdout.write(`Previsualización local: http://${HOST}:${PUERTO}/\n`);
});
