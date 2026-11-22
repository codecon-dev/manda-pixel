'use client';

import { useCallback, useRef } from 'react';
import { trackAreaTocada } from '../lib/analytics';

/** area_tocada no maximo 1 vez por valor de `livre` a cada carregamento de pagina. */
export function useAreaTocada(): (livre: boolean) => void {
  const sentRef = useRef<{ livre: boolean; ocupado: boolean }>({ livre: false, ocupado: false });
  return useCallback((livre: boolean) => {
    const key = livre ? 'livre' : 'ocupado';
    if (sentRef.current[key]) return;
    sentRef.current[key] = true;
    trackAreaTocada({ livre });
  }, []);
}
