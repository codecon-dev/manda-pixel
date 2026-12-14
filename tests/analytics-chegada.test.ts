import test from 'node:test';
import assert from 'node:assert/strict';
import { ARRIVAL_CTA_EVENT, trackChegadaCta } from '../app/lib/analytics.ts';
import { CTA_LABEL, HOOK_LINE, HOOK_TAIL_SENTENCE, HOOK_TITLE } from '../app/components/cta-copy.ts';

const g = globalThis as unknown as { window?: unknown };

test('chegada: clique no botao principal dispara chegada_cta', () => {
  const calls: Array<{ name: string; props?: Record<string, unknown> }> = [];
  const previous = g.window;
  g.window = { posthog: { capture: (name: string, props?: Record<string, unknown>) => calls.push({ name, props }) } };
  try {
    trackChegadaCta();
  } finally {
    g.window = previous;
  }
  assert.equal(ARRIVAL_CTA_EVENT, 'chegada_cta');
  assert.deepEqual(calls, [{ name: 'chegada_cta', props: {} }]);
});

test('chegada: sem posthog, o clique nao quebra', () => {
  const previous = g.window;
  g.window = {};
  try {
    assert.doesNotThrow(() => trackChegadaCta());
  } finally {
    g.window = previous;
  }
});

test('textos da primeira tela saem das constantes de preco', () => {
  assert.equal(CTA_LABEL, 'Escolher espaço · R$ 25');
  assert.equal(HOOK_TITLE, '1 milhão de pixels a R$ 1');
  assert.equal(HOOK_LINE, '1 milhão de pixels a R$ 1, seu anúncio fica pra sempre.');
  assert.equal(HOOK_TAIL_SENTENCE, 'Seu anúncio fica pra sempre.');
});
