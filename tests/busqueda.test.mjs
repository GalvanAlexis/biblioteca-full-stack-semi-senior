import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buscarResultados,
  coincide,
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
      secciones: [{ slug: '1-principios-solid', titulo: 'Principios SOLID' }],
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
  assert.equal(resultados.length, 1);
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
