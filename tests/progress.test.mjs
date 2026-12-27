import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COLORES_REMARQUE, calcularPorcentaje } from '../public/js/progress.js';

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

test('los tres colores de resaltado son los canónicos', () => {
  assert.deepEqual([...COLORES_REMARQUE], ['yellow', 'green', 'blue']);
});
