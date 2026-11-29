import { cropScale } from './crop-scale.ts';
import {
  IMAGE_PREP_ACCEPTED_TYPES,
  IMAGE_PREP_MAX_BYTES,
  IMAGE_PREP_MAX_SIDE,
  IMAGE_PREP_MIN_SIDE,
  IMAGE_PREP_QUALITIES,
} from './constants.ts';
import type { ImagePrepMotivo, PreparedImage, TargetSize } from '../../types/image-prep.ts';

const PREP_BACKGROUND = '#FFFFFF';
const TEXT_FONT_FAMILY = '"Space Grotesk", system-ui, sans-serif';
const TEXT_MAX_LINES = 2;
const TEXT_AREA_FRACTION = 0.86;
const TEXT_LINE_HEIGHT = 1.15;
const TEXT_MIN_FONT_PX = 4;
const TEXT_FONT_STEP = 0.92;
// Luminância acima da qual texto preto contrasta mais que branco (WCAG: ponto de empate ~0,179)
const LUMINANCE_DARK_TEXT = 0.179;

export class ImagePrepError extends Error {
  readonly motivo: ImagePrepMotivo;
  constructor(motivo: ImagePrepMotivo) {
    super(`image-prep: ${motivo}`);
    this.motivo = motivo;
  }
}

/** Tamanho alvo na proporção do bloco: nunca abaixo do que o servidor guarda (lado x cropScale), mín 200, teto 1000. */
export function targetSize(blockW: number, blockH: number): TargetSize {
  const longBlock = Math.max(blockW, blockH);
  const longSide = Math.min(
    IMAGE_PREP_MAX_SIDE,
    Math.max(longBlock * cropScale(blockW, blockH), IMAGE_PREP_MIN_SIDE)
  );
  const k = longSide / longBlock;
  return {
    width: Math.max(1, Math.round(blockW * k)),
    height: Math.max(1, Math.round(blockH * k)),
  };
}

/** Arquivo pode seguir sem redesenhar? (tipo aceito e dentro do limite) */
export function canUseAsIs(type: string, size: number): boolean {
  return (IMAGE_PREP_ACCEPTED_TYPES as readonly string[]).includes(type) && size <= IMAGE_PREP_MAX_BYTES;
}

/** Próxima qualidade a tentar depois de `previous` (null = começar); null quando acabou a sequência. */
export function nextQuality(previous: number | null): number | null {
  if (previous === null) return IMAGE_PREP_QUALITIES[0];
  const i = IMAGE_PREP_QUALITIES.findIndex((q) => q === previous);
  if (i < 0 || i + 1 >= IMAGE_PREP_QUALITIES.length) return null;
  return IMAGE_PREP_QUALITIES[i + 1];
}

/** Cor do texto (branco ou preto) com mais contraste sobre o fundo #RRGGBB. */
export function contrastTextColor(hex: string): '#000000' | '#FFFFFF' {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return '#FFFFFF';
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return lum > LUMINANCE_DARK_TEXT ? '#000000' : '#FFFFFF';
}

/** Quebra o texto em até `maxLines` linhas que caibam em `maxWidth`; null se não couber. */
export function wrapLines(
  text: string,
  maxWidth: number,
  measure: (s: string) => number,
  maxLines: number = TEXT_MAX_LINES
): string[] | null {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (!current || measure(word) > maxWidth) return null;
    lines.push(current);
    current = word;
  }
  lines.push(current);
  return lines.length <= maxLines ? lines : null;
}

function newCanvas(size: TargetSize): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ImagePrepError('leitura');
  return { canvas, ctx };
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new ImagePrepError('leitura'))), type, quality);
  });
}

async function decodeImage(file: File): Promise<CanvasImageSource & { width: number; height: number }> {
  try {
    return await createImageBitmap(file);
  } catch {
    // createImageBitmap ausente ou sem suporte ao formato: tenta pelo <img>
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new ImagePrepError('formato');
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function encodeWithinLimit(canvas: HTMLCanvasElement, baseName: string): Promise<File> {
  let mime = 'image/webp';
  let quality = nextQuality(null);
  while (quality !== null) {
    const blob = await canvasToBlob(canvas, mime, quality);
    if (blob.type !== mime) {
      if (mime === 'image/jpeg') throw new ImagePrepError('formato');
      mime = 'image/jpeg'; // navegador sem exportação WebP
      continue;
    }
    if (blob.size <= IMAGE_PREP_MAX_BYTES) {
      const ext = mime === 'image/webp' ? 'webp' : 'jpg';
      return new File([blob], `${baseName}.${ext}`, { type: mime });
    }
    quality = nextQuality(quality);
  }
  throw new ImagePrepError('tamanho');
}

/** Deixa a imagem pronta para o recorte: devolve como está se já serve, senão redesenha no tamanho alvo e comprime. */
export async function prepararImagem(file: File, blockW: number, blockH: number): Promise<PreparedImage> {
  if (canUseAsIs(file.type, file.size)) return { file, comprimida: false };
  const source = await decodeImage(file);
  const size = targetSize(blockW, blockH);
  const { canvas, ctx } = newCanvas(size);
  ctx.fillStyle = PREP_BACKGROUND;
  ctx.fillRect(0, 0, size.width, size.height);
  const k = Math.min(size.width / source.width, size.height / source.height);
  const w = source.width * k;
  const h = source.height * k;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, (size.width - w) / 2, (size.height - h) / 2, w, h);
  if ('close' in source && typeof source.close === 'function') source.close();
  return { file: await encodeWithinLimit(canvas, 'anuncio'), comprimida: true };
}

/** Gera um PNG (RGBA, via canvas) com o texto centralizado sobre a cor de fundo, no tamanho alvo do bloco. */
export async function gerarImagemTexto(
  texto: string,
  corFundo: string,
  blockW: number,
  blockH: number
): Promise<File> {
  const size = targetSize(blockW, blockH);
  const { canvas, ctx } = newCanvas(size);
  await document.fonts.load(`700 16px ${TEXT_FONT_FAMILY}`).catch(() => undefined); // sem a fonte, usa a de sistema
  ctx.fillStyle = corFundo;
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.fillStyle = contrastTextColor(corFundo);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxW = size.width * TEXT_AREA_FRACTION;
  const maxH = size.height * TEXT_AREA_FRACTION;
  let fontPx = maxH;
  let lines: string[] | null = null;
  while (fontPx >= TEXT_MIN_FONT_PX) {
    ctx.font = `700 ${fontPx}px ${TEXT_FONT_FAMILY}`;
    lines = wrapLines(texto, maxW, (s) => ctx.measureText(s).width);
    if (lines && lines.length * fontPx * TEXT_LINE_HEIGHT <= maxH) break;
    lines = null;
    fontPx *= TEXT_FONT_STEP;
  }
  fontPx = Math.max(fontPx, TEXT_MIN_FONT_PX);
  ctx.font = `700 ${fontPx}px ${TEXT_FONT_FAMILY}`;
  const finalLines = lines ?? [texto.trim()];
  const lineH = fontPx * TEXT_LINE_HEIGHT;
  const top = size.height / 2 - ((finalLines.length - 1) * lineH) / 2;
  finalLines.forEach((line, i) => ctx.fillText(line, size.width / 2, top + i * lineH, maxW));

  const blob = await canvasToBlob(canvas, 'image/png');
  return new File([blob], 'anuncio-texto.png', { type: 'image/png' });
}
