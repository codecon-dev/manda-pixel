'use client';

import { useCallback, useEffect, useRef } from 'react';
import { captureLocalBlock, capturePanelClosed, MotivoBloqueioLocal, trackPainelLinkOk } from '../lib/analytics';
import { BuyPanelProgress, usePanelStage, useStageProgress } from './usePanelStage';

/**
 * Medicao do painel de compra: bloqueio local no envio, fechamento sem checkout e
 * maior etapa por abertura (painel_etapa).
 * O fechamento e adiado um tick: no StrictMode o cleanup falso e seguido de nova
 * montagem, que cancela o envio pendente, entao dispara uma vez so por abertura.
 */
export function useBuyPanelTracking(isOpen: boolean, pixels: number, progress: BuyPanelProgress) {
  const checkoutStartedRef = useRef(false);
  const closeSentRef = useRef(false);
  const linkOkSentRef = useRef(false);
  const pendingCloseRef = useRef<number | null>(null);
  const pixelsRef = useRef(pixels);
  const hasImageRef = useRef(progress.hasImage);
  const imageModeRef = useRef(progress.imageMode);
  const { resetStage, advanceStage, sendStage, markSwapPlace } = usePanelStage();

  useEffect(() => {
    pixelsRef.current = pixels;
    hasImageRef.current = progress.hasImage;
    imageModeRef.current = progress.imageMode;
  }, [pixels, progress.hasImage, progress.imageMode]);

  useEffect(() => {
    if (!isOpen) return;
    if (pendingCloseRef.current !== null) {
      window.clearTimeout(pendingCloseRef.current);
      pendingCloseRef.current = null;
    } else {
      checkoutStartedRef.current = false;
      closeSentRef.current = false;
      linkOkSentRef.current = false;
      resetStage();
    }
    return () => {
      pendingCloseRef.current = window.setTimeout(() => {
        pendingCloseRef.current = null;
        if (checkoutStartedRef.current || closeSentRef.current) return;
        closeSentRef.current = true;
        capturePanelClosed({ pixels: pixelsRef.current, comImagem: hasImageRef.current });
        sendStage(pixelsRef.current, undefined, imageModeRef.current);
      }, 0);
    };
  }, [isOpen, resetStage, sendStage]);

  useStageProgress(isOpen, progress, advanceStage);

  /** Checkout iniciado: um painel_etapa 'checkout' por abertura, nenhum no fechamento. */
  const markCheckoutStarted = useCallback(() => {
    if (checkoutStartedRef.current) return;
    checkoutStartedRef.current = true;
    advanceStage('checkout');
    sendStage(pixelsRef.current, 'checkout', imageModeRef.current);
  }, [advanceStage, sendStage]);

  const trackLocalBlock = useCallback((motivo: MotivoBloqueioLocal) => {
    captureLocalBlock({ pixels: pixelsRef.current, motivo });
  }, []);

  /** Link valido: avanca a etapa e manda um painel_link_ok por abertura do painel. */
  const trackLinkOk = useCallback(() => {
    advanceStage('link');
    if (linkOkSentRef.current) return;
    linkOkSentRef.current = true;
    trackPainelLinkOk(pixelsRef.current);
  }, [advanceStage]);

  return { markCheckoutStarted, markSwapPlace, trackLocalBlock, trackLinkOk };
}
