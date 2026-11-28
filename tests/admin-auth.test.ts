import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAuth } from '../app/lib/admin-auth.ts';

const URL_BASE = 'http://localhost/api/admin/moderation';
const SECRET = 'segredo-de-teste-123';

function withEnv(token: string | undefined, fn: () => void): void {
  const prevA = process.env.ADMIN_TOKEN;
  const prevM = process.env.MODERATION_KEY;
  delete process.env.MODERATION_KEY;
  if (token === undefined) delete process.env.ADMIN_TOKEN;
  else process.env.ADMIN_TOKEN = token;
  try {
    fn();
  } finally {
    if (prevA === undefined) delete process.env.ADMIN_TOKEN;
    else process.env.ADMIN_TOKEN = prevA;
    if (prevM === undefined) delete process.env.MODERATION_KEY;
    else process.env.MODERATION_KEY = prevM;
  }
}

test('sem segredo configurado: 503 (fechado por padrao)', () => {
  withEnv(undefined, () => {
    const res = checkAuth(new Request(URL_BASE, { headers: { 'x-admin-key': 'qualquer' } }));
    assert.equal(res?.status, 503);
  });
});

test('segredo configurado e sem header: 401', () => {
  withEnv(SECRET, () => {
    assert.equal(checkAuth(new Request(URL_BASE))?.status, 401);
    assert.equal(checkAuth(new Request(URL_BASE, { method: 'POST' }))?.status, 401);
  });
});

test('chave correta na query sem header: 401', () => {
  withEnv(SECRET, () => {
    assert.equal(checkAuth(new Request(`${URL_BASE}?key=${SECRET}`))?.status, 401);
  });
});

test('Bearer com a chave correta: 401', () => {
  withEnv(SECRET, () => {
    const req = new Request(URL_BASE, { headers: { authorization: `Bearer ${SECRET}` } });
    assert.equal(checkAuth(req)?.status, 401);
  });
});

test('header de tamanho diferente: 401 sem lancar', () => {
  withEnv(SECRET, () => {
    const req = new Request(URL_BASE, { headers: { 'x-admin-key': 'x' } });
    assert.doesNotThrow(() => checkAuth(req));
    assert.equal(checkAuth(req)?.status, 401);
  });
});

test('header correto: null (autorizado)', () => {
  withEnv(SECRET, () => {
    assert.equal(checkAuth(new Request(URL_BASE, { headers: { 'x-admin-key': SECRET } })), null);
  });
});
