'use client';

import { useCallback, useEffect, useRef } from 'react';
import { isInAppBrowser, trackGridReady } from '@/app/lib/analytics';
import {
  canvasVisivel,
  GRID_READY_TIMEOUT_MS,
  type GridLoadStatus,
  type GridReadyResult,
} from '@/app/lib/grid-ready';

/** Dispara grade_pronta/grade_falhou no maximo uma vez por carga de pagina. */
export function useGridReadyTracking(status: GridLoadStatus): void {
  const sentRef = useRef(false);

  const send = useCallback((result: GridReadyResult) => {
    if (sentRef.current) return;
    sentRef.current = true;
    trackGridReady(result, isInAppBrowser(navigator.userAgent));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => send({ ok: false, etapa: 'tempo' }), GRID_READY_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [send]);

  useEffect(() => {
    if (status === 'error') {
      send({ ok: false, etapa: 'dados' });
      return;
    }
    if (status !== 'ok') return;
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        const canvas = document.querySelector('canvas');
        const visible = canvas ? canvasVisivel(canvas.clientWidth, canvas.clientHeight) : false;
        send(visible ? { ok: true, ms: Math.round(performance.now()) } : { ok: false, etapa: 'canvas' });
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [status, send]);
}
