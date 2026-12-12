import test from 'node:test';
import assert from 'node:assert/strict';
import {
  trackBoasVindasCta,
  trackBoasVindasFechou,
  WELCOME_CTA_EVENT,
  WELCOME_DISMISS_EVENT,
} from '../app/lib/analytics.ts';
import { BLOCK_SIZE, MIN_BLOCK_PRICE_BRL, PIXEL_PRICE_BRL } from '../app/lib/constants.ts';

const g = globalThis as unknown as { window?: unknown };

test('boas-vindas: cada evento dispara no maximo 1 vez por carga', () => {
  const calls: Array<{ name: string; props?: Record<string, unknown> }> = [];
  const previous = g.window;
  g.window = { posthog: { capture: (name: string, props?: Record<string, unknown>) => calls.push({ name, props }) } };
  try {
    trackBoasVindasCta(true);
    trackBoasVindasCta(false);
    trackBoasVindasFechou(false);
    trackBoasVindasFechou(true);
  } finally {
    g.window = previous;
  }
  assert.deepEqual(calls, [
    { name: WELCOME_CTA_EVENT, props: { compacto: true } },
    { name: WELCOME_DISMISS_EVENT, props: { compacto: false } },
  ]);
  assert.equal(WELCOME_CTA_EVENT, 'boas_vindas_cta');
  assert.equal(WELCOME_DISMISS_EVENT, 'boas_vindas_fechou');
});

test('preco do menor bloco: 5x5 a R$ 1 = R$ 25', () => {
  assert.equal(MIN_BLOCK_PRICE_BRL, BLOCK_SIZE * BLOCK_SIZE * PIXEL_PRICE_BRL);
  assert.equal(MIN_BLOCK_PRICE_BRL, 25);
});
