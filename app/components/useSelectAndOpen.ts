'use client';

import { useCallback } from 'react';
import type { MutableRefObject } from 'react';
import type { GridRect, SelectOrigin } from '@/types/arrival';
import { FOCUS_ZOOM } from '../lib/constants.ts';
import { trackBlocoSelecionado } from '../lib/analytics';

const SELECT_ANIMATION_MS = 450;

export interface SelectAndOpenDeps {
  selectedAreaRef: MutableRefObject<GridRect | null>;
  setSelectedArea: (area: GridRect) => void;
  animateTo: (x: number, y: number, zoom: number, duration?: number) => void;
  openBuyPanel: () => void;
}

export type SelectAndOpen = (rect: GridRect, origem: SelectOrigin) => void;

/** Seleciona a area, foca nela (como o link /?x=&y=), registra bloco_selecionado com a origem e abre o painel. */
export function useSelectAndOpen({ selectedAreaRef, setSelectedArea, animateTo, openBuyPanel }: SelectAndOpenDeps): SelectAndOpen {
  return useCallback(
    (rect: GridRect, origem: SelectOrigin) => {
      const area = { x: rect.x, y: rect.y, w: rect.w, h: rect.h };
      selectedAreaRef.current = area;
      setSelectedArea(area);
      animateTo(area.x + area.w / 2, area.y + area.h / 2, FOCUS_ZOOM, SELECT_ANIMATION_MS);
      trackBlocoSelecionado({ pixels: area.w * area.h, x: area.x, y: area.y, origem });
      openBuyPanel();
    },
    [selectedAreaRef, setSelectedArea, animateTo, openBuyPanel],
  );
}
