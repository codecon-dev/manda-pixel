'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import PixelCanvas from './PixelCanvas';
import { GridBlock, GridStats, GridResponse } from '@/app/lib/db';
import type { GridFocus } from '@/types/ads';
import {
  GRID_FETCH_TIMEOUT_MS,
  GRID_POLL_INTERVAL_MS,
  GRID_RETRY_DELAYS_MS,
  nextGridLoadStatus,
  type GridFetchSource,
  type GridLoadStatus,
} from '@/app/lib/grid-ready';
import { trackGridRetryClick } from '@/app/lib/analytics';
import { useGridReadyTracking } from './useGridReadyTracking';
import OpenInBrowserBar from './OpenInBrowserBar';
import GridLoadError from './GridLoadError';
import GridSlowNotice from './GridSlowNotice';

const DEFAULT_STATS: GridStats = {
  totalPixels: 1000000,
  soldPixels: 0,
  reservedPixels: 0,
  availablePixels: 1000000,
  occupiedBlocksCount: 0,
};

/** Uma tentativa de /api/grid, abortada apos GRID_FETCH_TIMEOUT_MS. Lanca erro em rede, status != 2xx ou corpo invalido. */
async function fetchGridOnce(): Promise<GridResponse> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), GRID_FETCH_TIMEOUT_MS);
  try {
    const res = await fetch('/api/grid', { cache: 'no-store', signal: controller.signal });
    if (!res.ok) throw new Error(`/api/grid respondeu ${res.status}`);
    const data: GridResponse = await res.json();
    if (!Array.isArray(data.blocks)) throw new Error('/api/grid sem blocks');
    return data;
  } finally {
    window.clearTimeout(timer);
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

/** Tenta de novo nas esperas de GRID_RETRY_DELAYS_MS; lanca o ultimo erro se todas falharem. */
async function fetchGridWithRetry(onAttempt: () => void): Promise<GridResponse> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= GRID_RETRY_DELAYS_MS.length; attempt++) {
    if (attempt > 0) await wait(GRID_RETRY_DELAYS_MS[attempt - 1]);
    onAttempt();
    try {
      return await fetchGridOnce();
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

export default function HomeClient({ focus }: { focus?: GridFocus }) {
  const [blocks, setBlocks] = useState<GridBlock[]>([]);
  const [stats, setStats] = useState<GridStats>(DEFAULT_STATS);
  const [loadStatus, setLoadStatus] = useState<GridLoadStatus>('loading');
  const [retrying, setRetrying] = useState(false);
  const mountedRef = useRef(true);
  const attemptsRef = useRef(0);
  const { slow } = useGridReadyTracking(loadStatus, attemptsRef);

  const applyResult = useCallback((outcome: 'ok' | 'error', source: GridFetchSource) => {
    setLoadStatus((current) => nextGridLoadStatus(current, outcome, source));
  }, []);

  const applyData = useCallback((data: GridResponse) => {
    setBlocks(data.blocks);
    if (data.stats) setStats(data.stats);
  }, []);

  /** Carga com retry: primeira carga e botao "Tentar de novo". */
  const loadWithRetry = useCallback(async () => {
    try {
      const data = await fetchGridWithRetry(() => {
        attemptsRef.current += 1;
      });
      if (!mountedRef.current) return;
      applyData(data);
      applyResult('ok', 'initial');
    } catch (err) {
      if (!mountedRef.current) return;
      applyResult('error', 'initial');
      console.error('Falha ao carregar grade apos novas tentativas:', err);
    }
  }, [applyData, applyResult]);

  /** Tentativa unica: polling e refresh pedido pelo canvas. Falha nao muda o status. */
  const fetchGrid = useCallback(async () => {
    try {
      const data = await fetchGridOnce();
      if (!mountedRef.current) return;
      applyData(data);
      applyResult('ok', 'poll');
    } catch (err) {
      console.error('Falha ao sincronizar grade:', err);
    }
  }, [applyData, applyResult]);

  const handleRetry = useCallback(async () => {
    trackGridRetryClick();
    setRetrying(true);
    await loadWithRetry();
    if (mountedRef.current) setRetrying(false);
  }, [loadWithRetry]);

  useEffect(() => {
    mountedRef.current = true;
    loadWithRetry();
    const interval = setInterval(fetchGrid, GRID_POLL_INTERVAL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };
  }, [loadWithRetry, fetchGrid]);

  return (
    <main className="relative w-full h-screen-safe min-h-grid overflow-hidden bg-stone-100">
      <PixelCanvas blocks={blocks} stats={stats} onRefresh={fetchGrid} focus={focus} gridReady={loadStatus === 'ok'} />
      {loadStatus === 'error' && <GridLoadError retrying={retrying} onRetry={handleRetry} />}
      {slow && <GridSlowNotice retrying={retrying} onRetry={handleRetry} />}
      <OpenInBrowserBar />
    </main>
  );
}
