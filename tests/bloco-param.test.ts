import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBlocoParam } from '../app/lib/bloco-param.ts';

test('?bloco valido vira retangulo', () => {
  assert.deepEqual(parseBlocoParam('?bloco=495,500,5,5'), { x: 495, y: 500, w: 5, h: 5 });
  assert.deepEqual(parseBlocoParam('ref=meta-x&bloco=0,0,1000,1000'), { x: 0, y: 0, w: 1000, h: 1000 });
  assert.deepEqual(parseBlocoParam('?bloco=995,995,5,5'), { x: 995, y: 995, w: 5, h: 5 });
});

test('fora da grade vira null', () => {
  assert.equal(parseBlocoParam('?bloco=996,0,5,5'), null);
  assert.equal(parseBlocoParam('?bloco=0,999,1,2'), null);
  assert.equal(parseBlocoParam('?bloco=0,0,1001,5'), null);
  assert.equal(parseBlocoParam('?bloco=0,0,0,5'), null);
  assert.equal(parseBlocoParam('?bloco=-5,0,5,5'), null);
});

test('lixo vira null', () => {
  for (const q of ['', '?x=1', '?bloco=', '?bloco=a,b,c,d', '?bloco=1,2,3', '?bloco=1,2,3,4,5', '?bloco=1.5,2,5,5',
    '?bloco=1e2,0,5,5', '?bloco= 1,2,5,5', '?bloco=0x10,0,5,5', '?bloco=1,2,5,5%3Cscript%3E', '?bloco=99999,0,5,5']) {
    assert.equal(parseBlocoParam(q), null, q);
  }
});
