import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import bcrypt from 'bcryptjs';
import login from '../api/auth/login.js';
import logout from '../api/auth/logout.js';
import me from '../api/auth/me.js';
import highlightsIndex from '../api/highlights/index.js';
import highlightsId from '../api/highlights/[id].js';
import progressIndex from '../api/progress/index.js';
import progressTotal from '../api/progress/total.js';
import { configurarCatalogo } from '../lib/catalogo.js';
import { configurarDb, crearDb } from '../lib/db.js';
import { firmarToken } from '../lib/sesion.js';

const SECRETO = 'secreto-de-pruebas-con-mas-de-32-caracteres-abcdef';
const PASSWORD = 'clave-segura-123';
const HASH = bcrypt.hashSync(PASSWORD, 4);

const CATALOGO = {
  libros: [
    {
      bookId: '01-fundamentos',
      number: 1,
      title: 'Fundamentos',
      subtitle: '',
      estimatedMinutes: 10,
      file: '01-fundamentos.md',
      sections: [
        { slug: 'seccion-uno', title: 'Sección uno' },
        { slug: 'seccion-dos', title: 'Sección dos' },
      ],
    },
    {
      bookId: '02-lenguajes',
      number: 2,
      title: 'Lenguajes',
      subtitle: '',
      estimatedMinutes: 5,
      file: '02-lenguajes.md',
      sections: [{ slug: 'tipos', title: 'Tipos' }],
    },
  ],
};

function crearRespuesta() {
  const cabeceras = new Map();
  let cuerpo = '';
  const res = {
    statusCode: 200,
    headersSent: false,
    writableEnded: false,
    setHeader(nombre, valor) {
      cabeceras.set(nombre.toLowerCase(), valor);
    },
    getHeader(nombre) {
      return cabeceras.get(nombre.toLowerCase());
    },
    end(parte) {
      if (parte) cuerpo += String(parte);
      this.headersSent = true;
      this.writableEnded = true;
    },
    get cuerpo() {
      return cuerpo;
    },
  };
  return res;
}

async function invocar(handler, opciones = {}) {
  const {
    method = 'GET',
    query = {},
    body,
    headers = {},
    ip = '203.0.113.10',
  } = opciones;
  const req = {
    method,
    query,
    headers: { ...(ip ? { 'x-forwarded-for': ip } : {}), ...headers },
    socket: {},
    ...(body !== undefined ? { body } : {}),
  };
  const res = crearRespuesta();
  await handler(req, res);
  let json = null;
  if (res.cuerpo) {
    try {
      json = JSON.parse(res.cuerpo);
    } catch {
      json = null;
    }
  }
  return {
    status: res.statusCode,
    headers: res.headersSent ? res : null,
    cuerpo: res.cuerpo,
    json,
    cookie: res.getHeader('set-cookie'),
    allow: res.getHeader('allow'),
    retryAfter: res.getHeader('retry-after'),
  };
}

function extraerCookie(setCookie) {
  return String(setCookie).split(';')[0];
}

async function iniciarSesion(ip = '203.0.113.10') {
  const r = await invocar(login, {
    method: 'POST',
    body: { username: 'admin', password: PASSWORD },
    ip,
  });
  assert.equal(r.status, 200);
  return extraerCookie(r.cookie);
}

const DATOS_REMARQUE = {
  bookId: '01-fundamentos',
  sectionId: 'seccion-uno',
  color: 'yellow',
  quote: 'hola',
  prefix: 'pre',
  suffix: 'pos',
  startOffset: 4,
  endOffset: 8,
};

beforeEach(() => {
  process.env.SESSION_SECRET = SECRETO;
  process.env.ADMIN_USER = 'admin';
  process.env.ADMIN_PASSWORD_HASH = HASH;
  configurarCatalogo(CATALOGO);
  configurarDb(crearDb(crearKvMemoria()));
});

afterEach(() => {
  configurarCatalogo(null);
  configurarDb(null);
});

function crearKvMemoria() {
  const datos = new Map();
  return {
    async get(clave) {
      return datos.has(clave) ? datos.get(clave) : null;
    },
    async set(clave, valor) {
      datos.set(clave, String(valor));
    },
    async del(clave) {
      datos.delete(clave);
    },
    async incr(clave) {
      const nuevo = Number(datos.get(clave) ?? 0) + 1;
      datos.set(clave, String(nuevo));
      return nuevo;
    },
  };
}

// ---------------------------------------------------------------------------
// Autenticación
// ---------------------------------------------------------------------------

test('login rechaza credenciales inválidas con mensaje genérico', async () => {
  const r = await invocar(login, {
    method: 'POST',
    body: { username: 'admin', password: 'incorrecta' },
  });
  assert.equal(r.status, 401);
  assert.equal(r.json.error.code, 'credenciales_invalidas');
  assert.equal(r.json.error.message, 'Credenciales inválidas.');
  assert.equal(r.cookie, undefined);
});

test('login exige usuario y contraseña', async () => {
  const r = await invocar(login, { method: 'POST', body: { username: '' } });
  assert.equal(r.status, 400);
  assert.equal(r.json.error.code, 'validacion');
  assert.ok(Array.isArray(r.json.error.details));
});

test('login correcto emite cookie httpOnly SameSite=Strict', async () => {
  const r = await invocar(login, {
    method: 'POST',
    body: { username: 'admin', password: PASSWORD },
  });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { authed: true, username: 'admin' });
  const cookie = String(r.cookie);
  assert.match(cookie, /^session=/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Strict/);
  assert.match(cookie, /Path=\//);
  assert.match(cookie, /Max-Age=2592000/);
  assert.doesNotMatch(cookie, /Secure/);
});

test('login marca Secure si la petición llega por HTTPS', async () => {
  const r = await invocar(login, {
    method: 'POST',
    body: { username: 'admin', password: PASSWORD },
    headers: { 'x-forwarded-proto': 'https' },
  });
  assert.equal(r.status, 200);
  assert.match(String(r.cookie), /Secure/);
});

test('login limita a 5 intentos por IP y devuelve 429 con Retry-After', async () => {
  for (let i = 0; i < 5; i += 1) {
    const r = await invocar(login, {
      method: 'POST',
      body: { username: 'admin', password: 'mala' },
      ip: '198.51.100.7',
    });
    assert.equal(r.status, 401);
  }
  const bloqueado = await invocar(login, {
    method: 'POST',
    body: { username: 'admin', password: PASSWORD },
    ip: '198.51.100.7',
  });
  assert.equal(bloqueado.status, 429);
  assert.equal(bloqueado.json.error.code, 'demasiados_intentos');
  assert.equal(bloqueado.retryAfter, '900');
});

test('un login correcto no consume el límite de otra IP', async () => {
  await iniciarSesion('198.51.100.9');
  const r = await invocar(me, {
    headers: { cookie: await iniciarSesion('198.51.100.10') },
  });
  assert.equal(r.status, 200);
  assert.equal(r.json.authed, true);
});

test('me informa de la sesión y logout elimina la cookie', async () => {
  const anon = await invocar(me);
  assert.equal(anon.status, 200);
  assert.deepEqual(anon.json, { authed: false });

  const cookie = await iniciarSesion();
  const authed = await invocar(me, { headers: { cookie } });
  assert.deepEqual(authed.json, { authed: true, username: 'admin' });

  const salida = await invocar(logout, { method: 'POST', headers: { cookie } });
  assert.equal(salida.status, 204);
  assert.match(String(salida.cookie), /^session=;/);
  assert.match(String(salida.cookie), /Max-Age=0/);
});

test('me ignora tokens manipulados o expirados', async () => {
  const manipulado = await invocar(me, {
    headers: { cookie: 'session=abc.def' },
  });
  assert.deepEqual(manipulado.json, { authed: false });

  const expirado = firmarToken({
    username: 'admin',
    secreto: SECRETO,
    ahora: Date.now() - 40 * 24 * 60 * 60 * 1000,
  });
  const r = await invocar(me, { headers: { cookie: `session=${expirado}` } });
  assert.deepEqual(r.json, { authed: false });
});

test('login responde 500 de configuración si falta SESSION_SECRET', async () => {
  delete process.env.SESSION_SECRET;
  const r = await invocar(login, {
    method: 'POST',
    body: { username: 'admin', password: PASSWORD },
  });
  assert.equal(r.status, 500);
  assert.equal(r.json.error.code, 'configuracion');
});

test('método no permitido devuelve 405 con Allow', async () => {
  const r = await invocar(login, { method: 'GET' });
  assert.equal(r.status, 405);
  assert.equal(r.json.error.code, 'metodo_no_permitido');
  assert.equal(r.allow, 'POST');
});

test('origen cruzado en petición mutante devuelve 403', async () => {
  const r = await invocar(login, {
    method: 'POST',
    body: { username: 'admin', password: PASSWORD },
    headers: { origin: 'https://malicioso.example', host: 'localhost:4173' },
  });
  assert.equal(r.status, 403);
  assert.equal(r.json.error.code, 'origen_no_permitido');
});

// ---------------------------------------------------------------------------
// Remarques
// ---------------------------------------------------------------------------

test('highlights exige sesión de editor (401)', async () => {
  for (const [handler, method, query] of [
    [highlightsIndex, 'GET', { book: '01-fundamentos' }],
    [highlightsIndex, 'POST', {}],
    [highlightsId, 'PATCH', { id: '12345678' }],
    [highlightsId, 'DELETE', { id: '12345678' }],
  ]) {
    const r = await invocar(handler, { method, query, body: {} });
    assert.equal(r.status, 401, `${method} sin sesión`);
    assert.equal(r.json.error.code, 'no_autenticado');
  }
});

test('highlights crea, lista, cambia color y elimina', async () => {
  const cookie = await iniciarSesion();
  const headers = { cookie };

  const creado = await invocar(highlightsIndex, {
    method: 'POST',
    body: DATOS_REMARQUE,
    headers,
  });
  assert.equal(creado.status, 201);
  const remarque = creado.json.highlight;
  assert.equal(remarque.color, 'yellow');
  assert.equal(remarque.quote, 'hola');
  assert.equal(remarque.bookId, undefined);
  assert.ok(remarque.id);

  const listado = await invocar(highlightsIndex, {
    query: { book: '01-fundamentos' },
    headers,
  });
  assert.equal(listado.status, 200);
  assert.equal(listado.json.highlights.length, 1);
  assert.equal(listado.json.highlights[0].id, remarque.id);

  const cambio = await invocar(highlightsId, {
    method: 'PATCH',
    query: { id: remarque.id },
    body: { color: 'green' },
    headers,
  });
  assert.equal(cambio.status, 200);
  assert.equal(cambio.json.highlight.color, 'green');

  const borrado = await invocar(highlightsId, {
    method: 'DELETE',
    query: { id: remarque.id },
    headers,
  });
  assert.equal(borrado.status, 204);

  const repetido = await invocar(highlightsId, {
    method: 'DELETE',
    query: { id: remarque.id },
    headers,
  });
  assert.equal(repetido.status, 204);
});

test('highlights valida color, offsets, cita, sección y libro', async () => {
  const cookie = await iniciarSesion();
  const headers = { cookie };

  const color = await invocar(highlightsIndex, {
    method: 'POST',
    body: { ...DATOS_REMARQUE, color: 'blue' },
    headers,
  });
  assert.equal(color.status, 400);

  const offsets = await invocar(highlightsIndex, {
    method: 'POST',
    body: { ...DATOS_REMARQUE, endOffset: 99 },
    headers,
  });
  assert.equal(offsets.status, 400);

  const cita = await invocar(highlightsIndex, {
    method: 'POST',
    body: { ...DATOS_REMARQUE, quote: 'x'.repeat(501) },
    headers,
  });
  assert.equal(cita.status, 400);

  const seccion = await invocar(highlightsIndex, {
    method: 'POST',
    body: { ...DATOS_REMARQUE, sectionId: 'no-existe' },
    headers,
  });
  assert.equal(seccion.status, 400);

  const libro = await invocar(highlightsIndex, {
    query: { book: '99-inexistente' },
    headers,
  });
  assert.equal(libro.status, 400);

  const patchInexistente = await invocar(highlightsId, {
    method: 'PATCH',
    query: { id: '12345678' },
    body: { color: 'green' },
    headers,
  });
  assert.equal(patchInexistente.status, 404);
});

test('highlights respeta el límite máximo de remarques', async () => {
  configurarDb(crearDb(crearKvMemoria(), { maxRemarques: 1 }));
  const cookie = await iniciarSesion();
  await invocar(highlightsIndex, {
    method: 'POST',
    body: DATOS_REMARQUE,
    headers: { cookie },
  });
  const segundo = await invocar(highlightsIndex, {
    method: 'POST',
    body: { ...DATOS_REMARQUE, sectionId: 'seccion-dos' },
    headers: { cookie },
  });
  assert.equal(segundo.status, 409);
  assert.equal(segundo.json.error.code, 'limite_remarques');
});

// ---------------------------------------------------------------------------
// Progreso
// ---------------------------------------------------------------------------

test('progress GET es público y devuelve contadores y porcentaje', async () => {
  const r = await invocar(progressIndex, {
    query: { book: '01-fundamentos' },
  });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, {
    bookId: '01-fundamentos',
    totalSections: 2,
    readSections: 0,
    percent: 0,
    readSectionIds: [],
  });
});

test('progress GET rechaza libro desconocido o ausente', async () => {
  const sin = await invocar(progressIndex, { query: {} });
  assert.equal(sin.status, 400);
  const malo = await invocar(progressIndex, { query: { book: '99-nada' } });
  assert.equal(malo.status, 400);
});

test('progress POST y DELETE exigen sesión', async () => {
  const r = await invocar(progressIndex, {
    method: 'POST',
    body: { bookId: '01-fundamentos', sectionId: 'seccion-uno' },
  });
  assert.equal(r.status, 401);
});

test('progress marca y desmarca secciones de forma idempotente', async () => {
  const cookie = await iniciarSesion();
  const headers = { cookie };
  const datos = { bookId: '01-fundamentos', sectionId: 'seccion-uno' };

  for (let i = 0; i < 2; i += 1) {
    const r = await invocar(progressIndex, {
      method: 'POST',
      body: datos,
      headers,
    });
    assert.equal(r.status, 204);
  }

  const tras = await invocar(progressIndex, {
    query: { book: '01-fundamentos' },
  });
  assert.equal(tras.json.readSections, 1);
  assert.equal(tras.json.percent, 50);
  assert.deepEqual(tras.json.readSectionIds, ['seccion-uno']);

  const borrar = await invocar(progressIndex, {
    method: 'DELETE',
    body: datos,
    headers,
  });
  assert.equal(borrar.status, 204);

  const final = await invocar(progressIndex, {
    query: { book: '01-fundamentos' },
  });
  assert.equal(final.json.readSections, 0);
  assert.equal(final.json.percent, 0);
});

test('progress rechaza secciones que no existen en el libro', async () => {
  const cookie = await iniciarSesion();
  const r = await invocar(progressIndex, {
    method: 'POST',
    body: { bookId: '01-fundamentos', sectionId: 'no-existe' },
    headers: { cookie },
  });
  assert.equal(r.status, 400);
  assert.equal(r.json.error.code, 'validacion');
});

test('progress total agrega todos los libros disponibles', async () => {
  const cookie = await iniciarSesion();
  await invocar(progressIndex, {
    method: 'POST',
    body: { bookId: '01-fundamentos', sectionId: 'seccion-uno' },
    headers: { cookie },
  });

  const r = await invocar(progressTotal);
  assert.equal(r.status, 200);
  assert.equal(r.json.readSections, 1);
  assert.equal(r.json.totalSections, 3);
  assert.equal(r.json.percent, 33);
  assert.equal(r.json.books.length, 2);
  const primero = r.json.books.find((b) => b.bookId === '01-fundamentos');
  assert.equal(primero.percent, 50);
  assert.equal(primero.title, 'Fundamentos');
});

test('progress total devuelve 0 sin libros y 100 al completar', async () => {
  configurarCatalogo({ libros: [] });
  const vacio = await invocar(progressTotal);
  assert.equal(vacio.status, 200);
  assert.deepEqual(vacio.json, {
    percent: 0,
    books: [],
    readSections: 0,
    totalSections: 0,
  });

  configurarCatalogo(CATALOGO);
  const cookie = await iniciarSesion();
  for (const [bookId, sectionId] of [
    ['01-fundamentos', 'seccion-uno'],
    ['01-fundamentos', 'seccion-dos'],
    ['02-lenguajes', 'tipos'],
  ]) {
    await invocar(progressIndex, {
      method: 'POST',
      body: { bookId, sectionId },
      headers: { cookie },
    });
  }
  const lleno = await invocar(progressTotal);
  assert.equal(lleno.json.percent, 100);
});

test('progress solo admite GET, POST y DELETE', async () => {
  const r = await invocar(progressIndex, { method: 'PUT' });
  assert.equal(r.status, 405);
  assert.equal(r.allow, 'GET, POST, DELETE');
  const total = await invocar(progressTotal, { method: 'POST' });
  assert.equal(total.status, 405);
});
