import test from 'node:test';
import assert from 'node:assert/strict';
import {
  browserFamily,
  CANVAS_SETTLE_TIMEOUT_MS,
  decidirResultadoCanvas,
  GRID_READY_TIMEOUT_MS,
  pauseVisibleClock,
  remainingVisibleMs,
  resumeVisibleClock,
  startVisibleClock,
  visibleElapsedMs,
} from '../app/lib/grid-ready.ts';

test('decidirResultadoCanvas: 0x0 com 500ms espera', () => {
  assert.equal(decidirResultadoCanvas(0, 0, 500, false), 'esperar');
});

test('decidirResultadoCanvas: 0x0 no limite ainda espera, depois falha', () => {
  assert.equal(decidirResultadoCanvas(0, 0, CANVAS_SETTLE_TIMEOUT_MS, false), 'esperar');
  assert.equal(decidirResultadoCanvas(0, 0, 3001, false), 'falhou');
});

test('decidirResultadoCanvas: 390x700 e pronta, mesmo atrasada', () => {
  assert.equal(decidirResultadoCanvas(390, 700, 0, false), 'pronta');
  assert.equal(decidirResultadoCanvas(390, 700, 5000, false), 'pronta');
});

test('decidirResultadoCanvas: aba oculta sempre espera', () => {
  assert.equal(decidirResultadoCanvas(0, 0, 10000, true), 'esperar');
  assert.equal(decidirResultadoCanvas(390, 700, 100, true), 'esperar');
});

test('decidirResultadoCanvas: zero em um eixo nao e pronta', () => {
  assert.equal(decidirResultadoCanvas(390, 0, 3001, false), 'falhou');
});

test('relogio visivel: desconta tempo com aba oculta', () => {
  let clock = startVisibleClock(0, false);
  clock = pauseVisibleClock(clock, 5000);
  assert.equal(visibleElapsedMs(clock, 60000), 5000);
  clock = resumeVisibleClock(clock, 60000);
  assert.equal(visibleElapsedMs(clock, 62000), 7000);
  assert.equal(remainingVisibleMs(clock, 62000, GRID_READY_TIMEOUT_MS), GRID_READY_TIMEOUT_MS - 7000);
});

test('relogio visivel: comeca parado se a aba abre oculta', () => {
  let clock = startVisibleClock(1000, true);
  assert.equal(visibleElapsedMs(clock, 30000), 0);
  clock = resumeVisibleClock(clock, 30000);
  assert.equal(visibleElapsedMs(clock, 31000), 1000);
});

test('relogio visivel: pausar ou retomar duas vezes nao soma errado', () => {
  let clock = startVisibleClock(0, false);
  clock = resumeVisibleClock(clock, 100);
  clock = pauseVisibleClock(clock, 1000);
  clock = pauseVisibleClock(clock, 9000);
  assert.equal(visibleElapsedMs(clock, 20000), 1000);
});

test('remainingVisibleMs: nunca negativo', () => {
  const clock = startVisibleClock(0, false);
  assert.equal(remainingVisibleMs(clock, 99999, GRID_READY_TIMEOUT_MS), 0);
});

test('browserFamily: so a familia, nunca o UA', () => {
  assert.equal(browserFamily('Mozilla/5.0 (iPhone) Mobile/15E148 Instagram 330.0'), 'instagram');
  assert.equal(browserFamily('Mozilla/5.0 (iPhone) [FBAN/FBIOS;FBAV/456.0]'), 'facebook');
  assert.equal(browserFamily('Mozilla/5.0 (Linux; Android 14) Chrome/124 Mobile Safari/537.36'), 'outro');
});
