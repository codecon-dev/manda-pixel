import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPercent, soldPercentLabel } from '../app/lib/percent.ts';

test('formatPercent: virgula decimal pt-BR com 2 casas', () => {
  assert.equal(formatPercent(0.17), '0,17%');
  assert.equal(formatPercent(0), '0,00%');
  assert.equal(formatPercent(100), '100,00%');
});

test('formatPercent: casas configuraveis', () => {
  assert.equal(formatPercent(12.345, 1), '12,3%');
});

test('soldPercentLabel: mesmas casas de antes, com virgula', () => {
  assert.equal(soldPercentLabel(0, 1000000), '0%');
  assert.equal(soldPercentLabel(50, 1000000), '<0,01%');
  assert.equal(soldPercentLabel(1700, 1000000), '0,17%');
  assert.equal(soldPercentLabel(25000, 1000000), '2,5%');
  assert.equal(soldPercentLabel(1000000, 1000000), '100,0%');
});
