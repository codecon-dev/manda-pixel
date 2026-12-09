// Medicao de "grade pronta": funcoes puras, sem window/document.
import type { BrowserFamily, CanvasDecision, VisibleClock } from '../../types/grid-ready.ts';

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

/** Tempo visivel que o canvas tem para ganhar tamanho antes de contar como falha. */
export const CANVAS_SETTLE_TIMEOUT_MS = 3000;

/** Espera apos o resize sintetico antes da checagem final do canvas. */
export const CANVAS_RELAYOUT_RECHECK_MS = 500;

/** Aba oculta adia; canvas com area e pronta; sem area so falha depois de CANVAS_SETTLE_TIMEOUT_MS visiveis. */
export function decidirResultadoCanvas(
  width: number,
  height: number,
  elapsedMs: number,
  hidden: boolean,
): CanvasDecision {
  if (hidden) return 'esperar';
  if (canvasVisivel(width, height)) return 'pronta';
  return elapsedMs > CANVAS_SETTLE_TIMEOUT_MS ? 'falhou' : 'esperar';
}

export function startVisibleClock(now: number, hidden: boolean): VisibleClock {
  return { accumulatedMs: 0, runningSince: hidden ? null : now };
}

export function pauseVisibleClock(clock: VisibleClock, now: number): VisibleClock {
  if (clock.runningSince === null) return clock;
  return { accumulatedMs: clock.accumulatedMs + (now - clock.runningSince), runningSince: null };
}

export function resumeVisibleClock(clock: VisibleClock, now: number): VisibleClock {
  if (clock.runningSince !== null) return clock;
  return { accumulatedMs: clock.accumulatedMs, runningSince: now };
}

export function visibleElapsedMs(clock: VisibleClock, now: number): number {
  const running = clock.runningSince === null ? 0 : now - clock.runningSince;
  return clock.accumulatedMs + running;
}

/** Quanto falta de tempo visivel ate o limite (0 se ja passou). */
export function remainingVisibleMs(clock: VisibleClock, now: number, limitMs: number): number {
  return Math.max(0, limitMs - visibleElapsedMs(clock, now));
}

/** So a familia do navegador embutido; o UA completo nunca sai daqui. */
export function browserFamily(ua: string): BrowserFamily {
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'facebook';
  return 'outro';
}
