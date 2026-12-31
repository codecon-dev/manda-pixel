import type { ImageModeProp } from './ad-text-image.ts';

/** Etapas do painel de compra, da menor para a maior. */
export type PanelStage = 'abriu' | 'imagem' | 'titulo' | 'link' | 'termos' | 'checkout';

/** Por que a abertura do painel terminou. */
export type PanelEndReason = 'fechar' | 'trocar_lugar' | 'checkout';

export interface PainelEtapaProps {
  etapa: PanelStage;
  pixels: number;
  segundosAberto: number;
  motivo: PanelEndReason;
  /** Como o anúncio ganhou imagem (texto ou arquivo), se o painel informou. */
  imageMode?: ImageModeProp;
}
