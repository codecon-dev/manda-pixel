import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { CameraView } from '../../types/ads.ts';

interface InitialCameraFitOptions {
  /** false quando a câmera tem dono (foco na URL): o hook não faz nada. */
  active: boolean;
  /** Muda quando os anúncios chegam; refaz a tentativa se ainda não houve enquadramento. */
  fitKey: unknown;
  /** Painel inferior: quando a altura dele muda (boas-vindas, chegada), o enquadramento é refeito. */
  hudRef: RefObject<HTMLElement | null>;
  /** Vira true no primeiro pan, zoom ou clique: dali em diante a câmera é do visitante. */
  userMovedRef: RefObject<boolean>;
  /** Calcula o enquadramento com as medidas atuais; null se ainda não há o que enquadrar. */
  computeFit: () => CameraView | null;
  applyFit: (fit: CameraView) => void;
}

/**
 * Enquadra os anúncios vendidos na abertura e refaz o enquadramento quando o painel inferior muda de altura,
 * só enquanto o visitante não mexeu na câmera. Mede depois do layout (rAF duplo + ResizeObserver).
 */
export function useInitialCameraFit({ active, fitKey, hudRef, userMovedRef, computeFit, applyFit }: InitialCameraFitOptions) {
  const computeRef = useRef(computeFit);
  const applyRef = useRef(applyFit);
  computeRef.current = computeFit;
  applyRef.current = applyFit;
  const appliedRef = useRef(false);
  const lastHudHeightRef = useRef(-1);

  useEffect(() => {
    if (!active) return;
    const run = () => {
      if (userMovedRef.current) return;
      const hudHeight = hudRef.current?.getBoundingClientRect().height ?? 0;
      if (appliedRef.current && hudHeight === lastHudHeightRef.current) return;
      const fit = computeRef.current();
      if (!fit) return;
      appliedRef.current = true;
      lastHudHeightRef.current = hudHeight;
      applyRef.current(fit);
    };

    run();
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(run);
    });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(run);
    if (hudRef.current) observer?.observe(hudRef.current);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      observer?.disconnect();
    };
  }, [active, fitKey, hudRef, userMovedRef]);
}
