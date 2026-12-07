/** Quem compartilha: o dono do anúncio (/obrigado) ou um visitante (/a/[id]). */
export type ShareVariant = 'comprador' | 'visitante';

/** Canal de divulgacao: vira ?ref=compartilhar-{canal} na URL do anuncio. */
export type ShareChannel = 'x' | 'linkedin' | 'whatsapp' | 'copiar' | 'visitante-x';

/** Canais do kit de divulgacao do comprador (/obrigado). */
export type ShareKitChannel = Exclude<ShareChannel, 'visitante-x'>;

export type ShareUrlInput = {
  adId: string;
  pixels: number;
  variant: ShareVariant;
};
