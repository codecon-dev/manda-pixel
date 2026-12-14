'use client';

import { useCallback, useEffect, useState } from 'react';
import type { GridRect, SpotWindow } from '@/types/arrival';
import { suggestFreeSpots } from '../lib/free-spots.ts';
import { parseBlocoParam } from '../lib/bloco-param.ts';
import {
  ARRIVAL_OPEN_ATTR,
  ARRIVAL_OPEN_EVENT,
  ARRIVAL_SEEN_KEY,
  isArrivalAudience,
  shouldShowArrival,
  spotWindow,
} from '../lib/arrival.ts';
import { trackChegadaCta, trackChegadaEscolheu, trackChegadaFechou, trackChegadaVista } from '../lib/analytics';
import type { SelectAndOpen } from './useSelectAndOpen';

export interface ArrivalSpot {
  rect: GridRect;
  thumb: SpotWindow;
}

function readSeen(): boolean {
  try {
    return window.sessionStorage.getItem(ARRIVAL_SEEN_KEY) === '1';
  } catch {
    // Webview pode bloquear storage: sem como lembrar, trata como nao visto.
    return false;
  }
}

function saveSeen(): void {
  try {
    window.sessionStorage.setItem(ARRIVAL_SEEN_KEY, '1');
  } catch {
    // Sem storage o cartao pode voltar ao recarregar; nada mais a fazer.
  }
}

/** Boas-vindas nao aparece para quem e (ou ja foi, nesta sessao) publico do cartao de chegada: nunca os dois juntos. */
export function welcomeBlockedByArrival(): boolean {
  return readSeen() || isArrivalAudience(navigator.userAgent, window.location.search);
}

/** Avisa a barra "abrir no navegador" para sair da frente enquanto o cartao esta aberto. */
function announceOpen(open: boolean): void {
  document.documentElement.toggleAttribute(ARRIVAL_OPEN_ATTR, open);
  window.dispatchEvent(new CustomEvent<boolean>(ARRIVAL_OPEN_EVENT, { detail: open }));
}

/** Cartao de chegada: abre 1x por sessao, depois da grade carregar, so para o publico in-app/Meta. */
export function useArrival(gridReady: boolean, blocks: readonly GridRect[], selectAndOpen: SelectAndOpen) {
  const [spots, setSpots] = useState<ArrivalSpot[] | null>(null);

  useEffect(() => {
    if (!gridReady || spots) return;
    const search = window.location.search;
    if (parseBlocoParam(search) || !shouldShowArrival(navigator.userAgent, search, readSeen())) return;
    const rects = suggestFreeSpots(blocks);
    if (rects.length === 0) return;
    saveSeen();
    setSpots(rects.map((rect) => ({ rect, thumb: spotWindow(rect, blocks) })));
    announceOpen(true);
    trackChegadaVista();
  }, [gridReady, blocks, spots]);

  const hide = useCallback(() => {
    setSpots([]);
    announceOpen(false);
  }, []);

  const close = useCallback(() => {
    trackChegadaFechou();
    hide();
  }, [hide]);

  /** Botao principal: registra o clique e tira o cartao da frente; quem chama abre a compra. */
  const ctaClicked = useCallback(() => {
    trackChegadaCta();
    hide();
  }, [hide]);

  const choose = useCallback(
    (index: number) => {
      const spot = spots?.[index];
      if (!spot) return;
      trackChegadaEscolheu(index);
      hide();
      selectAndOpen(spot.rect, 'chegada');
    },
    [spots, hide, selectAndOpen],
  );

  const open = !!spots && spots.length > 0;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  return { open, spots: spots ?? [], choose, close, ctaClicked };
}
