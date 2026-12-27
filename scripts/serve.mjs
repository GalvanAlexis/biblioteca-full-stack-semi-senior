// Servidor estático mínimo para previsualizar public/ en local con URLs limpias.
// Uso: node scripts/serve.mjs  (PORT=4173 por defecto)

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const PUERTO = Number.parseInt(process.env.PORT ?? '4173', 10);

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function resolverArchivo(rutaUrl) {
  let ruta = decodeURIComponent(rutaUrl.split('?')[0]);
  if (ruta === '/') ruta = '/index.html';

  const candidato = normalize(join(RAIZ, ruta));
  if (!candidato.startsWith(RAIZ + sep) && candidato !== RAIZ) return null;

  if (existsSync(candidato) && statSync(candidato).isFile()) return candidato;
  if (!extname(candidato) && existsSync(`${candidato}.html`))
    return `${candidato}.html`;
  if (existsSync(candidato) && statSync(candidato).isDirectory()) {
    const indice = join(candidato, 'index.html');
    if (existsSync(indice)) return indice;
  }
  return null;
}

const servidor = createServer((peticion, respuesta) => {
  const archivo = resolverArchivo(peticion.url ?? '/');
  if (!archivo) {
    respuesta.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    respuesta.end('404 — No encontrado');
    return;
  }
  respuesta.writeHead(200, {
    'Content-Type':
      TIPOS[extname(archivo).toLowerCase()] ?? 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  createReadStream(archivo).pipe(respuesta);
});

servidor.listen(PUERTO, '127.0.0.1', () => {
  console.log(`Previsualización local: http://127.0.0.1:${PUERTO}/`);
});
