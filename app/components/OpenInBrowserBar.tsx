'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  INAPP_COPIED_FEEDBACK_MS,
  INAPP_DISMISS_KEY,
  buildAndroidIntentUrl,
  isAndroid,
  shouldShowInAppBar,
} from '../lib/open-in-browser';
import {
  trackInAppBarAbrir,
  trackInAppBarCopiar,
  trackInAppBarFechada,
  trackInAppBarVista,
} from '../lib/analytics';
import { ARRIVAL_OPEN_ATTR, ARRIVAL_OPEN_EVENT } from '../lib/arrival';

type CopyState = 'idle' | 'copied' | 'failed';

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

function readDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(INAPP_DISMISS_KEY) === '1';
  } catch {
    // Webview pode bloquear storage: trata como nao fechada.
    return false;
  }
}

function saveDismissed(): void {
  try {
    window.sessionStorage.setItem(INAPP_DISMISS_KEY, '1');
  } catch {
    // Sem storage a barra so some ate recarregar; nada mais a fazer.
  }
}

/** Copia via textarea temporario (webviews sem Clipboard API). */
function copyWithTextarea(text: string): boolean {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(area);
  }
}

async function copyLink(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithTextarea(text);
  }
}

function useInAppBar() {
  const [visible, setVisible] = useState(false);
  const [android, setAndroid] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [href, setHref] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const ua = navigator.userAgent;
    if (!shouldShowInAppBar(ua, window.location.search, readDismissed())) return;
    setAndroid(isAndroid(ua));
    setHref(window.location.href);
    setVisible(true);
    trackInAppBarVista();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const openInChrome = useCallback(() => {
    trackInAppBarAbrir();
    window.location.href = buildAndroidIntentUrl(window.location.href);
  }, []);

  const copy = useCallback(async () => {
    trackInAppBarCopiar();
    const ok = await copyLink(window.location.href);
    setCopyState(ok ? 'copied' : 'failed');
    if (!ok) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyState('idle'), INAPP_COPIED_FEEDBACK_MS);
  }, []);

  const dismiss = useCallback(() => {
    trackInAppBarFechada();
    saveDismissed();
    setVisible(false);
  }, []);

  return { visible, android, copyState, href, openInChrome, copy, dismiss };
}

/** Cartao de chegada aberto: a barra sai da frente ate ele fechar (nunca os dois disputando a tela). */
function useArrivalOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(document.documentElement.hasAttribute(ARRIVAL_OPEN_ATTR));
    const onChange = (e: Event) => setOpen((e as CustomEvent<boolean>).detail === true);
    window.addEventListener(ARRIVAL_OPEN_EVENT, onChange);
    return () => window.removeEventListener(ARRIVAL_OPEN_EVENT, onChange);
  }, []);
  return open;
}

function actionLabel(android: boolean, copyState: CopyState): string {
  if (android) return 'Abrir no Chrome';
  return copyState === 'copied' ? 'Copiado! Cole no Safari' : 'Copiar link';
}

/** Barra fixa no topo, abaixo do contador (embaixo cobria zoom e Comprar), so no navegador embutido (Instagram/Facebook) ou com ?forcar_inapp=1. */
export default function OpenInBrowserBar() {
  const { visible, android, copyState, href, openInChrome, copy, dismiss } = useInAppBar();
  const arrivalOpen = useArrivalOpen();
  if (!visible || arrivalOpen) return null;

  return (
    <div
      role="region"
      aria-label="Abrir no navegador"
      className="fixed inset-x-3 top-44 z-40 mx-auto max-w-xl rounded-2xl bg-[#6A3378] text-white shadow-lg sm:left-auto sm:right-6 sm:top-36 sm:mx-0 sm:max-w-md"
    >
      <div className="flex items-center gap-2 px-3 py-1.5">
        <p className="min-w-0 flex-1 text-sm leading-snug text-pretty">
          Se algo não responder, abra no navegador.
        </p>
        <button
          type="button"
          onClick={android ? openInChrome : copy}
          className={`shrink-0 min-h-11 min-w-11 rounded-xl bg-[#FCD953] px-3 text-sm font-bold text-[#6A3378] ${FOCUS_RING}`}
          aria-live="polite"
        >
          {actionLabel(android, copyState)}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Fechar aviso"
          className={`shrink-0 size-11 rounded-xl text-2xl leading-none text-white hover:bg-white/10 ${FOCUS_RING}`}
        >
          ×
        </button>
      </div>
      {copyState === 'failed' && (
        <p className="px-3 pb-2 text-sm">
          Copie este link e cole no navegador:{' '}
          <span className="select-all break-all font-semibold text-[#FCD953]">{href}</span>
        </p>
      )}
    </div>
  );
}
