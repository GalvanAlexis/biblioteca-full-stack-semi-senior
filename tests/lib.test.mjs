import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import bcrypt from 'bcryptjs';
import {
  analizarLibro,
  buscarLibroCatalogo,
  cargarCatalogo,
  configurarCatalogo,
  directorioContenidoPorDefecto,
  existeSeccionCatalogo,
  exigirLibroCatalogo,
  exigirSeccionCatalogo,
  extraerSecciones,
  obtenerCatalogo,
  parsearFrontmatter,
} from '../lib/catalogo.js';
import { crearDb, crearKvDesdeEntorno } from '../lib/db.js';
import { cargarEnvArchivo } from '../lib/env.js';
import { ErrorAplicacion, ErrorValidacion } from '../lib/errores.js';
import { COLORES_REMARQUE, crearRemarqueSchema } from '../lib/esquemas.js';
import {
  crearManejador,
  exigirMetodo,
  leerCuerpoJson,
  parametroQuery,
  verificarOrigen,
} from '../lib/http.js';
import { crearKvArchivo, crearKvMemoria, crearKvRedis } from '../lib/kv.js';
import { limitarPeticiones, obtenerIp } from '../lib/limites.js';
import { calcularPorcentaje } from '../lib/progreso.js';
import { serializarRemarque } from '../lib/remarques.js';
import {
  NOMBRE_COOKIE,
  TTL_SESION_SEGUNDOS,
  firmarToken,
  leerCookies,
  serializarCookieEliminada,
  serializarCookieSesion,
  sesionDePeticion,
  tipoHashConfigurado,
  usuarioAdmin,
  verificarCredenciales,
  verificarToken,
} from '../lib/sesion.js';
import { validar } from '../lib/validacion.js';

const SECRETO = 'secreto-de-pruebas-con-mas-de-32-caracteres-abcdef';

test('catalogo: parsea frontmatter, secciones y metadatos', () => {
  const md = `---\nbookId: 05-prueba\nnumber: 5\ntitle: "Libro de prueba"\nsubtitle: 'Sub'\nestimatedMinutes: 12\n---\n\n# Título\n\n## Primera sección\n\nTexto\n\n\`\`\`\n## No es sección\n\`\`\`\n\n## ¡Segunda sección!\n\nMás texto\n`;
  const { datos, cuerpo } = parsearFrontmatter(md);
  assert.equal(datos.bookId, '05-prueba');
  assert.equal(datos.subtitle, 'Sub');
  assert.ok(cuerpo.includes('## Primera sección'));

  const secciones = extraerSecciones(cuerpo);
  assert.deepEqual(
    secciones.map((s) => s.slug),
    ['primera-seccion', 'segunda-seccion'],
  );

  const analizado = analizarLibro('05-prueba.md', `\uFEFF${md}`);
  assert.equal(analizado.numberFinito, true);
  assert.equal(analizado.info.bookId, '05-prueba');
  assert.equal(analizado.info.number, 5);
  assert.equal(analizado.info.estimatedMinutes, 12);
  assert.equal(analizado.info.sections.length, 2);
});

test('catalogo: sin frontmatter usa el nombre del archivo y secciones vacías', () => {
  const { datos, cuerpo } = parsearFrontmatter('# Hola\n');
  assert.deepEqual(datos, {});
  assert.equal(cuerpo, '# Hola\n');
  const analizado = analizarLibro('99-sin-titulo.md', '# Hola\n');
  assert.equal(analizado.numberFinito, false);
  assert.equal(analizado.info.bookId, '99-sin-titulo');
  assert.equal(analizado.info.title, '99-sin-titulo');
});

test('catalogo: carga desde disco, busca y exige libros y secciones', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bib-catalogo-'));
  try {
    writeFileSync(
      join(dir, '01-uno.md'),
      '---\nnumber: 1\ntitle: Uno\n---\n\n## Inicio\n\n## Fin\n',
      'utf8',
    );
    writeFileSync(
      join(dir, '02-dos.md'),
      '---\nnumber: 2\ntitle: Dos\n---\n\n## Única\n',
      'utf8',
    );
    const catalogo = cargarCatalogo(dir);
    assert.equal(catalogo.libros.length, 2);
    assert.equal(catalogo.libros[0].bookId, '01-uno');
    assert.equal(catalogo.libros[1].bookId, '02-dos');
    assert.ok(buscarLibroCatalogo(catalogo, '01-uno'));
    assert.equal(existeSeccionCatalogo(catalogo, '01-uno', 'inicio'), true);
    assert.equal(existeSeccionCatalogo(catalogo, '01-uno', 'nada'), false);
    assert.equal(existeSeccionCatalogo(catalogo, '99-nada', 'inicio'), false);

    assert.throws(
      () => exigirLibroCatalogo(catalogo, '99-nada', 'book'),
      (error) => error instanceof ErrorValidacion && error.status === 400,
    );
    assert.throws(
      () => exigirSeccionCatalogo(catalogo, '01-uno', 'nada'),
      (error) => error instanceof ErrorValidacion,
    );
    assert.equal(
      exigirSeccionCatalogo(catalogo, '01-uno', 'fin').bookId,
      '01-uno',
    );
    assert.equal(
      directorioContenidoPorDefecto({}),
      join(process.cwd(), 'content'),
    );
    assert.equal(
      directorioContenidoPorDefecto({ BIBLIOTECA_CONTENIDO_DIR: dir }),
      dir,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('catalogo: catalogo forzado y errores de number inválido', () => {
  const original = obtenerCatalogo();
  try {
    configurarCatalogo({ libros: [] });
    assert.deepEqual(obtenerCatalogo(), { libros: [] });
  } finally {
    configurarCatalogo(null);
  }
  assert.deepEqual(obtenerCatalogo().libros, original.libros);

  const dir = mkdtempSync(join(tmpdir(), 'bib-catalogo-malo-'));
  try {
    writeFileSync(join(dir, 'malo.md'), '---\ntitle: Malo\n---\n', 'utf8');
    assert.throws(() => cargarCatalogo(dir), /number/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('calcularPorcentaje acota y redondea', () => {
  assert.equal(calcularPorcentaje(1, 3), 33);
  assert.equal(calcularPorcentaje(2, 3), 67);
  assert.equal(calcularPorcentaje(0, 0), 0);
  assert.equal(calcularPorcentaje(-4, 10), 0);
  assert.equal(calcularPorcentaje(99, 10), 100);
});

test('esquemas: solo admite dos colores y valida offsets', () => {
  assert.deepEqual([...COLORES_REMARQUE], ['yellow', 'green']);
  const base = {
    bookId: '01-fundamentos',
    sectionId: 'seccion-uno',
    color: 'yellow',
    quote: 'hola',
    startOffset: 3,
    endOffset: 7,
  };
  const valido = validar(crearRemarqueSchema, base);
  assert.equal(valido.prefix, '');
  assert.equal(valido.suffix, '');
  assert.throws(
    () => validar(crearRemarqueSchema, { ...base, color: 'blue' }),
    ErrorValidacion,
  );
  assert.throws(
    () => validar(crearRemarqueSchema, { ...base, endOffset: 9 }),
    ErrorValidacion,
  );
});

test('sesion: firma, verifica, expira y rechaza manipulaciones', () => {
  const ahora = 1_800_000_000_000;
  const token = firmarToken({ username: 'admin', secreto: SECRETO, ahora });
  const payload = verificarToken(token, { secreto: SECRETO, ahora });
  assert.equal(payload.sub, 'admin');
  assert.equal(payload.exp - payload.iat, TTL_SESION_SEGUNDOS);
  assert.equal(
    verificarToken(token, {
      secreto: SECRETO,
      ahora: ahora + (TTL_SESION_SEGUNDOS + 1) * 1000,
    }),
    null,
  );
  assert.ok(
    verificarToken(token, {
      secreto: SECRETO,
      ahora: ahora + (TTL_SESION_SEGUNDOS - 1) * 1000,
    }),
  );
  assert.equal(verificarToken(`${token}x`, { secreto: SECRETO, ahora }), null);
  assert.equal(
    verificarToken('sin.punto.valido', { secreto: SECRETO, ahora }),
    null,
  );
  assert.equal(verificarToken('', { secreto: SECRETO, ahora }), null);
  assert.equal(verificarToken(null, { secreto: SECRETO, ahora }), null);
  assert.throws(() => firmarToken({ username: 'admin', secreto: 'corto' }));

  const [codificado, firma] = token.split('.');
  const otroPayload = Buffer.from(
    JSON.stringify({
      sub: 'otro',
      iat: payload.iat,
      exp: payload.exp + 1,
      jti: 'x',
    }),
  ).toString('base64url');
  assert.equal(
    verificarToken(`${otroPayload}.${firma}`, { secreto: SECRETO, ahora }),
    null,
  );
  assert.equal(
    verificarToken(`${codificado}.firma`, { secreto: SECRETO, ahora }),
    null,
  );
});

test('sesion: cookies, lectura y sesión de petición', () => {
  assert.match(
    serializarCookieSesion('tok en', { secure: true }),
    /^session=tok%20en; Path=\/; HttpOnly; SameSite=Strict; Max-Age=2592000; Secure$/,
  );
  assert.match(
    serializarCookieEliminada(),
    /^session=; Path=\/; HttpOnly; SameSite=Strict; Max-Age=0/,
  );
  assert.equal(NOMBRE_COOKIE, 'session');
  assert.deepEqual(leerCookies({}), {});
  assert.deepEqual(
    leerCookies({
      headers: { cookie: 'a=1; session=abc%2Edef; roto=%E0%A4%A' },
    }),
    { a: '1', session: 'abc.def', roto: '%E0%A4%A' },
  );

  const token = firmarToken({ username: 'admin', secreto: SECRETO });
  const req = { headers: { cookie: `session=${token}` } };
  assert.equal(sesionDePeticion(req, { SESSION_SECRET: SECRETO }).sub, 'admin');
  assert.equal(sesionDePeticion(req, { SESSION_SECRET: 'corto' }), null);
  assert.equal(
    sesionDePeticion({ headers: {} }, { SESSION_SECRET: SECRETO }),
    null,
  );
});

test('sesion: credenciales bcrypt y sha256 legado', async () => {
  const hashBcrypt = bcrypt.hashSync('clave-buena', 4);
  assert.equal(
    await verificarCredenciales('admin', 'clave-buena', {
      ADMIN_PASSWORD_HASH: hashBcrypt,
    }),
    true,
  );
  assert.equal(
    await verificarCredenciales('admin', 'mala', {
      ADMIN_PASSWORD_HASH: hashBcrypt,
    }),
    false,
  );
  assert.equal(
    await verificarCredenciales('otro', 'clave-buena', {
      ADMIN_PASSWORD_HASH: hashBcrypt,
    }),
    false,
  );

  const sha = createHash('sha256').update('clave-legacy').digest('hex');
  assert.equal(
    await verificarCredenciales('root', 'clave-legacy', {
      ADMIN_USER: 'root',
      ADMIN_PASSWORD_HASH: sha,
    }),
    true,
  );
  assert.equal(
    await verificarCredenciales('root', 'otra', {
      ADMIN_USER: 'root',
      ADMIN_PASSWORD_HASH: sha,
    }),
    false,
  );
  assert.equal(
    await verificarCredenciales('admin', 'x', {
      ADMIN_PASSWORD_HASH: 'invalido',
    }),
    false,
  );
  assert.equal(
    await verificarCredenciales('admin', 'x', {
      ADMIN_PASSWORD_HASH: '',
      ADMIN_USER: '',
    }),
    false,
  );

  assert.equal(usuarioAdmin({}), 'admin');
  assert.equal(usuarioAdmin({ ADMIN_USER: ' editor ' }), 'editor');
  assert.equal(
    tipoHashConfigurado({ ADMIN_PASSWORD_HASH: hashBcrypt }),
    'bcrypt',
  );
  assert.equal(
    tipoHashConfigurado({ ADMIN_PASSWORD_HASH: sha }),
    'sha256-legado',
  );
  assert.equal(tipoHashConfigurado({}), 'ninguno');
});

test('http: verificarOrigen acepta mismo origen y rechaza otro', () => {
  assert.doesNotThrow(() =>
    verificarOrigen({
      headers: { origin: 'http://localhost:4173', host: 'localhost:4173' },
    }),
  );
  assert.doesNotThrow(() =>
    verificarOrigen({
      headers: {
        origin: 'https://alecv.vercel.app',
        host: 'interno',
        'x-forwarded-host': 'alecv.vercel.app',
        'x-forwarded-proto': 'https',
      },
    }),
  );
  assert.doesNotThrow(() => verificarOrigen({ headers: {} }));
  assert.throws(
    () =>
      verificarOrigen({
        headers: { origin: 'http://evil.test', host: 'localhost:4173' },
      }),
    (error) => error instanceof ErrorAplicacion && error.status === 403,
  );
  assert.throws(
    () => verificarOrigen({ headers: { origin: 'no es url', host: 'x' } }),
    ErrorAplicacion,
  );
});

test('kv memoria: get, set con TTL, del e incr', async () => {
  const kv = crearKvMemoria({ inicial: 'valor' });
  assert.equal(await kv.get('inicial'), 'valor');
  await kv.set('k', 'v');
  assert.equal(await kv.get('k'), 'v');
  await kv.set('temporal', 'v', { ttl: 0.01 });
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(await kv.get('temporal'), null);
  await kv.del('k');
  assert.equal(await kv.get('k'), null);
  assert.equal(await kv.incr('c'), 1);
  assert.equal(await kv.incr('c'), 2);
  assert.equal(await kv.incr('c2', 60), 1);
  assert.equal(await kv.incr('c2', 60), 2);
});

test('kv archivo: persiste, respeta TTL y tolera archivos corruptos', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'bib-kv-'));
  const ruta = join(dir, 'sub', 'kv.json');
  try {
    const kv = crearKvArchivo(ruta);
    assert.equal(await kv.get('nada'), null);
    await kv.set('a', '1');
    assert.equal(await kv.get('a'), '1');
    await kv.set('b', '2', { ttl: 0.01 });
    await new Promise((resolve) => setTimeout(resolve, 20));
    assert.equal(await kv.get('b'), null);
    await kv.del('a');
    assert.equal(await kv.get('a'), null);
    await kv.del('inexistente');
    assert.equal(await kv.incr('n'), 1);
    assert.equal(await kv.incr('n', 60), 2);
    assert.equal(await kv.incr('n2', 60), 1);

    writeFileSync(ruta, '{ corrupto', 'utf8');
    assert.equal(await kv.get('a'), null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('kv redis: traduce comandos a la API REST y propaga errores', async () => {
  const llamadas = [];
  const respuestas = [];
  const fetchFalso = async (url, opciones) => {
    llamadas.push({ url, opciones });
    const cuerpo = JSON.parse(opciones.body);
    if (cuerpo[0] === 'GET') {
      return {
        ok: true,
        json: async () => ({ result: respuestas.shift() ?? null }),
      };
    }
    if (cuerpo[0] === 'INCR') {
      return { ok: true, json: async () => ({ result: 3 }) };
    }
    return { ok: true, json: async () => ({ result: 'OK' }) };
  };
  const kv = crearKvRedis({
    url: 'https://kv.example/',
    token: 'tok',
    fetchImpl: fetchFalso,
  });

  assert.equal(await kv.get('clave'), null);
  respuestas.push('valor');
  assert.equal(await kv.get('clave'), 'valor');
  await kv.set('a', 'b');
  await kv.set('a', 'b', { ttl: 60 });
  await kv.del('a');
  assert.equal(await kv.incr('n'), 3);
  assert.equal(await kv.incr('n', 30), 3);

  const comandos = llamadas.map((l) => JSON.parse(l.opciones.body));
  assert.deepEqual(comandos[0], ['GET', 'clave']);
  assert.deepEqual(comandos[2], ['SET', 'a', 'b']);
  assert.deepEqual(comandos[3], ['SET', 'a', 'b', 'EX', '60']);
  assert.deepEqual(comandos[4], ['DEL', 'a']);
  assert.deepEqual(comandos[5], ['INCR', 'n']);
  assert.equal(llamadas[0].url, 'https://kv.example');
  assert.equal(llamadas[0].opciones.headers.Authorization, 'Bearer tok');

  const falla = crearKvRedis({
    url: 'https://kv.example',
    token: 'tok',
    fetchImpl: async () => ({ ok: false, status: 500 }),
  });
  await assert.rejects(() => falla.get('x'), /HTTP 500/);
  const errorKv = crearKvRedis({
    url: 'https://kv.example',
    token: 'tok',
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({ error: 'boom' }),
    }),
  });
  await assert.rejects(() => errorKv.get('x'), /boom/);
});

test('db: selecciona adaptador según entorno y guarda progreso y remarques', async () => {
  assert.ok(crearKvDesdeEntorno({ BIBLIOTECA_KV_MEMORIA: '1' }));
  assert.ok(
    crearKvDesdeEntorno({
      KV_REST_API_URL: 'https://x',
      KV_REST_API_TOKEN: 't',
    }),
  );
  const dir = mkdtempSync(join(tmpdir(), 'bib-db-'));
  try {
    const db = crearDb(crearKvMemoria());
    await db.setSectionRead('admin', { bookId: 'libro', sectionId: 's1' });
    assert.deepEqual(await db.getReadSections('admin', 'libro'), ['s1']);
    assert.deepEqual((await db.getAllProgress('admin')).libro.s1.length, 24);

    const creado = await db.createHighlight('admin', {
      bookId: 'libro',
      sectionId: 's1',
      color: 'yellow',
      quote: 'abc',
      prefix: '',
      suffix: '',
      startOffset: 0,
      endOffset: 3,
    });
    assert.equal(creado.bookId, 'libro');
    assert.equal((await db.getHighlights('admin', 'libro')).length, 1);
    assert.equal((await db.getHighlights('admin', 'otro')).length, 0);
    await assert.rejects(() => db.getHighlights('admin', ''));

    const actualizado = await db.updateHighlight('admin', creado.id, {
      color: 'green',
    });
    assert.equal(actualizado.color, 'green');
    await assert.rejects(
      () => db.updateHighlight('admin', '12345678', { color: 'green' }),
      /no encontrado/i,
    );

    assert.equal(await db.deleteHighlight('admin', 'inexistente1'), false);
    assert.equal(await db.deleteHighlight('admin', creado.id), true);

    await db.setSectionUnread('admin', { bookId: 'libro', sectionId: 's1' });
    assert.deepEqual(await db.getReadSections('admin', 'libro'), []);
    await db.setSectionUnread('admin', { bookId: 'otro', sectionId: 'nada' });
    await db.setSectionUnread('admin', { bookId: 'libro', sectionId: 'nada' });

    const serializado = serializarRemarque(creado);
    assert.equal(serializado.bookId, undefined);
    assert.equal(serializado.sectionId, 's1');

    const dbArchivo = crearDb(crearKvArchivo(join(dir, 'kv.json')));
    await dbArchivo.setSectionRead('admin', {
      bookId: 'libro',
      sectionId: 's1',
    });
    assert.deepEqual(await dbArchivo.getReadSections('admin', 'libro'), ['s1']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('limites: obtiene IP y lanza 429 al superar el máximo', async () => {
  assert.equal(
    obtenerIp({ headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' } }),
    '1.2.3.4',
  );
  assert.equal(obtenerIp({ headers: { 'x-real-ip': '9.9.9.9' } }), '9.9.9.9');
  assert.equal(
    obtenerIp({ socket: { remoteAddress: '127.0.0.1' } }),
    '127.0.0.1',
  );
  assert.equal(obtenerIp({}), 'desconocida');

  const db = crearDb(crearKvMemoria());
  const req = { headers: { 'x-forwarded-for': '203.0.113.5' } };
  const opciones = {
    clave: 'prueba',
    maximo: 2,
    ventanaSegundos: 60,
    mensaje: 'Demasiados intentos.',
  };
  const primera = await limitarPeticiones(db, req, opciones);
  assert.equal(primera.cuenta, 1);
  assert.equal(primera.clave, 'bib:rl:prueba:203.0.113.5');
  await limitarPeticiones(db, req, opciones);
  await assert.rejects(
    () => limitarPeticiones(db, req, opciones),
    (error) =>
      error instanceof ErrorAplicacion &&
      error.status === 429 &&
      error.headers['Retry-After'] === '60',
  );
});

test('env: carga .env sin sobrescribir variables existentes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bib-env-'));
  try {
    const ruta = join(dir, '.env');
    writeFileSync(ruta, 'A=uno\nB="dos"\n', 'utf8');
    const destino = { A: 'previo' };
    cargarEnvArchivo(ruta, destino);
    assert.equal(destino.A, 'previo');
    assert.equal(destino.B, 'dos');
    cargarEnvArchivo(join(dir, 'no-existe'), destino);
    writeFileSync(ruta, 'no es env valido ????', 'utf8');
    assert.doesNotThrow(() => cargarEnvArchivo(ruta, destino));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('http: leerCuerpoJson acepta objeto, texto, buffer y stream con límite', async () => {
  assert.deepEqual(await leerCuerpoJson({ body: { a: 1 } }), { a: 1 });
  assert.deepEqual(await leerCuerpoJson({ body: '{"b":2}' }), { b: 2 });
  assert.deepEqual(await leerCuerpoJson({ body: Buffer.from('{"c":3}') }), {
    c: 3,
  });
  assert.deepEqual(await leerCuerpoJson({ body: '' }), {});
  await assert.rejects(
    () => leerCuerpoJson({ body: 'no-json' }),
    ErrorValidacion,
  );

  async function* iterable(partes) {
    for (const parte of partes) yield parte;
  }
  assert.deepEqual(
    await leerCuerpoJson(iterable([Buffer.from('{"d":'), Buffer.from('4}')])),
    { d: 4 },
  );
  assert.deepEqual(await leerCuerpoJson(iterable([])), {});
  await assert.rejects(
    () => leerCuerpoJson(iterable(['no-json'])),
    ErrorValidacion,
  );

  const grande = async function* () {
    yield Buffer.alloc(64 * 1024 + 1);
  };
  await assert.rejects(
    () => leerCuerpoJson(grande()),
    (error) =>
      error.status === 413 && error.codigo === 'cuerpo_demasiado_grande',
  );

  const roto = {
    [Symbol.asyncIterator]() {
      return {
        async next() {
          throw new Error('boom');
        },
      };
    },
  };
  await assert.rejects(() => leerCuerpoJson(roto), ErrorValidacion);
});

test('http: exigirMetodo y parametroQuery', () => {
  assert.equal(exigirMetodo({ method: 'post' }, ['POST']), 'POST');
  assert.equal(exigirMetodo({}, ['GET']), 'GET');
  assert.throws(
    () => exigirMetodo({ method: 'PUT' }, ['GET', 'POST']),
    (error) =>
      error.status === 405 &&
      error.codigo === 'metodo_no_permitido' &&
      error.headers.Allow === 'GET, POST',
  );
  assert.equal(parametroQuery({ query: { id: 'uno' } }, 'id'), 'uno');
  assert.equal(parametroQuery({ query: { id: ['uno', 'dos'] } }, 'id'), 'uno');
  assert.equal(parametroQuery({}, 'id'), undefined);
});

function respuestaFalsa() {
  return {
    statusCode: 0,
    headersSent: false,
    writableEnded: false,
    headers: {},
    body: '',
    setHeader(nombre, valor) {
      this.headers[nombre.toLowerCase()] = valor;
    },
    end(parte) {
      if (parte) this.body += String(parte);
      this.headersSent = true;
      this.writableEnded = true;
    },
  };
}

test('http: crearManejador uniforma errores de aplicación e inesperados', async () => {
  const resApp = respuestaFalsa();
  await crearManejador(async () => {
    throw new ErrorValidacion('Datos malos.', [
      { field: 'color', message: 'Inválido' },
    ]);
  })({ method: 'GET', headers: {} }, resApp);
  assert.equal(resApp.statusCode, 400);
  assert.deepEqual(JSON.parse(resApp.body), {
    error: {
      code: 'validacion',
      message: 'Datos malos.',
      details: [{ field: 'color', message: 'Inválido' }],
    },
  });
  assert.equal(resApp.headers['cache-control'], 'no-store');

  const res500 = respuestaFalsa();
  const original = console.error;
  console.error = () => {};
  try {
    await crearManejador(async () => {
      throw new Error('inesperado');
    })({ method: 'GET', headers: {} }, res500);
  } finally {
    console.error = original;
  }
  assert.equal(res500.statusCode, 500);
  const cuerpo = JSON.parse(res500.body);
  assert.equal(cuerpo.error.code, 'error_interno');
  assert.equal(cuerpo.error.message, 'No se pudo completar la operación.');

  const resRespondido = respuestaFalsa();
  resRespondido.headersSent = true;
  await crearManejador(async () => {
    throw new Error('tarde');
  })({ method: 'GET', headers: {} }, resRespondido);
  assert.equal(resRespondido.statusCode, 0);

  const resOrigen = respuestaFalsa();
  await crearManejador(async () => {
    throw new Error('no debe ejecutarse');
  })(
    {
      method: 'POST',
      headers: { origin: 'https://otro.example', host: 'localhost:4173' },
    },
    resOrigen,
  );
  assert.equal(resOrigen.statusCode, 403);
  assert.equal(JSON.parse(resOrigen.body).error.code, 'origen_no_permitido');
});

test('errores: ErrorAplicacion expone mensaje, código y estado', () => {
  const error = new ErrorAplicacion({
    status: 418,
    codigo: 'tetera',
    mensaje: 'Soy una tetera.',
    headers: { 'X-Test': '1' },
  });
  assert.equal(error.status, 418);
  assert.equal(error.codigo, 'tetera');
  assert.equal(error.mensaje, 'Soy una tetera.');
  assert.equal(error.message, 'Soy una tetera.');
  assert.equal(error.headers['X-Test'], '1');
  const defecto = new ErrorAplicacion();
  assert.equal(defecto.status, 500);
  assert.equal(defecto.codigo, 'error_interno');
});
