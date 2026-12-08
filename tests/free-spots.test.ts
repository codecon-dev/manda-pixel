import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestFreeSpots, isAreaFree } from '../app/lib/free-spots.ts';
import type { GridRect } from '../types/arrival.ts';

function overlaps(a: GridRect, b: GridRect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function touches(a: GridRect, b: GridRect): boolean {
  const dx = Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w));
  const dy = Math.max(0, b.y - (a.y + a.h), a.y - (b.y + b.h));
  return dx === 0 && dy === 0 && !overlaps(a, b);
}

function assertValid(spots: GridRect[], blocks: GridRect[]): void {
  for (const s of spots) {
    assert.ok(isAreaFree(s, blocks), `livre e dentro da grade: ${JSON.stringify(s)}`);
    assert.equal(s.x % 5, 0);
    assert.equal(s.y % 5, 0);
  }
  for (let i = 0; i < spots.length; i++) {
    for (let j = i + 1; j < spots.length; j++) assert.ok(!overlaps(spots[i], spots[j]), 'sem sobreposicao entre si');
  }
}

test('grade vazia: 3 lugares 5x5 perto do centro', () => {
  const spots = suggestFreeSpots([]);
  assert.equal(spots.length, 3);
  assertValid(spots, []);
  assert.deepEqual(spots[0], { x: 500, y: 500, w: 5, h: 5 });
  for (const s of spots) assert.ok(Math.abs(s.x - 500) <= 10 && Math.abs(s.y - 500) <= 10);
});

test('aglomerado com 1 bloco: 3 lugares colados nele, em lados diferentes', () => {
  const blocks = [{ x: 400, y: 300, w: 10, h: 10 }];
  const spots = suggestFreeSpots(blocks);
  assert.equal(spots.length, 3);
  assertValid(spots, blocks);
  for (const s of spots) assert.ok(touches(s, blocks[0]), `colado: ${JSON.stringify(s)}`);
  const sides = new Set(spots.map((s) => (s.x < 400 ? 'l' : s.x >= 410 ? 'r' : s.y < 300 ? 't' : 'b')));
  assert.equal(sides.size, 3);
});

test('bloco no canto da grade: nada fora de 0..999', () => {
  const blocks = [{ x: 0, y: 0, w: 20, h: 20 }];
  const spots = suggestFreeSpots(blocks);
  assert.equal(spots.length, 3);
  assertValid(spots, blocks);
  for (const s of spots) {
    assert.ok(s.x >= 0 && s.y >= 0 && s.x + s.w <= 1000 && s.y + s.h <= 1000);
    assert.ok(touches(s, blocks[0]));
  }
});

test('varios blocos ocupando tudo em volta: sem sobreposicao com blocos nem entre si', () => {
  const blocks = [
    { x: 495, y: 495, w: 10, h: 10 },
    { x: 505, y: 495, w: 5, h: 5 },
    { x: 490, y: 495, w: 5, h: 10 },
    { x: 495, y: 490, w: 15, h: 5 },
  ];
  const spots = suggestFreeSpots(blocks, 3, 5);
  assert.equal(spots.length, 3);
  assertValid(spots, blocks);
});

test('sem vaga colada: completa perto do centro e respeita count', () => {
  const full = [{ x: 0, y: 0, w: 1000, h: 990 }];
  const spots = suggestFreeSpots(full, 3, 5);
  assert.equal(spots.length, 3);
  assertValid(spots, full);
});

test('tamanho 10: lugares 10x10', () => {
  const spots = suggestFreeSpots([{ x: 100, y: 100, w: 5, h: 5 }], 3, 10);
  assert.equal(spots.length, 3);
  for (const s of spots) assert.equal(s.w * s.h, 100);
});
