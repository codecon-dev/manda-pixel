import { AD_TEXT_MAX } from './constants.ts';
import type { AdImageMode, ImageModeProp } from '../../types/ad-text-image.ts';

/** Título sem espaços nas pontas, cortado em AD_TEXT_MAX caracteres sem partir um caractere em dois. */
export function defaultAdText(title: string): string {
  let out = '';
  for (const ch of title.trim()) {
    if (out.length + ch.length > AD_TEXT_MAX) break;
    out += ch;
  }
  return out.trimEnd();
}

/** Texto do anúncio: o que a pessoa digitou (`edited`), ou o título enquanto ela não mexeu no campo. */
export function resolveAdText(edited: string | null, title: string): string {
  return edited ?? defaultAdText(title);
}

/** Valor de image_mode nos eventos de medição. */
export function imageModeProp(mode: AdImageMode): ImageModeProp {
  return mode === 'texto' ? 'texto' : 'arquivo';
}
