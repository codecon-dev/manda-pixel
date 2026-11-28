import './helpers/temp-data-dir.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { getAdByOrderId, reserveAreaIfFree } from '../app/lib/db.ts';

const future = () => new Date(Date.now() + 30 * 60 * 1000).toISOString();
const params = (id: string, x: number, y: number) => ({
  order_id: id, x, y, w: 10, h: 10, expires_at: future(),
});

test('primeira reserva na area livre: true', () => {
  assert.equal(reserveAreaIfFree(params('ra1', 500, 500)), true);
  assert.equal(getAdByOrderId('ra1')?.status, 'reserved');
});

test('segunda reserva na mesma area: false e nada gravado', () => {
  assert.equal(reserveAreaIfFree(params('ra2', 500, 500)), false);
  assert.equal(getAdByOrderId('ra2'), null);
});

test('reserva sobreposta em parte: false', () => {
  assert.equal(reserveAreaIfFree(params('ra3', 505, 505)), false);
  assert.equal(getAdByOrderId('ra3'), null);
});

test('area vizinha encostada, sem sobrepor: true', () => {
  assert.equal(reserveAreaIfFree(params('ra4', 510, 500)), true);
  assert.equal(reserveAreaIfFree(params('ra5', 500, 510)), true);
});

test('erro no insert desfaz a transacao e relanca', () => {
  assert.throws(() => reserveAreaIfFree(params('ra1', 700, 700)));
  assert.equal(reserveAreaIfFree(params('ra6', 700, 700)), true);
});
