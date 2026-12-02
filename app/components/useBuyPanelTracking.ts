'use client';

import { useCallback, useEffect, useRef } from 'react';
import { captureLocalBlock, capturePanelClosed, MotivoBloqueioLocal, trackPainelLinkOk } from '../lib/analytics';

/**
 * Medicao do painel de compra: bloqueio local no envio e fechamento sem checkout.
 * O fechamento e adiado um tick: no StrictMode o cleanup falso e seguido de nova
 * montagem, que cancela o envio pendente, entao dispara uma vez so por abertura.
 */
export function useBuyPanelTracking(isOpen: boolean, pixels: number, hasImage: boolean) {
  const checkoutStartedRef = useRef(false);
  const closeSentRef = useRef(false);
  const linkOkSentRef = useRef(false);
  const pendingCloseRef = useRef<number | null>(null);
  const pixelsRef = useRef(pixels);
  const hasImageRef = useRef(hasImage);

  useEffect(() => {
    pixelsRef.current = pixels;
    hasImageRef.current = hasImage;
  }, [pixels, hasImage]);

  useEffect(() => {
    if (!isOpen) return;
    if (pendingCloseRef.current !== null) {
      window.clearTimeout(pendingCloseRef.current);
      pendingCloseRef.current = null;
    } else {
      checkoutStartedRef.current = false;
      closeSentRef.current = false;
      linkOkSentRef.current = false;
    }
    return () => {
      pendingCloseRef.current = window.setTimeout(() => {
        pendingCloseRef.current = null;
        if (checkoutStartedRef.current || closeSentRef.current) return;
        closeSentRef.current = true;
        capturePanelClosed({ pixels: pixelsRef.current, comImagem: hasImageRef.current });
      }, 0);
    };
  }, [isOpen]);

  const markCheckoutStarted = useCallback(() => {
    checkoutStartedRef.current = true;
  }, []);

  const trackLocalBlock = useCallback((motivo: MotivoBloqueioLocal) => {
    captureLocalBlock({ pixels: pixelsRef.current, motivo });
  }, []);

  /** Link valido: um painel_link_ok por abertura do painel. */
  const trackLinkOk = useCallback(() => {
    if (linkOkSentRef.current) return;
    linkOkSentRef.current = true;
    trackPainelLinkOk(pixelsRef.current);
  }, []);

  return { markCheckoutStarted, trackLocalBlock, trackLinkOk };
}
