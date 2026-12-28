import { SITE_URL } from './constants.ts';
import type { NativeShareData, ShareChannel, ShareUrlInput, ShareVariant } from '../../types/share.ts';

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

/** Texto de quem divulga um anúncio que não é seu (/a/[id]). */
export const VISITOR_SHARE_TEXT = 'Olha esse anúncio no Manda Pixel, 1 milhão de pixels a R$ 1';

/** Texto do post. Só número de pixels: nunca nome, contato, link de destino ou texto do anúncio. */
export function shareText(variant: ShareVariant, pixels: number): string {
  if (variant === 'comprador') {
    const count = Math.max(0, Math.floor(pixels)).toLocaleString('pt-BR');
    return `Meu anúncio está no Manda Pixel: ${count} pixels no mural de 1 milhão, no ar pra sempre`;
  }
  return VISITOR_SHARE_TEXT;
}

/** Título do share nativo quando o anúncio não tem texto. */
export const NATIVE_SHARE_FALLBACK_TITLE = 'Anúncio no Manda Pixel';

/** Tamanho máximo do título do share nativo. */
export const NATIVE_SHARE_TITLE_MAX = 80;

/** Dados do navigator.share: título do anúncio, texto do visitante e link com ref=compartilhar-nativo. */
export function nativeShareData(id: string, altText: string | null): NativeShareData {
  const clean = (altText ?? '').trim();
  const title = clean ? clean.slice(0, NATIVE_SHARE_TITLE_MAX) : NATIVE_SHARE_FALLBACK_TITLE;
  return { title, text: VISITOR_SHARE_TEXT, url: adShareUrl(id, 'nativo') };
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

/** URL do WhatsApp com o texto da variante (comprador por padrão) seguido do link do anúncio. */
export function whatsappShareUrl(adId: string, pixels: number, variant: ShareVariant = 'comprador'): string {
  const text = `${shareText(variant, pixels)} ${adShareUrl(adId, 'whatsapp')}`;
  return `${WHATSAPP_SHARE_URL}?text=${encodeURIComponent(text)}`;
}
