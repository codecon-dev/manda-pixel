'use client';

import { useCallback, useEffect, useRef } from 'react';
import { capturePanelStage } from '../lib/analytics';
import { INITIAL_PANEL_STAGE, maiorEtapa, segundosAberto } from '../lib/panel-stage';
import type { ImageModeProp } from '../../types/ad-text-image.ts';
import type { PanelEndReason, PanelStage } from '../../types/panel-stage';

/** Etapas do formulario que o BuyPanel ja calcula (sem duplicar estado aqui). */
export interface BuyPanelProgress {
  hasImage: boolean;
  titleOk: boolean;
  termsOk: boolean;
  imageMode?: ImageModeProp;
}

/**
 * Maior etapa alcancada numa abertura do painel (evento painel_etapa).
 * Quem decide quando reiniciar e enviar e o useBuyPanelTracking.
 */
export function usePanelStage() {
  const stageRef = useRef<PanelStage>(INITIAL_PANEL_STAGE);
  const openedAtRef = useRef(0);
  const endReasonRef = useRef<PanelEndReason>('fechar');

  /** Nova abertura: volta a 'abriu', marca o instante e o motivo padrao. */
  const resetStage = useCallback(() => {
    stageRef.current = INITIAL_PANEL_STAGE;
    openedAtRef.current = Date.now();
    endReasonRef.current = 'fechar';
  }, []);

  const advanceStage = useCallback((stage: PanelStage) => {
    stageRef.current = maiorEtapa(stageRef.current, stage);
  }, []);

  /** Envia painel_etapa (com image_mode, se informado); sem motivo, usa o registrado (fechar ou trocar_lugar). */
  const sendStage = useCallback((pixels: number, motivo?: PanelEndReason, imageMode?: ImageModeProp) => {
    capturePanelStage({
      etapa: stageRef.current,
      pixels,
      segundosAberto: segundosAberto(openedAtRef.current, Date.now()),
      motivo: motivo ?? endReasonRef.current,
      imageMode,
    });
  }, []);

  /** Chamar antes de onClose no botao "Trocar lugar". */
  const markSwapPlace = useCallback(() => {
    endReasonRef.current = 'trocar_lugar';
  }, []);

  return { resetStage, advanceStage, sendStage, markSwapPlace };
}

/**
 * Avanca a etapa com o que o formulario ja tem. Chamar DEPOIS do efeito de abertura,
 * para que num reabrir com dados preenchidos o avanco venha apos o reinicio.
 */
export function useStageProgress(
  isOpen: boolean,
  progress: BuyPanelProgress,
  advanceStage: (stage: PanelStage) => void,
) {
  const { hasImage, titleOk, termsOk } = progress;
  useEffect(() => {
    if (!isOpen) return;
    if (hasImage) advanceStage('imagem');
    if (titleOk) advanceStage('titulo');
    if (termsOk) advanceStage('termos');
  }, [isOpen, hasImage, titleOk, termsOk, advanceStage]);
}
