import { MIN_BLOCK_PRICE_BRL, PIXEL_PRICE_BRL } from '../lib/constants.ts';

/** Botao principal de compra, igual no card de boas-vindas e no cartao de chegada. */
export const CTA_LABEL = `Escolher espaço · R$ ${MIN_BLOCK_PRICE_BRL}`;

/** O que e o site, em uma linha (primeira tela no celular). */
export const HOOK_TITLE = `1 milhão de pixels a R$ ${PIXEL_PRICE_BRL}`;
export const HOOK_LINE = `${HOOK_TITLE}, seu anúncio fica pra sempre.`;
/** Segunda metade da frase, quando o titulo ja mostra HOOK_TITLE. */
export const HOOK_TAIL_SENTENCE = 'Seu anúncio fica pra sempre.';
