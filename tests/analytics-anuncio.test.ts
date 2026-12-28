import test from 'node:test';
import assert from 'node:assert/strict';
import { anuncioShareEventName, ANUNCIO_CARD_OPENED_EVENT } from '../app/lib/analytics-anuncio.ts';

test('nomes dos eventos de compartilhar anúncio', () => {
  assert.equal(anuncioShareEventName('nativo'), 'anuncio_compartilhar_nativo');
  assert.equal(anuncioShareEventName('whatsapp'), 'anuncio_compartilhar_whatsapp');
  assert.equal(anuncioShareEventName('copiar'), 'anuncio_link_copiado');
  assert.equal(ANUNCIO_CARD_OPENED_EVENT, 'anuncio_card_abriu_pagina');
});
