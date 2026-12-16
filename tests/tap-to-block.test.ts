import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tapToBlock } from '../app/lib/tap-to-block.ts';

type Rect = { x: number; y: number; w: number; h: number };

function freeExcept(occupied: Rect[]) {
  return (x: number, y: number, w: number, h: number) =>
    occupied.every((b) => !(x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y));
}

test('toque em area livre devolve o 5x5 alinhado que contem o pixel', () => {
  assert.deepEqual(tapToBlock(12, 7, freeExcept([])), { x: 10, y: 5, w: 5, h: 5 });
});

test('toque no canto final fica dentro da grade', () => {
  assert.deepEqual(tapToBlock(998, 999, freeExcept([])), { x: 995, y: 995, w: 5, h: 5 });
});

test('bloco tocado ocupado escolhe o vizinho livre a 5px', () => {
  // ocupa tudo no raio menos o 5x5 em (15,5), colado a direita do bloco tocado (10,5)
  const occupied: Rect[] = [
    { x: 0, y: 0, w: 15, h: 60 },
    { x: 15, y: 0, w: 60, h: 5 },
    { x: 20, y: 5, w: 55, h: 55 },
    { x: 15, y: 10, w: 5, h: 50 },
  ];
  assert.deepEqual(tapToBlock(12, 7, freeExcept(occupied)), { x: 15, y: 5, w: 5, h: 5 });
});

test('bloco tocado ocupado prefere o vizinho mais perto', () => {
  const occupied: Rect[] = [{ x: 500, y: 500, w: 5, h: 5 }];
  // toque em (504,502): o vizinho da direita (505,500) e o mais proximo
  assert.deepEqual(tapToBlock(504, 502, freeExcept(occupied)), { x: 505, y: 500, w: 5, h: 5 });
});

test('tudo ocupado no raio devolve null', () => {
  assert.equal(tapToBlock(500, 500, freeExcept([{ x: 400, y: 400, w: 200, h: 200 }])), null);
});

test('coordenada invalida devolve null', () => {
  assert.equal(tapToBlock(Number.NaN, 5, freeExcept([])), null);
});
