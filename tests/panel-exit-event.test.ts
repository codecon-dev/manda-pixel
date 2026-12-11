import test from 'node:test';
import assert from 'node:assert/strict';
import { PANEL_STAGES, panelExitEventName } from '../app/lib/panel-stage.ts';

test('panelExitEventName poe cada etapa no nome do evento', () => {
  assert.equal(panelExitEventName('abriu'), 'painel_saiu_abriu');
  assert.equal(panelExitEventName('imagem'), 'painel_saiu_imagem');
  assert.equal(panelExitEventName('titulo'), 'painel_saiu_titulo');
  assert.equal(panelExitEventName('link'), 'painel_saiu_link');
  assert.equal(panelExitEventName('termos'), 'painel_saiu_termos');
  assert.equal(panelExitEventName('checkout'), 'painel_saiu_checkout');
});

test('panelExitEventName cobre toda a lista PANEL_STAGES', () => {
  for (const etapa of PANEL_STAGES) assert.equal(panelExitEventName(etapa), `painel_saiu_${etapa}`);
});

test('panelExitEventName usa outro para valor fora da lista', () => {
  assert.equal(panelExitEventName('fulano@example.com'), 'painel_saiu_outro');
  assert.equal(panelExitEventName(''), 'painel_saiu_outro');
  assert.equal(panelExitEventName('CHECKOUT'), 'painel_saiu_outro');
});
