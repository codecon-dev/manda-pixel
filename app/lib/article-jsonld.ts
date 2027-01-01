import type { ArticleJsonLd, ArticleJsonLdInput } from '../../types/article.ts';
import { SITE_URL } from './constants.ts';

const SITE_NAME = 'Manda Pixel';
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** JSON-LD Article; datePublished precisa estar em AAAA-MM-DD. */
export function buildArticleJsonLd(input: ArticleJsonLdInput): ArticleJsonLd {
  if (!ISO_DATE.test(input.datePublished)) throw new Error('datePublished deve ser AAAA-MM-DD');
  const organization = { '@type': 'Organization', name: SITE_NAME, url: `${SITE_URL}/` } as const;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    description: input.description,
    datePublished: input.datePublished,
    inLanguage: 'pt-BR',
    mainEntityOfPage: { '@type': 'WebPage', '@id': input.url },
    image: input.imageUrl,
    author: organization,
    publisher: organization,
  };
}

/** JSON seguro para <script>: escapa "<" para não fechar a tag. */
export function serializeArticleJsonLd(data: ArticleJsonLd): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
