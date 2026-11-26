import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAttribution, ATTRIBUTION_VALUE_MAX } from '../app/lib/analytics.ts';

test('parseAttribution le ref', () => {
  assert.deepEqual(parseAttribution('?ref=meta-oferta-r25-v1-dev-atalho'), { ref: 'meta-oferta-r25-v1-dev-atalho' });
});

test('parseAttribution le varias utm', () => {
  assert.deepEqual(parseAttribution('?utm_source=ig&utm_campaign=x'), { utm_source: 'ig', utm_campaign: 'x' });
});

test('parseAttribution sem chave devolve vazio', () => {
  assert.deepEqual(parseAttribution(''), {});
  assert.deepEqual(parseAttribution('?foo=bar&ref='), {});
});

test('parseAttribution descarta valor fora do formato', () => {
  assert.deepEqual(parseAttribution('?ref=%3Cscript%3Ealert(1)%3C%2Fscript%3E'), {});
  assert.deepEqual(parseAttribution('?ref=com%20espaco&utm_source=ok'), { utm_source: 'ok' });
});

test('parseAttribution corta valor longo', () => {
  const long = 'a'.repeat(300);
  const out = parseAttribution(`?ref=${long}`);
  assert.equal(out.ref.length, ATTRIBUTION_VALUE_MAX);
});
