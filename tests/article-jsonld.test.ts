import test from 'node:test';
import assert from 'node:assert/strict';
import { buildArticleJsonLd, serializeArticleJsonLd } from '../app/lib/article-jsonld.ts';

const INPUT = {
  headline: 'Título',
  description: 'Descrição',
  datePublished: '2027-01-01',
  url: 'https://mandapixel.com.br/million-dollar-homepage',
  imageUrl: 'https://mandapixel.com.br/og/home',
};

test('Article JSON-LD traz headline, datePublished e a URL canônica', () => {
  const ld = buildArticleJsonLd(INPUT);
  assert.equal(ld['@type'], 'Article');
  assert.equal(ld.headline, 'Título');
  assert.equal(ld.datePublished, '2027-01-01');
  assert.equal(ld.mainEntityOfPage['@id'], INPUT.url);
});

test('data fora do formato AAAA-MM-DD é recusada', () => {
  assert.throws(() => buildArticleJsonLd({ ...INPUT, datePublished: '01/01/2027' }));
});

test('serialização escapa "<" para não fechar o script', () => {
  const json = serializeArticleJsonLd(buildArticleJsonLd({ ...INPUT, headline: '</script>' }));
  assert.ok(!json.includes('</script>'));
});
