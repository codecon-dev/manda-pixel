import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultAdText, resolveAdText, imageModeProp } from '../app/lib/ad-text-default.ts';
import { AD_TEXT_MAX } from '../app/lib/constants.ts';

test('título curto vira o texto padrão, sem espaços nas pontas', () => {
  assert.equal(defaultAdText('  Padaria do Zé  '), 'Padaria do Zé');
});

test('título longo é truncado em AD_TEXT_MAX', () => {
  const out = defaultAdText('Padaria do Zé com pão quentinho toda manhã');
  assert.ok(out.length <= AD_TEXT_MAX);
  assert.equal(out, 'Padaria do Zé com pão qu');
});

test('truncamento não deixa espaço sobrando no fim', () => {
  assert.equal(defaultAdText('a'.repeat(AD_TEXT_MAX - 1) + ' b'), 'a'.repeat(AD_TEXT_MAX - 1));
});

test('truncamento não parte emoji ao meio', () => {
  const out = defaultAdText('a'.repeat(AD_TEXT_MAX - 1) + '😀');
  assert.equal(out, 'a'.repeat(AD_TEXT_MAX - 1));
});

test('título vazio ou só espaços dá texto vazio', () => {
  assert.equal(defaultAdText(''), '');
  assert.equal(defaultAdText('   '), '');
});

test('enquanto não editou, o texto espelha o título', () => {
  assert.equal(resolveAdText(null, 'Loja X'), 'Loja X');
  assert.equal(resolveAdText(null, 'Loja XY'), 'Loja XY');
});

test('depois de editar, o título não muda mais o texto', () => {
  assert.equal(resolveAdText('Meu texto', 'Outro título'), 'Meu texto');
  assert.equal(resolveAdText('', 'Outro título'), '');
});

test('image_mode: enviar vira arquivo', () => {
  assert.equal(imageModeProp('texto'), 'texto');
  assert.equal(imageModeProp('enviar'), 'arquivo');
});

test('bloco pequeno (5x5 e 10x10): fitText e iniciais não quebram', async () => {
  const { fitText, initials, usesInitials } = await import('../app/lib/ad-text-image.ts');
  const { cropScale } = await import('../app/lib/crop-scale.ts');
  const measure = (s: string, px: number) => s.length * px * 0.6;
  for (const side of [5, 10]) {
    const px = side * cropScale(side, side);
    const text = usesInitials(side, side) ? initials('Padaria do Zé') : 'Padaria do Zé';
    const fit = fitText({ text, width: px, height: px, measure });
    assert.ok(fit.lines.length >= 1 && fit.fontPx > 0);
  }
});
