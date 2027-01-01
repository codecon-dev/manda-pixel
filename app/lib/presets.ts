// Tamanhos prontos de anúncio (atalhos do painel de compra e tabela da página /million-dollar-homepage).
import { BLOCK_SIZE, PIXEL_PRICE_BRL } from './constants.ts';

export interface SizePreset {
  w: number;
  h: number;
  label: string;
  price: number;
}

/** Monta um preset: o preço sai do preço por pixel, nunca de número fixo. */
export function makePreset(w: number, h: number): SizePreset {
  if (w % BLOCK_SIZE !== 0 || h % BLOCK_SIZE !== 0 || w < BLOCK_SIZE || h < BLOCK_SIZE) {
    throw new Error(`Preset ${w}x${h} fora do encaixe de ${BLOCK_SIZE}x${BLOCK_SIZE}`);
  }
  return { w, h, label: `${w}×${h}`, price: w * h * PIXEL_PRICE_BRL };
}

export const PRESETS: readonly SizePreset[] = [
  makePreset(BLOCK_SIZE, BLOCK_SIZE),
  makePreset(10, 10),
  makePreset(20, 20),
  makePreset(50, 20),
];
