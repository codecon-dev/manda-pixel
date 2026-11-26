'use client';

import { useEffect } from 'react';
import { installErrorTracking, registerAttribution, registerInApp } from '@/app/lib/analytics';

/** Montado uma vez no layout: super propriedades in_app e origem (ref/utm) e captura de erro_js. */
export default function AnalyticsBoot() {
  useEffect(() => {
    registerInApp(navigator.userAgent);
    registerAttribution(window.location.search);
    return installErrorTracking();
  }, []);
  return null;
}
