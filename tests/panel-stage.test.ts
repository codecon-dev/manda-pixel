import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PANEL_STAGE, maiorEtapa, segundosAberto } from '../app/lib/panel-stage.ts';

test('maiorEtapa avanca para etapa maior', () => {
  assert.equal(maiorEtapa('abriu', 'imagem'), 'imagem');
  assert.equal(maiorEtapa('titulo', 'termos'), 'termos');
});

test('maiorEtapa nao regride de link para imagem', () => {
  assert.equal(maiorEtapa('link', 'imagem'), 'link');
  assert.equal(maiorEtapa('link', 'abriu'), 'link');
});

test('checkout vence todas as etapas', () => {
  for (const etapa of ['abriu', 'imagem', 'titulo', 'link', 'termos', 'checkout'] as const) {
    assert.equal(maiorEtapa(etapa, 'checkout'), 'checkout');
    assert.equal(maiorEtapa('checkout', etapa), 'checkout');
  }
});

test('reinicio volta a abriu', () => {
  assert.equal(INITIAL_PANEL_STAGE, 'abriu');
  assert.equal(maiorEtapa(INITIAL_PANEL_STAGE, 'abriu'), 'abriu');
});

test('segundosAberto devolve inteiro e nunca negativo', () => {
  assert.equal(segundosAberto(1000, 3999), 2);
  assert.equal(segundosAberto(1000, 1000), 0);
  assert.equal(segundosAberto(5000, 1000), 0);
});
