import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CATALOGO,
  buscarLibroPorNumero,
  buscarLibroPorSlug,
  numeroLibro,
} from '../public/js/catalog.js';

test('el catálogo contiene los 18 volúmenes numerados del 1 al 18', () => {
  assert.equal(CATALOGO.length, 18);
  assert.deepEqual(
    CATALOGO.map((libro) => libro.number),
    Array.from({ length: 18 }, (_, indice) => indice + 1),
  );
});

test('los slugs del catálogo son únicos y siguen el formato NN-nombre', () => {
  const slugs = CATALOGO.map((libro) => libro.slug);
  assert.equal(new Set(slugs).size, 18);
  for (const libro of CATALOGO) {
    assert.match(libro.slug, /^\d{2}-[a-z0-9-]+$/);
    assert.ok(libro.slug.startsWith(`${numeroLibro(libro.number)}-`));
    assert.ok(libro.title.length > 0);
  }
});

test('el volumen 1 es Fundamentos de Ingeniería de Software', () => {
  const libro = buscarLibroPorSlug('01-fundamentos');
  assert.ok(libro);
  assert.equal(libro.number, 1);
  assert.equal(libro.title, 'Fundamentos de Ingeniería de Software');
  assert.equal(buscarLibroPorNumero(1), libro);
});

test('las búsquedas devuelven undefined para valores inexistentes', () => {
  assert.equal(buscarLibroPorSlug('99-inexistente'), undefined);
  assert.equal(buscarLibroPorNumero(99), undefined);
});

test('numeroLibro rellena con dos dígitos', () => {
  assert.equal(numeroLibro(1), '01');
  assert.equal(numeroLibro(10), '10');
  assert.equal(numeroLibro(18), '18');
});
