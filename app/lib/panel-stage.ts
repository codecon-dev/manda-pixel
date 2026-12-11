import type { PanelStage } from '../../types/panel-stage.ts';

/** Ordem das etapas do painel: indice maior = etapa mais avancada. */
export const PANEL_STAGES: readonly PanelStage[] = ['abriu', 'imagem', 'titulo', 'link', 'termos', 'checkout'];

/** Etapa inicial de toda abertura do painel. */
export const INITIAL_PANEL_STAGE: PanelStage = 'abriu';

const MS_PER_SECOND = 1000;

const PANEL_EXIT_PREFIX = 'painel_saiu_';
const PANEL_EXIT_UNKNOWN = 'outro';

/** Nome do evento de saida do painel: a etapa vai no nome (so valores de PANEL_STAGES, senao 'outro'). */
export function panelExitEventName(etapa: string): string {
  const known = (PANEL_STAGES as readonly string[]).includes(etapa);
  return `${PANEL_EXIT_PREFIX}${known ? etapa : PANEL_EXIT_UNKNOWN}`;
}

/** Maior etapa entre a atual e a nova: nunca regride. */
export function maiorEtapa(atual: PanelStage, nova: PanelStage): PanelStage {
  return PANEL_STAGES.indexOf(nova) > PANEL_STAGES.indexOf(atual) ? nova : atual;
}

/** Segundos inteiros entre a abertura e agora (nunca negativo). */
export function segundosAberto(openedAtMs: number, nowMs: number): number {
  return Math.max(0, Math.floor((nowMs - openedAtMs) / MS_PER_SECOND));
}
