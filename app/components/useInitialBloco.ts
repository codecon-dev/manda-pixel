'use client';

import { useEffect, useRef } from 'react';
import type { GridRect } from '@/types/arrival';
import { parseBlocoParam } from '../lib/bloco-param.ts';
import { isAreaFree } from '../lib/free-spots.ts';
import { BLOCK_SIZE } from '../lib/constants.ts';
import { trackBlocoUrlOcupado } from '../lib/analytics';
import type { SelectAndOpen } from './useSelectAndOpen';

/** Pedido so aceita encaixe na grade de 5: fora disso o link e ignorado (nem abre, nem conta como ocupado). */
function isAligned(r: GridRect): boolean {
  return [r.x, r.y, r.w, r.h].every((v) => v % BLOCK_SIZE === 0);
}

/**
 * Link /?bloco=x,y,w,h: depois da grade carregada, se a area estiver livre seleciona e abre o painel (origem url);
 * se estiver ocupada nao abre e registra bloco_url_ocupado. Roda uma vez por carga de pagina.
 */
export function useInitialBloco(gridReady: boolean, blocks: readonly GridRect[], selectAndOpen: SelectAndOpen): void {
  const doneRef = useRef(false);
  useEffect(() => {
    if (!gridReady || doneRef.current) return;
    doneRef.current = true;
    const rect = parseBlocoParam(window.location.search);
    if (!rect || !isAligned(rect)) return;
    if (isAreaFree(rect, blocks)) selectAndOpen(rect, 'url');
    else trackBlocoUrlOcupado(rect);
  }, [gridReady, blocks, selectAndOpen]);
}
