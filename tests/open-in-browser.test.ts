import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildAndroidIntentUrl, isAndroid, shouldShowInAppBar } from '../app/lib/open-in-browser.ts';

const UA_INSTAGRAM_ANDROID =
  'Mozilla/5.0 (Linux; Android 13; SM-A515F Build/TP1A.220624.014; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/119.0.6045.163 Mobile Safari/537.36 Instagram 309.0.0.40.113 Android';
const UA_FACEBOOK_IOS =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/440.0.0.31.105;FBBV/1;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/17.1]';
const UA_CHROME_ANDROID =
  'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

test('Instagram no Android mostra a barra e e Android', () => {
  assert.equal(shouldShowInAppBar(UA_INSTAGRAM_ANDROID, '', false), true);
  assert.equal(isAndroid(UA_INSTAGRAM_ANDROID), true);
});

test('Facebook no iOS (FBAN/FBAV) mostra a barra e nao e Android', () => {
  assert.equal(shouldShowInAppBar(UA_FACEBOOK_IOS, '', false), true);
  assert.equal(isAndroid(UA_FACEBOOK_IOS), false);
});

test('Chrome normal nao mostra a barra', () => {
  assert.equal(shouldShowInAppBar(UA_CHROME_ANDROID, '?ref=abc', false), false);
});

test('forcar_inapp=1 mostra a barra com UA normal', () => {
  assert.equal(shouldShowInAppBar(UA_CHROME_ANDROID, '?ref=abc&forcar_inapp=1', false), true);
});

test('barra fechada nao aparece nem no app nem forcada', () => {
  assert.equal(shouldShowInAppBar(UA_INSTAGRAM_ANDROID, '', true), false);
  assert.equal(shouldShowInAppBar(UA_CHROME_ANDROID, '?forcar_inapp=1', true), false);
});

test('intent simples segue o formato esperado', () => {
  const href = 'https://mandapixel.com.br/?ref=x';
  assert.equal(
    buildAndroidIntentUrl(href),
    `intent://mandapixel.com.br/?ref=x#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(href)};end`,
  );
});

test('intent preserva ref, utm_ e hash', () => {
  const href = 'https://mandapixel.com.br/?ref=abc&utm_source=meta#grade';
  const intent = buildAndroidIntentUrl(href);
  assert.ok(intent.startsWith('intent://mandapixel.com.br/?ref=abc&utm_source=meta#grade#Intent;'));
  assert.ok(intent.includes('scheme=https;'));
  assert.ok(intent.endsWith(`S.browser_fallback_url=${encodeURIComponent(href)};end`));
});
