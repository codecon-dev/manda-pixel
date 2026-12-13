'use client';

import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { isInAppBrowser, trackGridReady, trackGridRecovered } from '@/app/lib/analytics';
import {
  browserFamily,
  canvasVisivel,
  CANVAS_RELAYOUT_RECHECK_MS,
  CANVAS_SETTLE_TIMEOUT_MS,
  decidirResultadoCanvas,
  GRID_CANVAS_SELECTOR,
  GRID_READY_TIMEOUT_MS,
  pauseVisibleClock,
  remainingVisibleMs,
  resumeVisibleClock,
  startVisibleClock,
  visibleElapsedMs,
  type GridFailStage,
  type GridLoadStatus,
  type GridReadyResult,
} from '@/app/lib/grid-ready';
import type { GridReadyDiag } from '@/types/grid-ready';

type CanvasOutcome = { ok: true; atrasadaMs: number | null } | { ok: false };

function isHidden(): boolean {
  return document.visibilityState === 'hidden';
}

/** Canvas da grade visivel (offsetParent !== null); se nenhum estiver, o primeiro da grade. */
function gridCanvas(): HTMLCanvasElement | null {
  const all = Array.from(document.querySelectorAll<HTMLCanvasElement>(GRID_CANVAS_SELECTOR));
  return all.find((canvas) => canvas.offsetParent !== null) ?? all[0] ?? null;
}

function canvasSize(): { w: number; h: number } {
  const canvas = gridCanvas();
  return { w: canvas?.clientWidth ?? 0, h: canvas?.clientHeight ?? 0 };
}

/** Tamanhos e contexto no momento do evento. So numeros, booleano e familia do navegador. */
function measureDiag(mountAt: number, attempts: number, atrasadaMs: number | null): GridReadyDiag {
  const { w, h } = canvasSize();
  const ua = navigator.userAgent;
  const diag: GridReadyDiag = {
    canvas_w: w,
    canvas_h: h,
    main_h: document.querySelector('main')?.clientHeight ?? 0,
    inner_w: window.innerWidth,
    inner_h: window.innerHeight,
    dpr: window.devicePixelRatio || 1,
    visivel: document.visibilityState,
    inapp: isInAppBrowser(ua),
    familia: browserFamily(ua),
    tentativas: attempts,
    ms_desde_mount: Math.round(performance.now() - mountAt),
  };
  if (atrasadaMs !== null) diag.atrasada_ms = atrasadaMs;
  return diag;
}

/**
 * Espera o canvas ganhar tamanho por ate CANVAS_SETTLE_TIMEOUT_MS de aba visivel (ResizeObserver + visibilitychange).
 * No prazo sem tamanho: um resize sintetico para o canvas recalcular e checagem final CANVAS_RELAYOUT_RECHECK_MS depois.
 */
function watchCanvas(onResult: (outcome: CanvasOutcome) => void): () => void {
  let clock = startVisibleClock(performance.now(), isHidden());
  let done = false;
  let relayoutSent = false;
  let timer = 0;
  const finish = (outcome: CanvasOutcome) => {
    done = true;
    cleanup();
    onResult(outcome);
  };
  const elapsed = () => Math.round(visibleElapsedMs(clock, performance.now()));
  const check = (final: boolean) => {
    if (done) return;
    const { w, h } = canvasSize();
    const decision = decidirResultadoCanvas(w, h, elapsed(), isHidden());
    if (decision === 'pronta') finish({ ok: true, atrasadaMs: elapsed() });
    else if (decision === 'falhou' && final) finish({ ok: false });
  };
  const onDeadline = () => {
    check(false);
    if (done || isHidden()) return;
    if (!relayoutSent) {
      relayoutSent = true;
      window.dispatchEvent(new Event('resize'));
    }
    timer = window.setTimeout(() => check(true), CANVAS_RELAYOUT_RECHECK_MS);
  };
  const schedule = () => {
    window.clearTimeout(timer);
    if (isHidden()) return;
    timer = window.setTimeout(onDeadline, remainingVisibleMs(clock, performance.now(), CANVAS_SETTLE_TIMEOUT_MS));
  };
  const onVisibility = () => {
    const now = performance.now();
    clock = isHidden() ? pauseVisibleClock(clock, now) : resumeVisibleClock(clock, now);
    check(false);
    if (!done) schedule();
  };
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => check(false));
  const canvas = gridCanvas();
  if (observer && canvas) observer.observe(canvas);
  document.addEventListener('visibilitychange', onVisibility);
  function cleanup() {
    window.clearTimeout(timer);
    observer?.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  }
  schedule();
  return cleanup;
}

/** grade_falhou_tempo so conta tempo com a aba visivel; para de contar quando a carga termina. */
function watchLoadTimeout(onTimeout: () => void): () => void {
  let clock = startVisibleClock(performance.now(), isHidden());
  let timer = 0;
  const schedule = () => {
    window.clearTimeout(timer);
    if (isHidden()) return;
    timer = window.setTimeout(onTimeout, remainingVisibleMs(clock, performance.now(), GRID_READY_TIMEOUT_MS));
  };
  const onVisibility = () => {
    const now = performance.now();
    clock = isHidden() ? pauseVisibleClock(clock, now) : resumeVisibleClock(clock, now);
    schedule();
  };
  document.addEventListener('visibilitychange', onVisibility);
  schedule();
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}

/**
 * Dispara grade_pronta/grade_falhou no maximo uma vez por carga de pagina.
 * Se a falha foi por tempo ou dados e a grade aparece depois, dispara grade_recuperada uma vez.
 * slow: o prazo de GRID_READY_TIMEOUT_MS visiveis passou e a grade ainda esta carregando.
 */
export function useGridReadyTracking(
  status: GridLoadStatus,
  attemptsRef: MutableRefObject<number>,
): { slow: boolean } {
  const [timedOut, setTimedOut] = useState(false);
  const sentRef = useRef(false);
  const failedStageRef = useRef<GridFailStage | null>(null);
  const recoveredRef = useRef(false);
  const mountAtRef = useRef(0);

  useEffect(() => {
    mountAtRef.current = performance.now();
  }, []);

  const send = useCallback(
    (result: GridReadyResult, atrasadaMs: number | null = null) => {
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
      trackGridReady(result, inApp, measureDiag(mountAtRef.current, attemptsRef.current, atrasadaMs));
    },
    [attemptsRef],
  );

  const loading = status === 'loading';
  useEffect(() => {
    if (!loading) return;
    return watchLoadTimeout(() => {
      setTimedOut(true);
      if (!sentRef.current) send({ ok: false, etapa: 'tempo' });
    });
  }, [loading, send]);

  useEffect(() => {
    if (status === 'error') {
      if (!sentRef.current) send({ ok: false, etapa: 'dados' });
      return;
    }
    if (status !== 'ok') return;
    let secondFrame = 0;
    let stopWatch: (() => void) | null = null;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        const { w, h } = canvasSize();
        if (canvasVisivel(w, h)) {
          send({ ok: true, ms: Math.round(performance.now()) });
          return;
        }
        stopWatch = watchCanvas((outcome) => {
          if (outcome.ok) send({ ok: true, ms: Math.round(performance.now()) }, outcome.atrasadaMs);
          else send({ ok: false, etapa: 'canvas' });
        });
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
      stopWatch?.();
    };
  }, [status, send]);

  return { slow: timedOut && status === 'loading' };
}
