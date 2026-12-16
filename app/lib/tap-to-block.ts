import type { GridRect } from '../../types/arrival.ts';
import { BLOCK_SIZE, GRID_SIDE } from './constants.ts';

/** Raio (em pixels da grade) em que o toque procura um 5x5 livre quando o bloco tocado nao esta livre. */
export const TAP_SEARCH_RADIUS = 50;

const MAX_ORIGIN = GRID_SIDE - BLOCK_SIZE;

export type IsFree = (x: number, y: number, w: number, h: number) => boolean;

function snapClamp(v: number): number {
  return Math.max(0, Math.min(MAX_ORIGIN, Math.floor(v / BLOCK_SIZE) * BLOCK_SIZE));
}

function block(x: number, y: number): GridRect {
  return { x, y, w: BLOCK_SIZE, h: BLOCK_SIZE };
}

/**
 * Bloco 5x5 alinhado que contem o pixel tocado; se nao estiver livre, o 5x5 livre alinhado mais proximo
 * num raio de TAP_SEARCH_RADIUS. Empate: menor y, depois menor x. Nada livre: null.
 */
export function tapToBlock(px: number, py: number, isFree: IsFree): GridRect | null {
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null;
  const x0 = snapClamp(px);
  const y0 = snapClamp(py);
  if (isFree(x0, y0, BLOCK_SIZE, BLOCK_SIZE)) return block(x0, y0);

  let best: { x: number; y: number; dist: number } | null = null;
  for (let dy = -TAP_SEARCH_RADIUS; dy <= TAP_SEARCH_RADIUS; dy += BLOCK_SIZE) {
    for (let dx = -TAP_SEARCH_RADIUS; dx <= TAP_SEARCH_RADIUS; dx += BLOCK_SIZE) {
      if (Math.hypot(dx, dy) > TAP_SEARCH_RADIUS) continue;
      const x = x0 + dx;
      const y = y0 + dy;
      if (x < 0 || y < 0 || x > MAX_ORIGIN || y > MAX_ORIGIN) continue;
      const dist = Math.hypot(x + BLOCK_SIZE / 2 - px, y + BLOCK_SIZE / 2 - py);
      if (best && dist >= best.dist) continue;
      if (!isFree(x, y, BLOCK_SIZE, BLOCK_SIZE)) continue;
      best = { x, y, dist };
    }
  }
  return best ? block(best.x, best.y) : null;
}
