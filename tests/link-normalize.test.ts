import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLink, validateAdInput } from '../app/lib/moderation.ts';
import { motivoDoBloqueio } from '../app/lib/block-reason.ts';

const OK = { title: 'Minha loja', linkUrl: 'https://meusite.com.br', hasImage: true, acceptedTerms: true };
const linkError = (linkUrl: string) => validateAdInput({ ...OK, linkUrl }).fieldErrors.linkUrl;

test('normalizeLink prefixa https:// so quando falta esquema', () => {
  assert.equal(normalizeLink('meusite.com.br'), 'https://meusite.com.br');
  assert.equal(normalizeLink('  https://a.com  '), 'https://a.com');
  assert.equal(normalizeLink('http://a.com'), 'http://a.com');
  assert.equal(normalizeLink(''), '');
  assert.equal(normalizeLink('   '), '');
  assert.equal(normalizeLink('javascript:alert(1)'), 'javascript:alert(1)');
});

test('link sem esquema e valido', () => {
  const r = validateAdInput({ ...OK, linkUrl: 'meusite.com.br' });
  assert.equal(r.valid, true);
  assert.equal(r.moderationStatus, 'approved');
});

test('links hostis continuam recusados depois da normalizacao', () => {
  assert.match(linkError('javascript:alert(1)') ?? '', /http:\/\/ ou https:\/\//);
  assert.match(linkError('data:text/html,<script>alert(1)</script>') ?? '', /http:\/\/ ou https:\/\//);
  assert.match(linkError('ftp://a.com/x') ?? '', /http:\/\/ ou https:\/\//);
  assert.ok(linkError('//evil.com'));
  assert.match(linkError('bit.ly/abc') ?? '', /encurtados/);
  assert.match(linkError('site.com/app.exe') ?? '', /download direto/);
  assert.equal(linkError('@fulano'), 'Use o link completo do perfil, ex.: https://x.com/seuusuario');
  assert.equal(linkError('meusite'), 'Formato de link invalido (ex.: meusite.com.br)');
  assert.equal(linkError('https://meusite'), 'Formato de link invalido (ex.: meusite.com.br)');
  assert.match(linkError('cassino.com.br') ?? '', /Apostas/);
});

test('motivoDoBloqueio: um caso por motivo, na ordem', () => {
  assert.equal(motivoDoBloqueio(validateAdInput(OK)), null);
  assert.equal(motivoDoBloqueio(validateAdInput({ ...OK, hasImage: false, title: '' })), 'sem_imagem');
  assert.equal(motivoDoBloqueio(validateAdInput({ ...OK, title: '', linkUrl: 'meusite' })), 'titulo');
  assert.equal(motivoDoBloqueio(validateAdInput({ ...OK, linkUrl: 'meusite', acceptedTerms: false })), 'link');
  assert.equal(motivoDoBloqueio(validateAdInput({ ...OK, acceptedTerms: false })), 'termos');
  assert.equal(motivoDoBloqueio(validateAdInput({ ...OK, title: 'Cassino da sorte' })), 'proibido');
  assert.equal(motivoDoBloqueio(validateAdInput({ ...OK, linkUrl: 'cassino.com.br' })), 'proibido');
  assert.equal(
    motivoDoBloqueio(validateAdInput({ ...OK, title: 'Cassino', acceptedTerms: false })),
    'termos',
  );
});
