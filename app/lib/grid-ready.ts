// Medicao de "grade pronta": funcoes puras, sem window/document.

/** Status do primeiro carregamento de /api/grid na home. */
export type GridLoadStatus = 'loading' | 'ok' | 'error';

export type GridReadyResult = { ok: true; ms: number } | { ok: false; etapa: 'dados' | 'canvas' | 'tempo' };

/** Sem evento ate aqui desde o mount: conta como falha por tempo. */
export const GRID_READY_TIMEOUT_MS = 15000;

/** Nomes dos eventos a disparar. A tool de metricas so mostra nome e contagem, por isso o sufixo _inapp. */
export function gridReadyEventNames(result: GridReadyResult, inApp: boolean): string[] {
  const base = result.ok ? 'grade_pronta' : 'grade_falhou';
  return inApp ? [base, `${base}_inapp`] : [base];
}

/** Canvas com area na tela. */
export function canvasVisivel(width: number, height: number): boolean {
  return width > 0 && height > 0;
}
