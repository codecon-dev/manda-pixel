import type { GridRect } from '../../types/arrival.ts';
import { GRID_SIDE } from './constants.ts';

/** Query que abre a home com um bloco já selecionado: ?bloco=x,y,w,h. */
export const BLOCO_PARAM = 'bloco';

const BLOCO_RE = /^(\d{1,4}),(\d{1,4}),(\d{1,4}),(\d{1,4})$/;

/** Lê ?bloco=x,y,w,h: inteiros, w e h de 1 a 1000, tudo dentro da grade. Qualquer outra coisa vira null. */
export function parseBlocoParam(search: string): GridRect | null {
  const raw = new URLSearchParams(search).get(BLOCO_PARAM);
  const match = raw ? BLOCO_RE.exec(raw) : null;
  if (!match) return null;
  const [x, y, w, h] = match.slice(1).map(Number);
  if (w < 1 || h < 1 || w > GRID_SIDE || h > GRID_SIDE) return null;
  if (x + w > GRID_SIDE || y + h > GRID_SIDE) return null;
  return { x, y, w, h };
}
