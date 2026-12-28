import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import {
  COLORES_REMARQUE,
  alternarSeccionLeida,
  calcularPorcentaje,
  cambiarColorRemarque,
  cargarProgresoLibro,
  cargarProgresoTotal,
  cargarRemarques,
  crearRemarque,
  eliminarRemarque,
  esSeccionLeida,
  limpiarCache,
  limpiarRemarques,
  marcarSeccionLeida,
  obtenerProgresoTotal,
  obtenerRemarques,
  obtenerSeccionesLeidas,
  porcentajeDeLibro,
} from '../public/js/progress.js';

const fetchOriginal = globalThis.fetch;
const windowOriginal = globalThis.window;

afterEach(() => {
  globalThis.fetch = fetchOriginal;
  globalThis.window = windowOriginal;
  limpiarCache();
});

function respuesta(status, cuerpo) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => {
      if (cuerpo instanceof Error) throw cuerpo;
      return cuerpo;
    },
  };
}

function simularFetch(manejador) {
  const llamadas = [];
  globalThis.fetch = async (url, opciones) => {
    llamadas.push({ url, opciones });
    return manejador(url, opciones, llamadas.length);
  };
  return llamadas;
}

test('calcularPorcentaje redondea al entero más cercano', () => {
  assert.equal(calcularPorcentaje(0, 10), 0);
  assert.equal(calcularPorcentaje(1, 10), 10);
  assert.equal(calcularPorcentaje(1, 3), 33);
  assert.equal(calcularPorcentaje(2, 3), 67);
  assert.equal(calcularPorcentaje(10, 10), 100);
});

test('calcularPorcentaje acota valores fuera de rango y totales inválidos', () => {
  assert.equal(calcularPorcentaje(-5, 10), 0);
  assert.equal(calcularPorcentaje(15, 10), 100);
  assert.equal(calcularPorcentaje(0, 0), 0);
  assert.equal(calcularPorcentaje(3, -2), 0);
  assert.equal(calcularPorcentaje(3, Number.NaN), 0);
});

test('los dos colores de resaltado son los canónicos', () => {
  assert.deepEqual([...COLORES_REMARQUE], ['yellow', 'green']);
});

test('cargarProgresoTotal normaliza la respuesta y alimenta porcentajeDeLibro', async () => {
  const llamadas = simularFetch(() =>
    respuesta(200, {
      percent: 50,
      readSections: 1,
      totalSections: 2,
      books: [{ bookId: '01-fundamentos', percent: 50 }],
    }),
  );
  assert.equal(obtenerProgresoTotal(), null);

  const total = await cargarProgresoTotal();
  assert.equal(total.percent, 50);
  assert.equal(total.books.length, 1);
  assert.equal(porcentajeDeLibro('01-fundamentos'), 50);
  assert.equal(porcentajeDeLibro('02-inexistente'), null);
  assert.equal(llamadas[0].url, '/api/progress/total');
  assert.equal(llamadas[0].opciones.credentials, 'same-origin');

  // Respuesta incompleta: se rellena con ceros sin lanzar.
  simularFetch(() => respuesta(200, {}));
  const vacio = await cargarProgresoTotal();
  assert.deepEqual(vacio, {
    percent: 0,
    books: [],
    readSections: 0,
    totalSections: 0,
  });
});

test('cargarProgresoLibro normaliza secciones leídas y porcentaje', async () => {
  simularFetch(() =>
    respuesta(200, {
      bookId: '01-fundamentos',
      totalSections: 10,
      readSections: 1,
      percent: 10,
      readSectionIds: ['s1', 's1', 42],
    }),
  );
  const progreso = await cargarProgresoLibro('01-fundamentos');
  assert.deepEqual(progreso.readSectionIds, ['s1']);
  assert.equal(esSeccionLeida('01-fundamentos', 's1'), true);
  assert.equal(esSeccionLeida('01-fundamentos', 's2'), false);
  assert.deepEqual(obtenerSeccionesLeidas('01-fundamentos'), ['s1']);
  assert.deepEqual(obtenerSeccionesLeidas('otro'), []);
  assert.equal(porcentajeDeLibro('01-fundamentos'), 10);

  simularFetch(() =>
    respuesta(200, { totalSections: 4, readSectionIds: ['a', 'b'] }),
  );
  const calculado = await cargarProgresoLibro('02-libro');
  assert.equal(calculado.readSections, 2);
  assert.equal(calculado.percent, 50);
});

test('alternarSeccionLeida hace POST o DELETE y notifica el cambio', async () => {
  const eventos = [];
  globalThis.window = {
    dispatchEvent: (evento) => eventos.push(evento),
  };
  const llamadas = simularFetch((url, _opciones) => {
    if (url === '/api/progress?book=01-fundamentos') {
      return respuesta(200, {
        totalSections: 4,
        readSections: 0,
        percent: 0,
        readSectionIds: [],
      });
    }
    return respuesta(204, null);
  });

  const marcada = await alternarSeccionLeida('01-fundamentos', 's1');
  assert.equal(marcada, true);
  assert.equal(llamadas[0].opciones.method, 'POST');
  assert.equal(llamadas[1].url, '/api/progress?book=01-fundamentos');
  assert.deepEqual(JSON.parse(llamadas[0].opciones.body), {
    bookId: '01-fundamentos',
    sectionId: 's1',
  });
  assert.equal(esSeccionLeida('01-fundamentos', 's1'), true);
  assert.equal(porcentajeDeLibro('01-fundamentos'), 25);
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].type, 'biblioteca:progreso');
  assert.deepEqual(eventos[0].detail, {
    libroId: '01-fundamentos',
    origen: 'mutacion',
  });

  const desmarcada = await alternarSeccionLeida('01-fundamentos', 's1');
  assert.equal(desmarcada, false);
  assert.equal(llamadas[2].opciones.method, 'DELETE');
  assert.equal(esSeccionLeida('01-fundamentos', 's1'), false);
  assert.equal(porcentajeDeLibro('01-fundamentos'), 0);
});

test('marcarSeccionLeida no repite la petición si ya está leída', async () => {
  const llamadas = simularFetch((url, opciones) => {
    if (opciones.method === 'POST') return respuesta(204, null);
    return respuesta(200, {
      totalSections: 2,
      readSections: 1,
      percent: 50,
      readSectionIds: ['s1'],
    });
  });
  await cargarProgresoLibro('01-fundamentos');
  const antes = llamadas.length;
  assert.equal(await marcarSeccionLeida('01-fundamentos', 's1'), false);
  assert.equal(llamadas.length, antes);

  assert.equal(await marcarSeccionLeida('01-fundamentos', 's2'), true);
  assert.equal(esSeccionLeida('01-fundamentos', 's2'), true);
  assert.equal(llamadas.at(-1).opciones.method, 'POST');
});

test('remarques: crear, listar, cambiar color y eliminar actualizan la caché', async () => {
  const remarque = {
    id: 'abc12345',
    sectionId: 's1',
    color: 'yellow',
    quote: 'hola',
    prefix: '',
    suffix: '',
    startOffset: 0,
    endOffset: 4,
    createdAt: '2026-01-01T00:00:00.000Z',
  };
  const llamadas = simularFetch((url, opciones) => {
    if (url === '/api/highlights?book=01-fundamentos') {
      return respuesta(200, { highlights: [] });
    }
    if (opciones.method === 'POST')
      return respuesta(201, { highlight: remarque });
    if (opciones.method === 'PATCH') {
      return respuesta(200, { highlight: { ...remarque, color: 'green' } });
    }
    if (opciones.method === 'DELETE') return respuesta(204, null);
    return respuesta(404, {});
  });

  assert.deepEqual(await cargarRemarques('01-fundamentos'), []);
  assert.deepEqual(obtenerRemarques('01-fundamentos'), []);

  const creado = await crearRemarque('01-fundamentos', {
    sectionId: 's1',
    color: 'yellow',
    quote: 'hola',
    startOffset: 0,
    endOffset: 4,
  });
  assert.equal(creado.id, remarque.id);
  assert.equal(llamadas.at(-1).opciones.method, 'POST');
  assert.equal(
    JSON.parse(llamadas.at(-1).opciones.body).bookId,
    '01-fundamentos',
  );
  assert.equal(obtenerRemarques('01-fundamentos').length, 1);

  const cambiado = await cambiarColorRemarque(
    '01-fundamentos',
    'abc12345',
    'green',
  );
  assert.equal(cambiado.color, 'green');
  assert.equal(obtenerRemarques('01-fundamentos')[0].color, 'green');

  await eliminarRemarque('01-fundamentos', 'abc12345');
  assert.deepEqual(obtenerRemarques('01-fundamentos'), []);

  limpiarRemarques('01-fundamentos');
  assert.deepEqual(obtenerRemarques('01-fundamentos'), []);
});

test('crearRemarque y cambiarColorRemarque rechazan respuestas sin highlight', async () => {
  simularFetch(() => respuesta(200, {}));
  await assert.rejects(
    () => crearRemarque('01-fundamentos', { sectionId: 's1' }),
    /Respuesta inesperada/,
  );
  await assert.rejects(
    () => cambiarColorRemarque('01-fundamentos', 'abc12345', 'green'),
    /Respuesta inesperada/,
  );
});

test('pedirJson propaga errores de red, HTTP y cuerpos no JSON', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('fallo de red');
  };
  await assert.rejects(
    () => cargarProgresoTotal(),
    (error) =>
      error.status === 0 &&
      error.codigo === 'red' &&
      /conectar con el servidor/.test(error.message),
  );

  simularFetch(() =>
    respuesta(401, {
      error: { code: 'no_autenticado', message: 'Sesión no válida.' },
    }),
  );
  await assert.rejects(
    () => cargarRemarques('01-fundamentos'),
    (error) =>
      error.status === 401 &&
      error.codigo === 'no_autenticado' &&
      error.message === 'Sesión no válida.',
  );

  simularFetch(() => respuesta(500, new Error('no es json')));
  await assert.rejects(
    () => cargarProgresoTotal(),
    (error) =>
      error.status === 500 &&
      error.codigo === 'error_desconocido' &&
      /HTTP 500/.test(error.message),
  );
});
