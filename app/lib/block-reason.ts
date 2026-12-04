import type { ModerationResult } from './moderation';
import type { MotivoBloqueioLocal } from './analytics';

/**
 * Primeiro problema do formulario, na ordem: sem_imagem, titulo, link, termos, proibido.
 * Erro de palavra proibida (titulo ou link) conta como 'proibido', nao como erro do campo.
 * Devolve null quando a validacao passou.
 */
export function motivoDoBloqueio(result: ModerationResult): MotivoBloqueioLocal | null {
  const { fieldErrors, forbiddenFields } = result;
  if (fieldErrors.image) return 'sem_imagem';
  if (fieldErrors.title && !forbiddenFields.includes('title')) return 'titulo';
  if (fieldErrors.linkUrl && !forbiddenFields.includes('linkUrl')) return 'link';
  if (fieldErrors.terms) return 'termos';
  if (forbiddenFields.length > 0) return 'proibido';
  return null;
}
