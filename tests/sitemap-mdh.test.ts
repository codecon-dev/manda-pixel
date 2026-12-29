import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// app/sitemap.ts usa o alias "@/" e abre o banco: aqui conferimos o fonte da lista escrita a mao.
const sitemapSource = readFileSync(new URL('../app/sitemap.ts', import.meta.url), 'utf8');

test('sitemap lista /million-dollar-homepage', () => {
  assert.match(sitemapSource, /\$\{SITE_URL\}\/million-dollar-homepage`/);
});
