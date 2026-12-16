'use client';

import { useCallback } from 'react';
import type { MutableRefObject } from 'react';
import type { GridRect } from '@/types/arrival';
import { tapToBlock, type IsFree } from '../lib/tap-to-block.ts';

const COARSE_POINTER_QUERY = '(pointer: coarse)';

export interface TapToOpenDeps {
  isFree: IsFree;
  selectedAreaRef: MutableRefObject<GridRect | null>;
  setSelectedArea: (area: GridRect) => void;
  /** Mesmo caminho do botao do painel (handleOpenBuyPanel): registra bloco_selecionado origem 'grade' e abre. */
  openBuyPanel: () => void;
}

function isTouchPointer(pointerType: string): boolean {
  if (pointerType === 'touch') return true;
  if (pointerType === 'mouse' || typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(COARSE_POINTER_QUERY).matches;
}

/**
 * Toque (nao arrasto) numa area livre: seleciona um 5x5 ali e abre o painel de compra no mesmo toque.
 * Devolve true se abriu; false deixa o fluxo antigo seguir (mouse, sem 5x5 livre por perto).
 */
export function useTapToOpen({ isFree, selectedAreaRef, setSelectedArea, openBuyPanel }: TapToOpenDeps) {
  return useCallback(
    (pointerType: string, worldX: number, worldY: number): boolean => {
      if (!isTouchPointer(pointerType)) return false;
      const rect = tapToBlock(worldX, worldY, isFree);
      if (!rect) return false;
      selectedAreaRef.current = rect;
      setSelectedArea(rect);
      openBuyPanel();
      return true;
    },
    [isFree, selectedAreaRef, setSelectedArea, openBuyPanel],
  );
}
