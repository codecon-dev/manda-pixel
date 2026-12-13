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

/** Seletor do canvas da grade (atributo no <canvas> do PixelCanvas). */
export const GRID_CANVAS_SELECTOR = 'canvas[data-grid-canvas]';

function withInApp(names: string[], inApp: boolean): string[] {
  return inApp ? names.flatMap((name) => [name, `${name}_inapp`]) : names;
}

function envSuffix(inApp: boolean): string {
  return inApp ? '_inapp' : '_web';
}

/**
 * Nome do evento por etapa: grade_falhou_<etapa>_<inapp|web>, mais _vp0 em canvas quando a viewport
 * estava zerada. A tool de metricas so mostra o nome, por isso o contexto vai nele.
 */
export function gridFailEventName(etapa: GridFailStage, inApp: boolean, vp0: boolean): string {
  const vp = etapa === 'canvas' && vp0 ? '_vp0' : '';
  return `grade_falhou_${etapa}${envSuffix(inApp)}${vp}`;
}

/**
 * Nomes dos eventos a disparar. grade_falhou (e grade_falhou_inapp) seguem como agregado para manter a serie;
 * a etapa sai so com sufixo de ambiente (gridFailEventName).
 */
export function gridReadyEventNames(result: GridReadyResult, inApp: boolean, vp0 = false): string[] {
  if (result.ok) return withInApp(['grade_pronta'], inApp);
  return [...withInApp(['grade_falhou'], inApp), gridFailEventName(result.etapa, inApp, vp0)];
}

/** Grade carregou depois de o visitante ter visto erro ou demora: grade_recuperada_<inapp|web>. */
export function gridRecoveredEventNames(inApp: boolean): string[] {
  return [`${GRID_RECOVERED_EVENT}${envSuffix(inApp)}`];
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
