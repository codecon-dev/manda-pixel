'use client';

import React, { useEffect, useState, useCallback } from 'react';
import PixelCanvas from './PixelCanvas';
import { GridBlock, GridStats, GridResponse } from '@/app/lib/db';
import type { GridFocus } from '@/types/ads';
import type { GridLoadStatus } from '@/app/lib/grid-ready';
import { useGridReadyTracking } from './useGridReadyTracking';
import OpenInBrowserBar from './OpenInBrowserBar';

const DEFAULT_STATS: GridStats = {
  totalPixels: 1000000,
  soldPixels: 0,
  reservedPixels: 0,
  availablePixels: 1000000,
  occupiedBlocksCount: 0,
};

export default function HomeClient({ focus }: { focus?: GridFocus }) {
  const [blocks, setBlocks] = useState<GridBlock[]>([]);
  const [stats, setStats] = useState<GridStats>(DEFAULT_STATS);
  // So o primeiro fetch muda o status: refetches mantem o valor ja definido.
  const [loadStatus, setLoadStatus] = useState<GridLoadStatus>('loading');
  const settleFirstLoad = useCallback((next: GridLoadStatus) => {
    setLoadStatus((current) => (current === 'loading' ? next : current));
  }, []);
  useGridReadyTracking(loadStatus);

  const fetchGrid = useCallback(async () => {
    try {
      const res = await fetch('/api/grid', { cache: 'no-store' });
      if (!res.ok) {
        settleFirstLoad('error');
        return;
      }
      const data: GridResponse = await res.json();
      if (Array.isArray(data.blocks)) {
        setBlocks(data.blocks);
        settleFirstLoad('ok');
      }
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      settleFirstLoad('error');
      console.error('Falha ao sincronizar grade:', err);
    }
  }, [settleFirstLoad]);

  useEffect(() => {
    fetchGrid();
    const interval = setInterval(fetchGrid, 30000);
    return () => clearInterval(interval);
  }, [fetchGrid]);

  return (
    <main className="relative w-full h-screen-safe overflow-hidden bg-stone-100">
      <PixelCanvas blocks={blocks} stats={stats} onRefresh={fetchGrid} focus={focus} />
      <OpenInBrowserBar />
    </main>
  );
}
