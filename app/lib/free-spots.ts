import type { GridRect } from '../../types/arrival.ts';
import { ARRIVAL_SPOT_COUNT, BLOCK_SIZE, GRID_SIDE } from './constants.ts';
import { mainCluster } from './initial-camera.ts';
import { pickFreeBlock } from './pickFreeBlock.ts';

type Side = 'top' | 'bottom' | 'left' | 'right';

interface Candidate {
  rect: GridRect;
  side: Side;
  dist: number;
}

const FALLBACK_CENTER = { x: GRID_SIDE / 2, y: GRID_SIDE / 2 };

function overlaps(a: GridRect, b: GridRect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** Mesma regra do isAreaFree da grade: dentro de 0..999, lado mínimo de 5 e sem sobrepor nenhum bloco. */
export function isAreaFree(rect: GridRect, occupied: readonly GridRect[]): boolean {
  if (rect.x < 0 || rect.y < 0 || rect.x + rect.w > GRID_SIDE || rect.y + rect.h > GRID_SIDE) return false;
  if (rect.w < BLOCK_SIZE || rect.h < BLOCK_SIZE) return false;
  return occupied.every((b) => !overlaps(rect, b));
}

function snap(v: number): number {
  return Math.floor(v / BLOCK_SIZE) * BLOCK_SIZE;
}

function clusterCenter(cluster: readonly GridRect[]): { x: number; y: number } {
  const left = Math.min(...cluster.map((r) => r.x));
  const top = Math.min(...cluster.map((r) => r.y));
  const right = Math.max(...cluster.map((r) => r.x + r.w));
  const bottom = Math.max(...cluster.map((r) => r.y + r.h));
  return { x: (left + right) / 2, y: (top + bottom) / 2 };
}

/** Posições size x size coladas (gap 0, dividindo ao menos um bloco de borda) em volta de um retângulo. */
function rectsAround(b: GridRect, size: number): GridRect[] {
  const out: GridRect[] = [];
  const x0 = snap(b.x);
  const y0 = snap(b.y);
  const x1 = snap(b.x + b.w + BLOCK_SIZE - 1);
  const y1 = snap(b.y + b.h + BLOCK_SIZE - 1);
  for (let x = x0 - size + BLOCK_SIZE; x <= x1 - BLOCK_SIZE; x += BLOCK_SIZE) {
    out.push({ x, y: y0 - size, w: size, h: size }, { x, y: y1, w: size, h: size });
  }
  for (let y = y0 - size + BLOCK_SIZE; y <= y1 - BLOCK_SIZE; y += BLOCK_SIZE) {
    out.push({ x: x0 - size, y, w: size, h: size }, { x: x1, y, w: size, h: size });
  }
  return out;
}

function sideOf(rect: GridRect, center: { x: number; y: number }): Side {
  const dx = rect.x + rect.w / 2 - center.x;
  const dy = rect.y + rect.h / 2 - center.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'top' : 'bottom';
}

function edgeCandidates(blocks: readonly GridRect[], size: number): Candidate[] {
  const cluster = mainCluster(blocks);
  if (cluster.length === 0) return [];
  const center = clusterCenter(cluster);
  const seen = new Set<string>();
  const out: Candidate[] = [];
  for (const b of cluster) {
    for (const rect of rectsAround(b, size)) {
      const key = `${rect.x},${rect.y}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!isAreaFree(rect, blocks)) continue;
      const dist = Math.hypot(rect.x + size / 2 - center.x, rect.y + size / 2 - center.y);
      out.push({ rect, side: sideOf(rect, center), dist });
    }
  }
  return out.sort((a, b) => a.dist - b.dist || a.rect.y - b.rect.y || a.rect.x - b.rect.x);
}

/** Escolhe até count candidatos sem sobreposição: primeiro um por lado, depois os mais próximos que sobrarem. */
function pickSpread(candidates: readonly Candidate[], count: number): GridRect[] {
  const picked: GridRect[] = [];
  const usedSides = new Set<Side>();
  const fits = (r: GridRect) => picked.every((p) => !overlaps(p, r));
  for (const c of candidates) {
    if (picked.length >= count) break;
    if (usedSides.has(c.side) || !fits(c.rect)) continue;
    picked.push(c.rect);
    usedSides.add(c.side);
  }
  for (const c of candidates) {
    if (picked.length >= count) break;
    if (fits(c.rect)) picked.push(c.rect);
  }
  return picked;
}

/**
 * Lugares livres size x size colados nos anúncios do aglomerado principal, do mais perto ao mais longe do centro dele,
 * de preferência em lados diferentes. Sem aglomerado ou sem vaga colada, completa com lugares perto de (500, 500).
 * Devolve count itens sempre que houver espaço na grade.
 */
export function suggestFreeSpots(
  blocks: readonly GridRect[],
  count: number = ARRIVAL_SPOT_COUNT,
  size: number = BLOCK_SIZE,
): GridRect[] {
  const picked = pickSpread(edgeCandidates(blocks, size), count);
  while (picked.length < count) {
    const spot = pickFreeBlock([...blocks, ...picked], size, size, FALLBACK_CENTER);
    if (!spot) break;
    picked.push({ x: spot.x, y: spot.y, w: size, h: size });
  }
  return picked;
}
