import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canvasVisivel,
  gridFailEventName,
  gridReadyEventNames,
  gridRecoveredEventNames,
  nextGridLoadStatus,
} from '../app/lib/grid-ready.ts';
import { isInAppBrowser } from '../app/lib/analytics.ts';

const UA_INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0.3.12.235 (iPhone14,5; iOS 17_4; pt_BR; pt; scale=3.00; 1170x2532; 589102938)';
const UA_FACEBOOK =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/456.0.0.38.109;FBBV/589000000;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/17.4;FBSS/3;FBLC/pt_BR;FBOP/5]';
const UA_SAFARI_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
const UA_CHROME_ANDROID =
  'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Mobile Safari/537.36';

test('gridReadyEventNames: ok fora de app', () => {
  assert.deepEqual(gridReadyEventNames({ ok: true, ms: 800 }, false), ['grade_pronta']);
});

test('gridReadyEventNames: ok em app', () => {
  assert.deepEqual(gridReadyEventNames({ ok: true, ms: 800 }, true), ['grade_pronta', 'grade_pronta_inapp']);
});

test('gridReadyEventNames: falha fora de app', () => {
  assert.deepEqual(gridReadyEventNames({ ok: false, etapa: 'dados' }, false), ['grade_falhou', 'grade_falhou_dados_web']);
});

test('gridReadyEventNames: falha em app', () => {
  assert.deepEqual(gridReadyEventNames({ ok: false, etapa: 'canvas' }, true), [
    'grade_falhou',
    'grade_falhou_inapp',
    'grade_falhou_canvas_inapp',
  ]);
});

test('canvasVisivel: zero em qualquer lado e invisivel', () => {
  assert.equal(canvasVisivel(0, 0), false);
  assert.equal(canvasVisivel(0, 500), false);
  assert.equal(canvasVisivel(390, 0), false);
});

test('canvasVisivel: ambos maiores que zero e visivel', () => {
  assert.equal(canvasVisivel(390, 844), true);
});

test('isInAppBrowser: Instagram e Facebook sao app', () => {
  assert.equal(isInAppBrowser(UA_INSTAGRAM), true);
  assert.equal(isInAppBrowser(UA_FACEBOOK), true);
});

test('isInAppBrowser: Safari iOS e Chrome Android nao sao app', () => {
  assert.equal(isInAppBrowser(UA_SAFARI_IOS), false);
  assert.equal(isInAppBrowser(UA_CHROME_ANDROID), false);
});

test('gridReadyEventNames: etapa no nome para cada etapa, fora de app', () => {
  for (const etapa of ['tempo', 'dados', 'canvas'] as const) {
    assert.deepEqual(gridReadyEventNames({ ok: false, etapa }, false), ['grade_falhou', `grade_falhou_${etapa}_web`]);
  }
});

test('gridReadyEventNames: tempo em app', () => {
  assert.deepEqual(gridReadyEventNames({ ok: false, etapa: 'tempo' }, true), [
    'grade_falhou',
    'grade_falhou_inapp',
    'grade_falhou_tempo_inapp',
  ]);
});

test('gridRecoveredEventNames: com e sem app', () => {
  assert.deepEqual(gridRecoveredEventNames(false), ['grade_recuperada_web']);
  assert.deepEqual(gridRecoveredEventNames(true), ['grade_recuperada_inapp']);
});

test('nextGridLoadStatus: error -> ok permitido (retry, botao ou polling)', () => {
  assert.equal(nextGridLoadStatus('error', 'ok', 'initial'), 'ok');
  assert.equal(nextGridLoadStatus('error', 'ok', 'poll'), 'ok');
  assert.equal(nextGridLoadStatus('loading', 'ok', 'initial'), 'ok');
});

test('nextGridLoadStatus: polling falho nunca muda o status', () => {
  assert.equal(nextGridLoadStatus('ok', 'error', 'poll'), 'ok');
  assert.equal(nextGridLoadStatus('loading', 'error', 'poll'), 'loading');
  assert.equal(nextGridLoadStatus('error', 'error', 'poll'), 'error');
});

test('nextGridLoadStatus: carga com retry falha vira error, mas nao derruba ok', () => {
  assert.equal(nextGridLoadStatus('loading', 'error', 'initial'), 'error');
  assert.equal(nextGridLoadStatus('ok', 'error', 'initial'), 'ok');
});

test('gridFailEventName: canvas com e sem viewport zerada', () => {
  assert.equal(gridFailEventName('canvas', true, true), 'grade_falhou_canvas_inapp_vp0');
  assert.equal(gridFailEventName('canvas', false, true), 'grade_falhou_canvas_web_vp0');
  assert.equal(gridFailEventName('canvas', true, false), 'grade_falhou_canvas_inapp');
  assert.equal(gridFailEventName('canvas', false, false), 'grade_falhou_canvas_web');
});

test('gridFailEventName: tempo e dados nunca levam _vp0', () => {
  assert.equal(gridFailEventName('tempo', false, true), 'grade_falhou_tempo_web');
  assert.equal(gridFailEventName('tempo', true, false), 'grade_falhou_tempo_inapp');
  assert.equal(gridFailEventName('dados', true, true), 'grade_falhou_dados_inapp');
  assert.equal(gridFailEventName('dados', false, false), 'grade_falhou_dados_web');
});

test('gridReadyEventNames: canvas com viewport zerada mantem o agregado', () => {
  assert.deepEqual(gridReadyEventNames({ ok: false, etapa: 'canvas' }, false, true), [
    'grade_falhou',
    'grade_falhou_canvas_web_vp0',
  ]);
});
