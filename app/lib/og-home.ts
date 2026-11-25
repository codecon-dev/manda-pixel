/** URL da og:image da home, versionada pelo total vendido (o X guarda o card por URL). */
import { getGridState } from './db.ts';

export const OG_HOME_PATH = '/og/home';
export const OG_HOME_WIDTH = 1200;
export const OG_HOME_HEIGHT = 630;
export const OG_HOME_ALT = 'Grade do Manda Pixel com os anúncios vendidos';

export type OgImageDescriptor = { url: string; width: number; height: number; alt: string };

export function homeOgImageUrl(soldPixels: number | null): string {
  return soldPixels === null ? OG_HOME_PATH : `${OG_HOME_PATH}?v=${soldPixels}`;
}

/** Banco fora do ar vira URL sem versão: a metadata nunca derruba a página. */
export function homeOgImages(): OgImageDescriptor[] {
  let soldPixels: number | null = null;
  try {
    soldPixels = getGridState().stats.soldPixels;
  } catch (err) {
    console.error('[og-home] placar indisponível, og:image sem versão', { err: err instanceof Error ? err.message : String(err) });
  }
  return [{ url: homeOgImageUrl(soldPixels), width: OG_HOME_WIDTH, height: OG_HOME_HEIGHT, alt: OG_HOME_ALT }];
}
