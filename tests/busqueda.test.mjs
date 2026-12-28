import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buscarResultados,
  coincide,
  extraerContexto,
  normalizarTexto,
  tokensDeConsulta,
} from '../public/js/busqueda.js';

const indiceDePrueba = {
  libros: [
    {
      numero: '01',
      slug: '01-fundamentos',
      titulo: 'Fundamentos de Ingeniería de Software',
      disponible: true,
      porcentaje: 0,
      secciones: [
        {
          slug: '1-principios-solid',
          titulo: 'Principios SOLID',
          subtitulos: ['Inversión de dependencias'],
          texto:
            'El patrón outbox y las abstracciones reducen el acoplamiento entre módulos.',
        },
        {
          slug: '9-eventos',
          titulo: 'Arquitectura orientada a eventos',
          subtitulos: ['Garantías de entrega e idempotencia'],
          texto:
            'El patrón outbox resuelve el problema clásico de consistencia entre base de datos y broker.',
        },
      ],
    },
    {
      numero: '06',
      slug: '06-bases-datos',
      titulo: 'Bases de Datos',
      disponible: true,
      porcentaje: 50,
      secciones: [],
    },
  ],
};

test('normalizarTexto quita acentos, signos y mayúsculas', () => {
  assert.equal(normalizarTexto('Bases de Datos ¿qué?'), 'bases de datos que');
  assert.equal(normalizarTexto('Principios SOLID!'), 'principios solid');
  assert.equal(normalizarTexto('  --Hola   Mundo--  '), 'hola mundo');
});

test('tokensDeConsulta separa la frase en palabras', () => {
  assert.deepEqual(tokensDeConsulta('base de datos'), ['base', 'de', 'datos']);
  assert.deepEqual(tokensDeConsulta('  Principios   SOLID '), [
    'Principios',
    'SOLID',
  ]);
  assert.deepEqual(tokensDeConsulta(''), []);
  assert.deepEqual(tokensDeConsulta('   '), []);
});

test('coincide exige que todos los tokens aparezcan en el texto', () => {
  assert.equal(coincide('bases de datos', ['base', 'de', 'datos']), true);
  assert.equal(coincide('bases de datos', ['base']), true);
  assert.equal(coincide('bases de datos', ['xyz']), false);
  assert.equal(coincide('bases de datos', ['base', 'xyz']), false);
});

test('buscarResultados encuentra libros por título o número', () => {
  const resultados = buscarResultados('base de datos', indiceDePrueba);
  assert.ok(resultados.length >= 1);
  assert.equal(resultados[0].tipo, 'libro');
  assert.equal(resultados[0].libro.numero, '06');
  assert.equal(resultados[0].titulo, 'Bases de Datos');
});

test('buscarResultados encuentra secciones por título', () => {
  const resultados = buscarResultados('principios solid', indiceDePrueba);
  assert.equal(resultados.length, 1);
  assert.equal(resultados[0].tipo, 'seccion');
  assert.equal(resultados[0].seccion.slug, '1-principios-solid');
  assert.equal(resultados[0].titulo, 'Principios SOLID');
});

test('buscarResultados coincide por número de volumen', () => {
  const resultados = buscarResultados('01', indiceDePrueba);
  assert.equal(resultados.length, 1);
  assert.equal(resultados[0].tipo, 'libro');
  assert.equal(resultados[0].libro.numero, '01');
});

test('buscarResultados sin coincidencias devuelve lista vacía', () => {
  assert.deepEqual(buscarResultados('xyz-inesistente', indiceDePrueba), []);
  assert.deepEqual(buscarResultados('', indiceDePrueba), []);
});

test('buscarResultados encuentra frases y conceptos dentro del contenido con extracto', () => {
  const resultados = buscarResultados('patrón outbox', indiceDePrueba);
  assert.equal(resultados.length, 2);
  assert.equal(resultados[0].tipo, 'seccion');
  assert.ok(resultados[0].extracto.toLowerCase().includes('outbox'));
});

test('buscarResultados prioriza coincidencia en título sobre cuerpo', () => {
  const resultados = buscarResultados('arquitectura eventos', indiceDePrueba);
  assert.equal(resultados[0].seccion.slug, '9-eventos');
});

test('extraerContexto recorta alrededor de la frase encontrada', () => {
  const texto =
    'Introducción larga de relleno antes del concepto clave de idempotencia en sistemas distribuidos modernos.';
  const extracto = extraerContexto(texto, 'idempotencia', ['idempotencia']);
  assert.ok(extracto.includes('idempotencia'));
});
