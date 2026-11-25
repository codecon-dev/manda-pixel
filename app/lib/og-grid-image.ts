/** Desenha o recorte real da grade (PNG) para a og:image da home. Lê os uploads em DATA_DIR/uploads. */
import type { OverlayOptions } from 'sharp';
import type { GridBlock } from './db.ts';
import { adUploadPath } from './ad-image.ts';
import { blockInCrop, ogGridCrop } from './og-grid-crop.ts';
import type { CropRect } from './og-grid-crop.ts';

/** Fundo da área da grade, igual ao canvas da home. */
const GRID_BACKGROUND = '#FFFFFF';
/** Bloco em moderação: tom âmbar do canvas sobre branco, sem mostrar a imagem ainda não aprovada. */
const IN_REVIEW_FILL = '#FDEBCD';

export class OgGridImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OgGridImageError';
  }
}

type SharpFactory = typeof import('sharp').default;

async function loadSharp(): Promise<SharpFactory> {
  // Import nativo em runtime, como em upload-validation: o bundle não embute o binário
  const mod = await import(/* webpackIgnore: true */ 'sharp');
  return mod.default;
}

function isSold(block: GridBlock): boolean {
  return block.state === 'published' || block.state === 'in_review';
}

async function solidTile(sharp: SharpFactory, width: number, height: number, color: string): Promise<Buffer> {
  return sharp({ create: { width, height, channels: 4, background: color } }).png().toBuffer();
}

/** Imagem do bloco no tamanho do bloco, cortada ao que cabe no recorte. */
async function blockOverlay(sharp: SharpFactory, block: GridBlock, crop: CropRect): Promise<OverlayOptions | null> {
  const part = blockInCrop(block, crop);
  if (!part) return null;
  const position = { left: block.x + part.left - crop.x, top: block.y + part.top - crop.y };
  if (block.state === 'in_review') {
    return { input: await solidTile(sharp, part.width, part.height, IN_REVIEW_FILL), ...position };
  }
  const file = adUploadPath(block.id);
  if (!file) throw new OgGridImageError(`imagem ausente do anúncio ${block.id}`);
  // Dois passos: no mesmo pipeline o sharp aplicaria o extract antes do resize
  const resized = await sharp(file).resize(block.w, block.h, { fit: 'fill' }).png().toBuffer();
  const input = await sharp(resized).extract(part).png().toBuffer();
  return { input, ...position };
}

/** PNG quadrado (outputSide x outputSide) do aglomerado principal de anúncios vendidos. Lança se algo falhar. */
export async function renderOgGridCrop(blocks: readonly GridBlock[], outputSide: number): Promise<Buffer> {
  const sharp = await loadSharp();
  const sold = blocks.filter(isSold);
  const crop = ogGridCrop(sold);
  const overlays: OverlayOptions[] = [];
  for (const block of sold) {
    const overlay = await blockOverlay(sharp, block, crop);
    if (overlay) overlays.push(overlay);
  }
  const base = await sharp({
    create: { width: crop.side, height: crop.side, channels: 4, background: GRID_BACKGROUND },
  })
    .composite(overlays)
    .png()
    .toBuffer();
  // Resize em outro pipeline (o sharp redimensiona antes do composite) e nearest: o satori ignora image-rendering
  return sharp(base).resize(outputSide, outputSide, { kernel: 'nearest' }).png().toBuffer();
}
