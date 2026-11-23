import test from 'node:test';
import assert from 'node:assert/strict';
import { pickFreeBlock, type OccupiedRect } from '../app/lib/pickFreeBlock.ts';

function overlaps(a: OccupiedRect, b: OccupiedRect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

test('grade vazia devolve o bloco do centro', () => {
  assert.deepEqual(pickFreeBlock([]), { x: 500, y: 500 });
});

test('centro ocupado devolve o vizinho livre mais proximo', () => {
  const occupied = [{ x: 500, y: 500, w: 5, h: 5 }];
  const got = pickFreeBlock(occupied);
  assert.ok(got);
  assert.equal(Math.max(Math.abs(got.x - 500), Math.abs(got.y - 500)), 5);
  assert.equal(Math.abs(got.x - 500) + Math.abs(got.y - 500), 5, 'vizinho lateral, nao diagonal');
  assert.equal(overlaps({ ...got, w: 5, h: 5 }, occupied[0]), false);
});

test('grade toda ocupada devolve null', () => {
  assert.equal(pickFreeBlock([{ x: 0, y: 0, w: 1000, h: 1000 }]), null);
});

test('bloco parcialmente ocupado nunca e devolvido', () => {
  // Ocupa 1 pixel de cada bloco 5x5 em volta do centro, fora do alinhamento de 5
  const occupied: OccupiedRect[] = [];
  for (let y = 480; y < 520; y += 5) {
    for (let x = 480; x < 520; x += 5) occupied.push({ x: x + 2, y: y + 3, w: 1, h: 1 });
  }
  const got = pickFreeBlock(occupied);
  assert.ok(got);
  assert.equal(got.x % 5, 0);
  assert.equal(got.y % 5, 0);
  const rect = { ...got, w: 5, h: 5 };
  for (const o of occupied) assert.equal(overlaps(rect, o), false);
});

test('respeita w x h e os limites da grade', () => {
  const got = pickFreeBlock([], 10, 10, { x: 999, y: 999 });
  assert.deepEqual(got, { x: 990, y: 990 });
});
