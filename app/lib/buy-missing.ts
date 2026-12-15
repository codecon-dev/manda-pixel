import type { ModerationResult } from './moderation';

export type MissingKey = 'imagem' | 'titulo' | 'link' | 'termos';

export interface MissingItem {
  key: MissingKey;
  label: string;
  /** id do campo no painel que resolve o item (alvo do botao da lista "Falta:"). */
  fieldId: string;
}

/** Campo do painel que resolve cada item: imagem cai no texto do anuncio, que vem primeiro. */
export const MISSING_FIELD_ID: Record<MissingKey, string> = {
  imagem: 'ad-text-image',
  titulo: 'ad-title',
  link: 'ad-link',
  termos: 'ad-terms',
};

const MISSING_LABEL: Record<MissingKey, string> = {
  imagem: 'imagem',
  titulo: 'título',
  link: 'link',
  termos: 'aceitar os termos',
};

/** Lista, em ordem fixa, o que ainda falta preencher no painel, com o campo de cada item. */
export function listMissingItems(
  fieldErrors: ModerationResult['fieldErrors'],
  hasImage: boolean,
): MissingItem[] {
  const keys: MissingKey[] = [];
  if (!hasImage || fieldErrors.image) keys.push('imagem');
  if (fieldErrors.title) keys.push('titulo');
  if (fieldErrors.linkUrl) keys.push('link');
  if (fieldErrors.terms) keys.push('termos');
  return keys.map((key) => ({ key, label: MISSING_LABEL[key], fieldId: MISSING_FIELD_ID[key] }));
}

/** Lista, em ordem fixa, o que ainda falta preencher no painel de compra. */
export function listMissing(
  fieldErrors: ModerationResult['fieldErrors'],
  hasImage: boolean,
): string[] {
  return listMissingItems(fieldErrors, hasImage).map((item) => item.label);
}
