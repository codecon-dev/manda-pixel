import test from 'node:test';
import assert from 'node:assert/strict';
import { isInAppBrowser, buildErroJsProps, ERRO_JS_MSG_MAX } from '../app/lib/analytics.ts';
import { generateUuidV4, parseVisitorId } from '../app/lib/visitor-id.ts';

const UA_INSTAGRAM_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 324.0.0.27.50 (iPhone14,5; iOS 17_4; pt_BR; pt; scale=3.00; 1170x2532; 567067343)';
const UA_FACEBOOK_ANDROID =
  'Mozilla/5.0 (Linux; Android 13; SM-A536E Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/122.0.6261.105 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/454.0.0.44.108;]';
const UA_CHROME_MOBILE =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';
const UA_SAFARI_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';

test('isInAppBrowser detecta Instagram iOS e Facebook Android', () => {
  assert.equal(isInAppBrowser(UA_INSTAGRAM_IOS), true);
  assert.equal(isInAppBrowser(UA_FACEBOOK_ANDROID), true);
});

test('isInAppBrowser nao marca Chrome mobile nem Safari iOS', () => {
  assert.equal(isInAppBrowser(UA_CHROME_MOBILE), false);
  assert.equal(isInAppBrowser(UA_SAFARI_IOS), false);
  assert.equal(isInAppBrowser(''), false);
});

test('generateUuidV4 usa randomUUID quando existe', () => {
  const id = generateUuidV4({ randomUUID: () => '11111111-1111-4111-8111-111111111111' });
  assert.equal(id, '11111111-1111-4111-8111-111111111111');
});

test('generateUuidV4 sem randomUUID usa getRandomValues e gera UUID v4', () => {
  let called = false;
  const id = generateUuidV4({
    getRandomValues: (a: Uint8Array) => {
      called = true;
      a.fill(0xff);
      return a;
    },
  });
  assert.equal(called, true);
  assert.equal(id, 'ffffffff-ffff-4fff-bfff-ffffffffffff');
  assert.equal(parseVisitorId(id), id);
});

test('generateUuidV4 sem crypto cai no Math.random e ainda e UUID v4', () => {
  const a = generateUuidV4(undefined);
  const b = generateUuidV4({});
  assert.equal(parseVisitorId(a), a);
  assert.equal(parseVisitorId(b), b);
  assert.notEqual(a, b);
});

test('buildErroJsProps corta msg, tira query, e-mail e origem do arquivo', () => {
  const p = buildErroJsProps(
    'falhou em https://x.com/a?token=abc para fulano@mail.com ' + 'x'.repeat(300),
    'https://mandapixel.com.br/_next/static/chunks/app.js?v=1#h',
    12,
    'error',
  );
  assert.equal(p.src, '/_next/static/chunks/app.js');
  assert.equal(p.linha, 12);
  assert.equal(p.tipo, 'error');
  assert.ok(p.msg.length <= ERRO_JS_MSG_MAX);
  assert.ok(!p.msg.includes('token'));
  assert.ok(!p.msg.includes('fulano'));
});
