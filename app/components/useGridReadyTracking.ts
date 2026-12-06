'use client';

import { useCallback, useEffect, useRef } from 'react';
import { isInAppBrowser, trackGridReady, trackGridRecovered } from '@/app/lib/analytics';
import {
  canvasVisivel,
  GRID_READY_TIMEOUT_MS,
  type GridFailStage,
  type GridLoadStatus,
  type GridReadyResult,
} from '@/app/lib/grid-ready';

/**
 * Dispara grade_pronta/grade_falhou no maximo uma vez por carga de pagina.
 * Se a falha foi por tempo ou dados e a grade aparece depois, dispara grade_recuperada uma vez.
 */
export function useGridReadyTracking(status: GridLoadStatus): void {
  const sentRef = useRef(false);
  const failedStageRef = useRef<GridFailStage | null>(null);
  const recoveredRef = useRef(false);

  const send = useCallback((result: GridReadyResult) => {
    const inApp = isInAppBrowser(navigator.userAgent);
    if (sentRef.current) {
      const recoverable = failedStageRef.current === 'tempo' || failedStageRef.current === 'dados';
      if (result.ok && recoverable && !recoveredRef.current) {
        recoveredRef.current = true;
        trackGridRecovered(inApp);
      }
      return;
    }
    sentRef.current = true;
    if (!result.ok) failedStageRef.current = result.etapa;
    trackGridReady(result, inApp);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!sentRef.current) send({ ok: false, etapa: 'tempo' });
    }, GRID_READY_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [send]);

  useEffect(() => {
    if (status === 'error') {
      if (!sentRef.current) send({ ok: false, etapa: 'dados' });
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
