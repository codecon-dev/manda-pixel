'use client';

import { captureSafe } from './analytics.ts';

/** Ação de compartilhar na página pública do anúncio (/a/[id]) que tem evento próprio. */
export type AnuncioShareAction = 'nativo' | 'whatsapp' | 'copiar';

const ANUNCIO_SHARE_EVENTS: Record<AnuncioShareAction, string> = {
  nativo: 'anuncio_compartilhar_nativo',
  whatsapp: 'anuncio_compartilhar_whatsapp',
  copiar: 'anuncio_link_copiado',
};

export const ANUNCIO_CARD_OPENED_EVENT = 'anuncio_card_abriu_pagina';

/** Nome do evento de compartilhamento da página do anúncio. */
export function anuncioShareEventName(action: AnuncioShareAction): string {
  return ANUNCIO_SHARE_EVENTS[action];
}

export function trackAnuncioCompartilhar(action: AnuncioShareAction): void {
  captureSafe(anuncioShareEventName(action), {});
}

/** Clique em "Ver anúncio e compartilhar" no card da home. */
export function trackAnuncioCardAbriuPagina(): void {
  captureSafe(ANUNCIO_CARD_OPENED_EVENT, {});
}
