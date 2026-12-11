import test from 'node:test';
import assert from 'node:assert/strict';
import { erroJsCategoria, erroJsEventName } from '../app/lib/erro-categoria.ts';

const OWN_SRC = '/_next/static/chunks/main.js';

test('rejection vira rejeicao, mesmo com msg de chunk', () => {
  assert.equal(erroJsCategoria({ msg: 'Loading chunk 1 failed', src: '', tipo: 'rejection' }), 'rejeicao');
  assert.equal(erroJsCategoria({ msg: 'falhou', src: OWN_SRC, tipo: 'rejection' }), 'rejeicao');
});

test('msg com chunk ou Loading vira chunk', () => {
  assert.equal(erroJsCategoria({ msg: 'ChunkLoadError: chunk 12 failed', src: OWN_SRC, tipo: 'error' }), 'chunk');
  assert.equal(erroJsCategoria({ msg: 'Loading CSS failed', src: '', tipo: 'error' }), 'chunk');
});

test('msg com ResizeObserver vira resize', () => {
  const msg = 'ResizeObserver loop completed with undelivered notifications.';
  assert.equal(erroJsCategoria({ msg, src: '', tipo: 'error' }), 'resize');
});

test('src fora de /_next/ vira terceiro', () => {
  assert.equal(erroJsCategoria({ msg: 'x is undefined', src: '/gtag/js', tipo: 'error' }), 'terceiro');
  assert.equal(erroJsCategoria({ msg: 'Script error.', src: '', tipo: 'error' }), 'terceiro');
});

test('erro do proprio bundle vira outro', () => {
  assert.equal(erroJsCategoria({ msg: 'x is undefined', src: OWN_SRC, tipo: 'error' }), 'outro');
});

test('erroJsEventName monta erro_js_<categoria>', () => {
  assert.equal(erroJsEventName('rejeicao'), 'erro_js_rejeicao');
  assert.equal(erroJsEventName('chunk'), 'erro_js_chunk');
  assert.equal(erroJsEventName('resize'), 'erro_js_resize');
  assert.equal(erroJsEventName('terceiro'), 'erro_js_terceiro');
  assert.equal(erroJsEventName('outro'), 'erro_js_outro');
});
