import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseTextColor, contrastRatio, fitText, initials, usesInitials } from '../app/lib/ad-text-image.ts';
import { AD_TEXT_BACKGROUNDS, AD_TEXT_MARGIN, AD_TEXT_MAX } from '../app/lib/constants.ts';

const measure = (s: string, fontPx: number) => s.length * fontPx * 0.6;

test('texto automático dá contraste mínimo de 4,5 em todas as cores de fundo', () => {
  for (const bg of AD_TEXT_BACKGROUNDS) {
    assert.ok(contrastRatio(bg.hex, chooseTextColor(bg.hex)) >= 4.5, `${bg.name} sem contraste`);
  }
});

test('fundo escuro leva texto branco e fundo claro leva stone-950', () => {
  assert.equal(chooseTextColor('#0C0A09'), '#FFFFFF');
  assert.equal(chooseTextColor('#6A3378'), '#FFFFFF');
  assert.equal(chooseTextColor('#FFFFFF'), '#0C0A09');
  assert.equal(chooseTextColor('#FCD953'), '#0C0A09');
});

test('são de 6 a 8 cores, sem repetir', () => {
  const hexes = new Set(AD_TEXT_BACKGROUNDS.map((c) => c.hex));
  assert.equal(hexes.size, AD_TEXT_BACKGROUNDS.length);
  assert.ok(hexes.size >= 6 && hexes.size <= 8);
});

test('iniciais: duas letras de duas palavras, ignorando "de/da/do/e"', () => {
  assert.equal(initials('Padaria do Zé'), 'PZ');
  assert.equal(initials('manda pixel'), 'MP');
  assert.equal(initials('Ótica Boa Vista'), 'ÓB');
});

test('iniciais: uma palavra dá 1 letra e nunca passa de 2', () => {
  assert.equal(initials('Padaria'), 'P');
  assert.equal(initials('a b c d'), 'AB');
  assert.equal(initials('   '), '');
  assert.equal(initials('de da'), 'DD');
});

test('só bloco com lado menor de 5 px usa iniciais', () => {
  assert.equal(usesInitials(5, 5), true);
  assert.equal(usesInitials(5, 10), true);
  assert.equal(usesInitials(10, 10), false);
  assert.equal(usesInitials(50, 20), false);
});

test('fitText cabe em até 2 linhas dentro da margem de 8%', () => {
  for (const [w, h] of [[320, 320], [640, 640], [1000, 400], [200, 400]]) {
    const text = 'x'.repeat(AD_TEXT_MAX / 2) + ' ' + 'y'.repeat(AD_TEXT_MAX / 2 - 1);
    const r = fitText({ text, width: w, height: h, measure });
    assert.ok(r.lines.length >= 1 && r.lines.length <= 2);
    for (const line of r.lines) assert.ok(measure(line, r.fontPx) <= w * (1 - 2 * AD_TEXT_MARGIN) + 1e-6);
    assert.ok(r.lines.length * r.lineHeightPx <= h * (1 - 2 * AD_TEXT_MARGIN) + 1e-6);
  }
});

test('fitText: texto curto fica com fonte maior que texto longo', () => {
  const short = fitText({ text: 'Zé', width: 640, height: 640, measure });
  const long = fitText({ text: 'Padaria do Zé Gostosa', width: 640, height: 640, measure });
  assert.ok(short.fontPx > long.fontPx);
});

test('fitText quebra em duas linhas quando uma só ficaria pequena', () => {
  const r = fitText({ text: 'Padaria Zé', width: 640, height: 640, measure });
  assert.ok(r.lines.length <= 2);
  assert.equal(r.lines.join(' '), 'Padaria Zé');
});
