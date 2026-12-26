import {
  AD_TEXT_DARK,
  AD_TEXT_FONT_STEP,
  AD_TEXT_INITIALS_MAX_SIDE,
  AD_TEXT_LIGHT,
  AD_TEXT_LINE_HEIGHT,
  AD_TEXT_MARGIN,
  AD_TEXT_MAX_INITIALS,
  AD_TEXT_MAX_LINES,
  AD_TEXT_MIN_FONT_PX,
} from './constants.ts';
import type { FitTextInput, FitTextResult } from '../../types/ad-text-image.ts';

const HEX_RE = /^#([0-9a-f]{6})$/i;
const CONNECTORS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);

function luminance(hex: string): number {
  const m = HEX_RE.exec(hex);
  if (!m) return 0;
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

/** Razão de contraste WCAG entre duas cores #RRGGBB (1 a 21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Branco ou stone-950, o que contrastar mais com o fundo. */
export function chooseTextColor(background: string): string {
  return contrastRatio(background, AD_TEXT_LIGHT) >= contrastRatio(background, AD_TEXT_DARK)
    ? AD_TEXT_LIGHT
    : AD_TEXT_DARK;
}

/** Bloco pequeno demais para frase: só iniciais. */
export function usesInitials(blockW: number, blockH: number): boolean {
  return Math.min(blockW, blockH) <= AD_TEXT_INITIALS_MAX_SIDE;
}

/** Iniciais (1 a 2 letras, maiúsculas) das palavras do texto, sem "de", "da", "e"... Vazio se não há letra. */
export function initials(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const main = words.filter((w) => !CONNECTORS.has(w.toLocaleLowerCase('pt-BR')));
  const picked = (main.length > 0 ? main : words).slice(0, AD_TEXT_MAX_INITIALS);
  const letters = picked.map((w) => Array.from(w).find((ch) => /[\p{L}\p{N}]/u.test(ch)) ?? '');
  return letters.join('').toLocaleUpperCase('pt-BR');
}

function wrap(text: string, maxWidth: number, fontPx: number, input: FitTextInput): string[] | null {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (input.measure(candidate, fontPx) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (!current || input.measure(word, fontPx) > maxWidth) return null;
    lines.push(current);
    current = word;
  }
  lines.push(current);
  return lines.length <= AD_TEXT_MAX_LINES ? lines : null;
}

/** Maior fonte em que o texto cabe em até 2 linhas dentro da área menos a margem de 8% por lado. */
export function fitText(input: FitTextInput): FitTextResult {
  const maxW = input.width * (1 - 2 * AD_TEXT_MARGIN);
  const maxH = input.height * (1 - 2 * AD_TEXT_MARGIN);
  let fontPx = maxH;
  while (fontPx >= AD_TEXT_MIN_FONT_PX) {
    const lines = wrap(input.text, maxW, fontPx, input);
    if (lines && lines.length * fontPx * AD_TEXT_LINE_HEIGHT <= maxH) {
      return { lines, fontPx, lineHeightPx: fontPx * AD_TEXT_LINE_HEIGHT };
    }
    fontPx *= AD_TEXT_FONT_STEP;
  }
  const fontMin = AD_TEXT_MIN_FONT_PX;
  return { lines: [input.text.trim()], fontPx: fontMin, lineHeightPx: fontMin * AD_TEXT_LINE_HEIGHT };
}
