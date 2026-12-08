'use client';

import { useCallback } from 'react';
import type { MutableRefObject } from 'react';
import type { GridBlock } from '@/app/lib/db';
import type { GridRect } from '@/types/arrival';
import { pickFreeBlock } from '../lib/pickFreeBlock.ts';
import { BLOCK_SIZE } from '../lib/constants.ts';
import type { SelectAndOpen } from './useSelectAndOpen';

interface QuickPickDeps {
  blocksRef: MutableRefObject<GridBlock[]>;
  selectedAreaRef: MutableRefObject<GridRect | null>;
  selectAndOpen: SelectAndOpen;
}

/**
 * Atalho de 1 toque: sem selecao, escolhe o 5x5 livre mais perto do centro, foca nele (como o link /?x=&y=)
 * e abre o painel de compra. Devolve false quando nao fez nada (ja ha selecao ou grade cheia).
 * Nao mexe na URL: ?ref= e ?utm_* ficam como estao.
 */
export function useQuickPick({ blocksRef, selectedAreaRef, selectAndOpen }: QuickPickDeps) {
  return useCallback((): boolean => {
    if (selectedAreaRef.current) return false;
    const spot = pickFreeBlock(blocksRef.current, BLOCK_SIZE, BLOCK_SIZE);
    if (!spot) return false;
    selectAndOpen({ x: spot.x, y: spot.y, w: BLOCK_SIZE, h: BLOCK_SIZE }, 'atalho');
    return true;
  }, [blocksRef, selectedAreaRef, selectAndOpen]);
}
