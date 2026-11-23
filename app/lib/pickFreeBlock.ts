import { BLOCK_SIZE, GRID_SIDE } from './constants.ts';

/** Retangulo ocupado na grade (publicado, em analise ou reservado). */
export interface OccupiedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface GridPoint {
  x: number;
  y: number;
}

const CELLS = GRID_SIDE / BLOCK_SIZE;
const DEFAULT_CENTER: GridPoint = { x: GRID_SIDE / 2, y: GRID_SIDE / 2 };

/** Mapa de celulas 5x5: true onde qualquer bloco ocupado encosta. */
function buildOccupiedCells(occupied: readonly OccupiedRect[]): Uint8Array {
  const cells = new Uint8Array(CELLS * CELLS);
  for (const b of occupied) {
    const c0 = Math.max(0, Math.floor(b.x / BLOCK_SIZE));
    const r0 = Math.max(0, Math.floor(b.y / BLOCK_SIZE));
    const c1 = Math.min(CELLS, Math.ceil((b.x + b.w) / BLOCK_SIZE));
    const r1 = Math.min(CELLS, Math.ceil((b.y + b.h) / BLOCK_SIZE));
    for (let r = r0; r < r1; r++) {
      for (let c = c0; c < c1; c++) cells[r * CELLS + c] = 1;
    }
  }
  return cells;
}

function fits(cells: Uint8Array, col: number, row: number, wc: number, hc: number): boolean {
  if (col < 0 || row < 0 || col + wc > CELLS || row + hc > CELLS) return false;
  for (let r = row; r < row + hc; r++) {
    for (let c = col; c < col + wc; c++) {
      if (cells[r * CELLS + c]) return false;
    }
  }
  return true;
}

/** Celulas no anel de raio r (distancia de Chebyshev) em torno de (c0, r0). */
function ringCells(c0: number, r0: number, radius: number): GridPoint[] {
  if (radius === 0) return [{ x: c0, y: r0 }];
  const out: GridPoint[] = [];
  for (let d = -radius; d <= radius; d++) {
    out.push({ x: c0 + d, y: r0 - radius }, { x: c0 + d, y: r0 + radius });
  }
  for (let d = -radius + 1; d <= radius - 1; d++) {
    out.push({ x: c0 - radius, y: r0 + d }, { x: c0 + radius, y: r0 + d });
  }
  return out;
}

/**
 * Bloco w x h totalmente livre mais proximo do centro, alinhado na grade de 5 (mesmo encaixe do link /?x=&y=).
 * Busca em anel a partir do centro e para no primeiro anel com candidato; null se nada couber.
 */
export function pickFreeBlock(
  occupied: readonly OccupiedRect[],
  w = BLOCK_SIZE,
  h = BLOCK_SIZE,
  center: GridPoint = DEFAULT_CENTER,
): GridPoint | null {
  const wc = Math.max(1, Math.ceil(w / BLOCK_SIZE));
  const hc = Math.max(1, Math.ceil(h / BLOCK_SIZE));
  if (wc > CELLS || hc > CELLS) return null;
  const cells = buildOccupiedCells(occupied);
  const c0 = Math.floor(Math.max(0, Math.min(GRID_SIDE - w, center.x)) / BLOCK_SIZE);
  const r0 = Math.floor(Math.max(0, Math.min(GRID_SIDE - h, center.y)) / BLOCK_SIZE);

  for (let radius = 0; radius < CELLS; radius++) {
    let best: GridPoint | null = null;
    let bestDist = Infinity;
    for (const p of ringCells(c0, r0, radius)) {
      if (!fits(cells, p.x, p.y, wc, hc)) continue;
      const dist = (p.x - c0) ** 2 + (p.y - r0) ** 2;
      if (dist < bestDist) {
        best = p;
        bestDist = dist;
      }
    }
    if (best) return { x: best.x * BLOCK_SIZE, y: best.y * BLOCK_SIZE };
  }
  return null;
}
