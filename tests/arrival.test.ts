import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldShowArrival, spotWindow } from '../app/lib/arrival.ts';

const DESKTOP_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120 Safari/537.36';
const IG_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Instagram 300.0';

test('cartao so para in-app, ref meta- ou forcar_inapp, uma vez por sessao', () => {
  assert.equal(shouldShowArrival(DESKTOP_UA, '', false), false);
  assert.equal(shouldShowArrival(DESKTOP_UA, '?ref=organico', false), false);
  assert.equal(shouldShowArrival(IG_UA, '', false), true);
  assert.equal(shouldShowArrival(DESKTOP_UA, '?ref=meta-ia-1-ano-v1-dev-ia', false), true);
  assert.equal(shouldShowArrival(DESKTOP_UA, '?forcar_inapp=1', false), true);
  assert.equal(shouldShowArrival(IG_UA, '?forcar_inapp=1', true), false);
});

test('miniatura: janela 25x25 centrada, vizinhos recortados, presa na borda', () => {
  const w = spotWindow({ x: 500, y: 500, w: 5, h: 5 }, [{ x: 490, y: 490, w: 100, h: 10 }, { x: 0, y: 0, w: 5, h: 5 }]);
  assert.equal(w.size, 25);
  assert.deepEqual(w.spot, { x: 10, y: 10, w: 5, h: 5 });
  assert.deepEqual(w.neighbors, [{ x: 0, y: 0, w: 25, h: 10 }]);
  const corner = spotWindow({ x: 0, y: 995, w: 5, h: 5 }, []);
  assert.deepEqual(corner.spot, { x: 0, y: 20, w: 5, h: 5 });
});
