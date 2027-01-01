import test from 'node:test';
import assert from 'node:assert/strict';
import { PRESETS, makePreset } from '../app/lib/presets.ts';
import { BLOCK_SIZE, PIXEL_PRICE_BRL } from '../app/lib/constants.ts';

test('presets mantêm os tamanhos e preços do painel de compra', () => {
  assert.deepEqual(
    PRESETS.map((p) => [p.label, p.price]),
    [
      ['5×5', 25],
      ['10×10', 100],
      ['20×20', 400],
      ['50×20', 1000],
    ],
  );
});

test('todo preset encaixa no bloco e custa largura x altura x preço do pixel', () => {
  for (const p of PRESETS) {
    assert.equal(p.w % BLOCK_SIZE, 0);
    assert.equal(p.h % BLOCK_SIZE, 0);
    assert.equal(p.price, p.w * p.h * PIXEL_PRICE_BRL);
  }
});

test('makePreset recusa tamanho fora do encaixe', () => {
  assert.throws(() => makePreset(7, 10));
  assert.throws(() => makePreset(0, 5));
});
