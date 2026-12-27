import assert from 'node:assert/strict';
import { test } from 'node:test';
import { slugUnico, slugify } from '../public/js/slug.js';

test('slugify quita tildes, signos y numeración conservando el orden', () => {
  assert.equal(
    slugify('3. Acoplamiento y cohesión'),
    '3-acoplamiento-y-cohesion',
  );
  assert.equal(slugify('¿Qué es SOLID?'), 'que-es-solid');
  assert.equal(slugify('ñandú y pingüino'), 'nandu-y-pinguino');
});

test('slugify normaliza espacios y guiones repetidos', () => {
  assert.equal(slugify('  --Hola   Mundo--  '), 'hola-mundo');
  assert.equal(
    slugify('Diseño   guiado   por   tipos'),
    'diseno-guiado-por-tipos',
  );
});

test('slugify devuelve un valor por defecto si no queda texto', () => {
  assert.equal(slugify('¿¡...!?'), 'seccion');
  assert.equal(slugify(''), 'seccion');
});

test('slugUnico añade sufijos incrementales y registra el resultado', () => {
  const usados = new Set();
  assert.equal(slugUnico('intro', usados), 'intro');
  assert.equal(slugUnico('intro', usados), 'intro-2');
  assert.equal(slugUnico('intro', usados), 'intro-3');
  assert.equal(slugUnico('otro', usados), 'otro');
  assert.deepEqual([...usados], ['intro', 'intro-2', 'intro-3', 'otro']);
});
