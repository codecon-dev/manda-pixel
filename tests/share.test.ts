import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adShareUrl,
  buildShareUrl,
  linkedinShareUrl,
  nativeShareData,
  NATIVE_SHARE_FALLBACK_TITLE,
  NATIVE_SHARE_TITLE_MAX,
  VISITOR_SHARE_TEXT,
  shareText,
  whatsappShareUrl,
  LINKEDIN_SHARE_URL,
  WHATSAPP_SHARE_URL,
  X_INTENT_URL,
  SHAREABLE_ORDER_STATUSES,
} from '../app/lib/share.ts';
import { SITE_URL } from '../app/lib/constants.ts';

function parse(href: string): URL {
  return new URL(href);
}

test('aponta para o intent do X com a url publica do anuncio', () => {
  const href = buildShareUrl({ adId: 'abc123', pixels: 25, variant: 'comprador' });
  const url = parse(href);
  assert.equal(`${url.origin}${url.pathname}`, X_INTENT_URL);
  assert.equal(url.searchParams.get('url'), `${SITE_URL}/a/abc123?ref=compartilhar-x`);
});

test('texto do comprador traz o numero de pixels', () => {
  const url = parse(buildShareUrl({ adId: 'abc123', pixels: 2500, variant: 'comprador' }));
  assert.equal(
    url.searchParams.get('text'),
    'Meu anúncio está no Manda Pixel: 2.500 pixels no mural de 1 milhão, no ar pra sempre',
  );
});

test('texto do visitante e fixo', () => {
  const url = parse(buildShareUrl({ adId: 'abc123', pixels: 2500, variant: 'visitante' }));
  assert.equal(url.searchParams.get('text'), 'Olha esse anúncio no Manda Pixel, 1 milhão de pixels a R$ 1');
  assert.equal(url.searchParams.get('text'), shareText('visitante', 1));
});

test('texto vai codificado: sem espaco, acento ou dois-pontos cru na query', () => {
  const href = buildShareUrl({ adId: 'abc123', pixels: 25, variant: 'comprador' });
  const query = href.slice(href.indexOf('?') + 1);
  assert.doesNotMatch(query, /[ áãéíóú:\/]/);
  assert.match(query, /%C3%BA/); // "ú" de anúncio em UTF-8
  assert.equal(query.split('&').length, 2);
});

test('sem caractere quebrado ao decodificar', () => {
  for (const variant of ['comprador', 'visitante'] as const) {
    const text = parse(buildShareUrl({ adId: 'x1', pixels: 100, variant })).searchParams.get('text') ?? '';
    assert.ok(!text.includes('\uFFFD'));
    assert.ok(!/Ã|Â/.test(text));
  }
});

test('id com caractere especial nao injeta parametro', () => {
  const url = parse(buildShareUrl({ adId: 'a&text=x', pixels: 25, variant: 'visitante' }));
  assert.equal(Array.from(url.searchParams.keys()).length, 2);
  assert.equal(url.searchParams.get('url'), `${SITE_URL}/a/a%26text%3Dx?ref=compartilhar-visitante-x`);
});

test('status compartilhaveis', () => {
  for (const s of ['paid', 'published', 'in_review']) assert.ok(SHAREABLE_ORDER_STATUSES.has(s));
  for (const s of ['pending', 'reserved', 'expired', 'refunded']) assert.ok(!SHAREABLE_ORDER_STATUSES.has(s));
});

test('adShareUrl: ref proprio por canal', () => {
  for (const canal of ['x', 'linkedin', 'whatsapp', 'copiar', 'visitante-x'] as const) {
    const url = parse(adShareUrl('abc123', canal));
    assert.equal(`${url.origin}${url.pathname}`, `${SITE_URL}/a/abc123`);
    assert.equal(url.searchParams.get('ref'), `compartilhar-${canal}`);
    assert.equal(Array.from(url.searchParams.keys()).length, 1);
  }
});

test('adShareUrl: id com caractere especial fica no caminho', () => {
  const url = parse(adShareUrl('a?ref=x&b=1', 'copiar'));
  assert.equal(url.searchParams.get('ref'), 'compartilhar-copiar');
  assert.equal(Array.from(url.searchParams.keys()).length, 1);
});

test('X do comprador e do visitante levam o ref certo', () => {
  const comprador = parse(buildShareUrl({ adId: 'abc', pixels: 25, variant: 'comprador' }));
  const visitante = parse(buildShareUrl({ adId: 'abc', pixels: 25, variant: 'visitante' }));
  assert.equal(comprador.searchParams.get('url'), adShareUrl('abc', 'x'));
  assert.equal(visitante.searchParams.get('url'), adShareUrl('abc', 'visitante-x'));
});

test('LinkedIn: share-offsite com a url codificada e ref linkedin', () => {
  const href = linkedinShareUrl('abc123');
  const url = parse(href);
  assert.equal(`${url.origin}${url.pathname}`, LINKEDIN_SHARE_URL);
  assert.equal(url.searchParams.get('url'), adShareUrl('abc123', 'linkedin'));
  assert.equal(Array.from(url.searchParams.keys()).length, 1);
  assert.match(href, /\?url=https%3A%2F%2F.+%3Fref%3Dcompartilhar-linkedin$/);
});

test('WhatsApp: texto do comprador + link com ref whatsapp, tudo codificado', () => {
  const href = whatsappShareUrl('abc123', 2500);
  const url = parse(href);
  assert.equal(`${url.origin}${url.pathname}`, WHATSAPP_SHARE_URL);
  assert.equal(
    url.searchParams.get('text'),
    `${shareText('comprador', 2500)} ${adShareUrl('abc123', 'whatsapp')}`,
  );
  const query = href.slice(href.indexOf('?') + 1);
  assert.doesNotMatch(query, /[ áãéíóú:\/?&]/);
  assert.match(query, /%3Fref%3Dcompartilhar-whatsapp$/);
  assert.equal(query.split('&').length, 1);
});

test('WhatsApp do visitante usa o texto do visitante e o mesmo ref', () => {
  const url = parse(whatsappShareUrl('abc123', 2500, 'visitante'));
  assert.equal(url.searchParams.get('text'), `${VISITOR_SHARE_TEXT} ${adShareUrl('abc123', 'whatsapp')}`);
  assert.doesNotMatch(url.searchParams.get('text') ?? '', /2\.500/);
});

test('nativeShareData: título do anúncio, texto do visitante e ref nativo', () => {
  const data = nativeShareData('abc123', '  Padaria do Zé ');
  assert.equal(data.title, 'Padaria do Zé');
  assert.equal(data.text, 'Olha esse anúncio no Manda Pixel, 1 milhão de pixels a R$ 1');
  const url = parse(data.url);
  assert.equal(`${url.origin}${url.pathname}`, `${SITE_URL}/a/abc123`);
  assert.equal(url.searchParams.get('ref'), 'compartilhar-nativo');
});

test('nativeShareData: sem texto usa título padrão; texto longo é cortado', () => {
  assert.equal(nativeShareData('a', null).title, NATIVE_SHARE_FALLBACK_TITLE);
  assert.equal(nativeShareData('a', '   ').title, NATIVE_SHARE_FALLBACK_TITLE);
  assert.equal(nativeShareData('a', 'x'.repeat(500)).title.length, NATIVE_SHARE_TITLE_MAX);
});

test('nativeShareData: id com caractere especial não injeta parâmetro', () => {
  const url = parse(nativeShareData('a?ref=x&b=1', null).url);
  assert.equal(url.searchParams.get('ref'), 'compartilhar-nativo');
  assert.equal(Array.from(url.searchParams.keys()).length, 1);
});
