'use client';

import { useEffect } from 'react';
import { installErrorTracking, registerInApp } from '@/app/lib/analytics';

/** Montado uma vez no layout: super propriedade in_app e captura de erro_js. */
export default function AnalyticsBoot() {
  useEffect(() => {
    registerInApp(navigator.userAgent);
    return installErrorTracking();
  }, []);
  return null;
}
