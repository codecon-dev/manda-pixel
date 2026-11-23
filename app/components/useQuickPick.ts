'use client';

import { useCallback } from 'react';
import type { MutableRefObject } from 'react';
import type { GridBlock } from '@/app/lib/db';
import { pickFreeBlock } from '../lib/pickFreeBlock.ts';
import { BLOCK_SIZE, FOCUS_ZOOM } from '../lib/constants.ts';
import { trackBlocoSelecionado } from '../lib/analytics';

const QUICK_PICK_ANIMATION_MS = 450;

type Area = { x: number; y: number; w: number; h: number };

interface QuickPickDeps {
  blocksRef: MutableRefObject<GridBlock[]>;
  selectedAreaRef: MutableRefObject<Area | null>;
  setSelectedArea: (area: Area) => void;
  animateTo: (x: number, y: number, zoom: number, duration?: number) => void;
  openBuyPanel: () => void;
}

/**
 * Atalho de 1 toque: sem selecao, escolhe o 5x5 livre mais perto do centro, foca nele (como o link /?x=&y=)
 * e abre o painel de compra. Devolve false quando nao fez nada (ja ha selecao ou grade cheia).
 * Nao mexe na URL: ?ref= e ?utm_* ficam como estao.
 */
export function useQuickPick({ blocksRef, selectedAreaRef, setSelectedArea, animateTo, openBuyPanel }: QuickPickDeps) {
  return useCallback((): boolean => {
    if (selectedAreaRef.current) return false;
    const spot = pickFreeBlock(blocksRef.current, BLOCK_SIZE, BLOCK_SIZE);
    if (!spot) return false;
    const area = { x: spot.x, y: spot.y, w: BLOCK_SIZE, h: BLOCK_SIZE };
    selectedAreaRef.current = area;
    setSelectedArea(area);
    animateTo(area.x + area.w / 2, area.y + area.h / 2, FOCUS_ZOOM, QUICK_PICK_ANIMATION_MS);
    trackBlocoSelecionado({ pixels: area.w * area.h, x: area.x, y: area.y, origem: 'atalho' });
    openBuyPanel();
    return true;
  }, [blocksRef, selectedAreaRef, setSelectedArea, animateTo, openBuyPanel]);
}
