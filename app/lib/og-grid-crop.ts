/** Recorte da grade para a og:image da home. Puro, sem imports com @/ para rodar no node --test. */
import type { AdRect } from '../../types/ads.ts';
import { GRID_SIDE, OG_CROP_MARGIN, OG_CROP_MIN_SIDE } from './constants.ts';
import { mainCluster } from './initial-camera.ts';

export interface CropRect {
  x: number;
  y: number;
  side: number;
}

const FULL_GRID: CropRect = { x: 0, y: 0, side: GRID_SIDE };

function clampStart(center: number, side: number): number {
  return Math.min(GRID_SIDE - side, Math.max(0, Math.round(center - side / 2)));
}

/**
 * Quadrado em volta do aglomerado principal (não de todos os blocos: um pixel isolado longe
 * não pode encolher o resto), com margem, entre OG_CROP_MIN_SIDE e a grade inteira, dentro de 0..1000.
 */
export function ogGridCrop(sold: readonly AdRect[]): CropRect {
  const cluster = mainCluster(sold);
  if (cluster.length === 0) return { ...FULL_GRID };
  const left = Math.min(...cluster.map((r) => r.x));
  const top = Math.min(...cluster.map((r) => r.y));
  const right = Math.max(...cluster.map((r) => r.x + r.w));
  const bottom = Math.max(...cluster.map((r) => r.y + r.h));
  const longest = Math.max(right - left, bottom - top);
  const padded = Math.ceil(longest * (1 + 2 * OG_CROP_MARGIN));
  const side = Math.min(GRID_SIDE, Math.max(OG_CROP_MIN_SIDE, padded));
  return {
    x: clampStart((left + right) / 2, side),
    y: clampStart((top + bottom) / 2, side),
    side,
  };
}

/** Parte do bloco que cai dentro do recorte, em coordenadas do bloco; null se não intersecta. */
export function blockInCrop(
  block: AdRect,
  crop: CropRect
): { left: number; top: number; width: number; height: number } | null {
  const x0 = Math.max(block.x, crop.x);
  const y0 = Math.max(block.y, crop.y);
  const x1 = Math.min(block.x + block.w, crop.x + crop.side);
  const y1 = Math.min(block.y + block.h, crop.y + crop.side);
  if (x1 <= x0 || y1 <= y0) return null;
  return { left: x0 - block.x, top: y0 - block.y, width: x1 - x0, height: y1 - y0 };
}
