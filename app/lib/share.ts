import { SITE_URL } from './constants.ts';
import type { ShareChannel, ShareUrlInput, ShareVariant } from '../../types/share.ts';

/** Endpoint de post do X (intent web, abre o compositor com texto e link). */
export const X_INTENT_URL = 'https://x.com/intent/post';

/** Endpoint de compartilhamento do LinkedIn (so aceita a URL). */
export const LINKEDIN_SHARE_URL = 'https://www.linkedin.com/sharing/share-offsite/';

/** Endpoint de mensagem do WhatsApp (texto com o link no fim). */
export const WHATSAPP_SHARE_URL = 'https://wa.me/';

/** Prefixo do ?ref= de visitas vindas de compartilhamento (aparece separado no metrics_by_ref). */
export const SHARE_REF_PREFIX = 'compartilhar-';

/** Status de pedido em que o comprador já pode divulgar o anúncio. */
export const SHAREABLE_ORDER_STATUSES: ReadonlySet<string> = new Set(['paid', 'published', 'in_review']);

/** Texto do post. Só número de pixels: nunca nome, contato, link de destino ou texto do anúncio. */
export function shareText(variant: ShareVariant, pixels: number): string {
  if (variant === 'comprador') {
    const count = Math.max(0, Math.floor(pixels)).toLocaleString('pt-BR');
    return `Meu anúncio está no Manda Pixel: ${count} pixels no mural de 1 milhão, no ar pra sempre`;
  }
  return 'Olha esse anúncio no Manda Pixel, o mural de 1 milhão de pixels';
}

/** URL pública do anúncio com ?ref=compartilhar-{canal}. Só o id do anúncio, nada do comprador. */
export function adShareUrl(id: string, canal: ShareChannel): string {
  return `${SITE_URL}/a/${encodeURIComponent(id)}?ref=${SHARE_REF_PREFIX}${canal}`;
}

/** URL de intent do X apontando para a página pública do anúncio (/a/{id}). */
export function buildShareUrl({ adId, pixels, variant }: ShareUrlInput): string {
  const canal: ShareChannel = variant === 'visitante' ? 'visitante-x' : 'x';
  const text = shareText(variant, pixels);
  return `${X_INTENT_URL}?text=${encodeURIComponent(text)}&url=${encodeURIComponent(adShareUrl(adId, canal))}`;
}

/** URL de compartilhamento do LinkedIn para o anúncio. */
export function linkedinShareUrl(adId: string): string {
  return `${LINKEDIN_SHARE_URL}?url=${encodeURIComponent(adShareUrl(adId, 'linkedin'))}`;
}

/** URL do WhatsApp com o texto do comprador seguido do link do anúncio. */
export function whatsappShareUrl(adId: string, pixels: number): string {
  const text = `${shareText('comprador', pixels)} ${adShareUrl(adId, 'whatsapp')}`;
  return `${WHATSAPP_SHARE_URL}?text=${encodeURIComponent(text)}`;
}
