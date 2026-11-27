import test from 'node:test';
import assert from 'node:assert/strict';
import { motivoDoErro } from '../app/lib/analytics.ts';

test('motivoDoErro: rede', () => {
  assert.equal(motivoDoErro('rede', 100), 'rede');
});

test('motivoDoErro: 429 vira limite_taxa', () => {
  assert.equal(motivoDoErro(429, 100), 'limite_taxa');
});

test('motivoDoErro: 409 vira area_ocupada', () => {
  assert.equal(motivoDoErro(409, 100), 'area_ocupada');
});

test('motivoDoErro: 400 acima do teto vira teto_pedido', () => {
  assert.equal(motivoDoErro(400, 60000), 'teto_pedido');
});

test('motivoDoErro: outro 400 vira recusado', () => {
  assert.equal(motivoDoErro(400, 100), 'recusado');
});

test('motivoDoErro: 500 vira servidor', () => {
  assert.equal(motivoDoErro(500, 100), 'servidor');
});

test('motivoDoErro: 502, 503 e 504 viram gateway', () => {
  assert.equal(motivoDoErro(502, 100), 'gateway');
  assert.equal(motivoDoErro(503, 100), 'gateway');
  assert.equal(motivoDoErro(504, 100), 'gateway');
});

test('motivoDoErro: status desconhecido vira outro', () => {
  assert.equal(motivoDoErro(418, 100), 'outro');
});
