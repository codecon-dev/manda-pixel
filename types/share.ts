/** Quem compartilha: o dono do anúncio (/obrigado) ou um visitante (/a/[id]). */
export type ShareVariant = 'comprador' | 'visitante';

/** Canal de divulgacao: vira ?ref=compartilhar-{canal} na URL do anuncio. */
export type ShareChannel = 'x' | 'linkedin' | 'whatsapp' | 'copiar' | 'visitante-x' | 'nativo';

/** Canais do kit de divulgacao do comprador (/obrigado). */
export type ShareKitChannel = Exclude<ShareChannel, 'visitante-x' | 'nativo'>;

export type ShareUrlInput = {
  adId: string;
  pixels: number;
  variant: ShareVariant;
};

/** Dados para navigator.share na página pública do anúncio. */
export type NativeShareData = { title: string; text: string; url: string };

/** Origem do clique de compartilhar, para separar /obrigado de /a/[id] nas métricas. */
export type ShareOrigin = 'obrigado' | 'anuncio';
