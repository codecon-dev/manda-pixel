import test from 'node:test';
import assert from 'node:assert/strict';
import { targetSize, nextQuality, canUseAsIs, contrastTextColor, wrapLines } from '../app/lib/image-prep.ts';
import { cropScale } from '../app/lib/crop-scale.ts';
import { IMAGE_PREP_MAX_BYTES, IMAGE_PREP_QUALITIES } from '../app/lib/constants.ts';

test('targetSize 5x5 usa o tamanho que o servidor guarda (5 x cropScale = 320)', () => {
  assert.deepEqual(targetSize(5, 5), { width: 5 * cropScale(5, 5), height: 5 * cropScale(5, 5) });
  assert.deepEqual(targetSize(5, 5), { width: 320, height: 320 });
});

test('targetSize 50x20 mantém a proporção e bate no teto de 1000', () => {
  assert.deepEqual(targetSize(50, 20), { width: 1000, height: 400 });
});

test('targetSize 1000x5 fica no teto sem zerar o lado menor', () => {
  assert.deepEqual(targetSize(1000, 5), { width: 1000, height: 5 });
  assert.deepEqual(targetSize(5, 1000), { width: 5, height: 1000 });
});

test('targetSize nunca fica abaixo de lado x cropScale nem de 200', () => {
  for (const [w, h] of [[5, 5], [10, 5], [35, 15], [200, 100], [500, 500]]) {
    const t = targetSize(w, h);
    const long = Math.max(t.width, t.height);
    assert.ok(long >= Math.min(1000, Math.max(w, h) * cropScale(w, h)));
    assert.ok(long >= 200 && long <= 1000);
  }
});

test('sequência de qualidade: 0.85, 0.7, 0.55, 0.4 e depois acaba', () => {
  const seq: number[] = [];
  let q = nextQuality(null);
  while (q !== null) {
    seq.push(q);
    q = nextQuality(q);
  }
  assert.deepEqual(seq, [0.85, 0.7, 0.55, 0.4]);
  assert.deepEqual(seq, [...IMAGE_PREP_QUALITIES]);
  assert.equal(nextQuality(0.33), null);
});

test('canUseAsIs: só PNG/JPG/WebP até 500 KB passam direto', () => {
  assert.equal(canUseAsIs('image/png', IMAGE_PREP_MAX_BYTES), true);
  assert.equal(canUseAsIs('image/jpeg', 1000), true);
  assert.equal(canUseAsIs('image/webp', 1000), true);
  assert.equal(canUseAsIs('image/jpeg', 3 * 1024 * 1024), false);
  assert.equal(canUseAsIs('image/heic', 1000), false);
  assert.equal(canUseAsIs('image/svg+xml', 100), false);
  assert.equal(canUseAsIs('', 100), false);
});

test('contrastTextColor: preto no amarelo e no branco, branco nos roxos', () => {
  assert.equal(contrastTextColor('#FCD953'), '#000000');
  assert.equal(contrastTextColor('#FFFFFF'), '#000000');
  assert.equal(contrastTextColor('#6A3378'), '#FFFFFF');
  assert.equal(contrastTextColor('#4F2459'), '#FFFFFF');
});

test('wrapLines quebra em até 2 linhas e recusa o que não cabe', () => {
  const measure = (s: string) => s.length;
  assert.deepEqual(wrapLines('Padaria do Zé', 20, measure), ['Padaria do Zé']);
  assert.deepEqual(wrapLines('Padaria do Zé', 8, measure), ['Padaria', 'do Zé']);
  assert.equal(wrapLines('a b c d e', 1, measure), null);
  assert.equal(wrapLines('Supercalifragilistico', 5, measure), null);
  assert.equal(wrapLines('   ', 5, measure), null);
});
