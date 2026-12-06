// Medicao de "grade pronta": funcoes puras, sem window/document.

/** Status do primeiro carregamento de /api/grid na home. */
export type GridLoadStatus = 'loading' | 'ok' | 'error';

export type GridFailStage = 'dados' | 'canvas' | 'tempo';

export type GridReadyResult = { ok: true; ms: number } | { ok: false; etapa: GridFailStage };

/** De onde veio o resultado do fetch: carga com retry (inicial ou botao) ou polling/refresh de tentativa unica. */
export type GridFetchSource = 'initial' | 'poll';

/** Sem evento ate aqui desde o mount: conta como falha por tempo. */
export const GRID_READY_TIMEOUT_MS = 15000;

/** Espera antes de cada nova tentativa da carga inicial (2 retries, 3 tentativas no total). */
export const GRID_RETRY_DELAYS_MS: readonly number[] = [1500, 4000];

/** Tempo maximo de uma tentativa de fetch antes de abortar. */
export const GRID_FETCH_TIMEOUT_MS = 10000;

/** Intervalo do polling da grade. */
export const GRID_POLL_INTERVAL_MS = 30000;

export const GRID_RECOVERED_EVENT = 'grade_recuperada';
export const GRID_RETRY_CLICK_EVENT = 'grade_retry_clicado';

function withInApp(names: string[], inApp: boolean): string[] {
  return inApp ? names.flatMap((name) => [name, `${name}_inapp`]) : names;
}

/**
 * Nomes dos eventos a disparar. A tool de metricas so mostra nome e contagem, por isso a etapa
 * e o sufixo _inapp vao no nome. grade_falhou (sem etapa) segue para manter a serie.
 */
export function gridReadyEventNames(result: GridReadyResult, inApp: boolean): string[] {
  const names = result.ok ? ['grade_pronta'] : ['grade_falhou', `grade_falhou_${result.etapa}`];
  return withInApp(names, inApp);
}

/** Grade carregou depois de o visitante ter visto erro ou demora. */
export function gridRecoveredEventNames(inApp: boolean): string[] {
  return withInApp([GRID_RECOVERED_EVENT], inApp);
}

/**
 * Proximo status apos um fetch. Sucesso sempre leva a 'ok' (inclusive saindo de 'error').
 * Falha de polling nunca muda o status; falha da carga com retry so vira 'error' se ainda nao estava 'ok'.
 */
export function nextGridLoadStatus(
  current: GridLoadStatus,
  outcome: 'ok' | 'error',
  source: GridFetchSource,
): GridLoadStatus {
  if (outcome === 'ok') return 'ok';
  if (source === 'poll' || current === 'ok') return current;
  return 'error';
}

/** Canvas com area na tela. */
export function canvasVisivel(width: number, height: number): boolean {
  return width > 0 && height > 0;
}
