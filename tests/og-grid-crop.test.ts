import test from 'node:test';
import assert from 'node:assert/strict';
import { blockInCrop, ogGridCrop } from '../app/lib/og-grid-crop.ts';
import { GRID_SIDE, OG_CROP_MIN_SIDE } from '../app/lib/constants.ts';
import type { CropRect } from '../app/lib/og-grid-crop.ts';

function assertInsideGrid(c: CropRect): void {
  assert.ok(c.x >= 0 && c.y >= 0, `início negativo: ${JSON.stringify(c)}`);
  assert.ok(c.x + c.side <= GRID_SIDE && c.y + c.side <= GRID_SIDE, `passa de 1000: ${JSON.stringify(c)}`);
}

test('sem blocos: grade inteira', () => {
  assert.deepEqual(ogGridCrop([]), { x: 0, y: 0, side: 1000 });
});

test('1 bloco 5x5 no meio: quadrado de 200 centrado nele', () => {
  const c = ogGridCrop([{ x: 495, y: 495, w: 5, h: 5 }]);
  assert.equal(c.side, OG_CROP_MIN_SIDE);
  assert.ok(Math.abs(c.x + c.side / 2 - 497.5) <= 1);
  assert.ok(Math.abs(c.y + c.side / 2 - 497.5) <= 1);
});

test('blocos nos cantos não saem de 0..1000', () => {
  for (const b of [
    { x: 0, y: 0, w: 5, h: 5 },
    { x: 995, y: 995, w: 5, h: 5 },
    { x: 0, y: 995, w: 5, h: 5 },
    { x: 995, y: 0, w: 5, h: 5 },
  ]) {
    const c = ogGridCrop([b]);
    assertInsideGrid(c);
    assert.ok(blockInCrop(b, c), 'o bloco precisa aparecer no recorte');
  }
});

test('aglomerado grande: margem de 10% e teto na grade inteira', () => {
  const c = ogGridCrop([{ x: 300, y: 450, w: 300, h: 50 }]);
  assert.equal(c.side, 360);
  const huge = ogGridCrop([{ x: 0, y: 0, w: 1000, h: 1000 }]);
  assert.deepEqual(huge, { x: 0, y: 0, side: 1000 });
});

test('sempre quadrado e dentro da grade', () => {
  const cases = [
    [{ x: 100, y: 500, w: 600, h: 5 }],
    [{ x: 900, y: 10, w: 100, h: 400 }],
    [{ x: 10, y: 10, w: 5, h: 5 }, { x: 40, y: 10, w: 5, h: 5 }],
  ];
  for (const blocks of cases) {
    const c = ogGridCrop(blocks);
    assert.equal(typeof c.side, 'number');
    assert.ok(Number.isInteger(c.x) && Number.isInteger(c.y) && Number.isInteger(c.side));
    assertInsideGrid(c);
  }
});

test('pixel isolado longe não amplia o recorte', () => {
  const central = [
    { x: 490, y: 490, w: 10, h: 10 },
    { x: 500, y: 500, w: 25, h: 25 },
    { x: 525, y: 480, w: 5, h: 5 },
  ];
  const before = ogGridCrop(central);
  const after = ogGridCrop([...central, { x: 5, y: 990, w: 5, h: 5 }]);
  assert.deepEqual(after, before);
  assert.equal(before.side, OG_CROP_MIN_SIDE);
});

test('blockInCrop corta o bloco que sai do recorte', () => {
  const crop = { x: 100, y: 100, side: 200 };
  assert.deepEqual(blockInCrop({ x: 90, y: 290, w: 20, h: 20 }, crop), { left: 10, top: 0, width: 10, height: 10 });
  assert.equal(blockInCrop({ x: 300, y: 100, w: 5, h: 5 }, crop), null);
});
