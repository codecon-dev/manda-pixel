/** Familia do navegador para diagnostico. Nunca o UA completo. */
export type BrowserFamily = 'instagram' | 'facebook' | 'outro';

/** Resultado da checagem do canvas apos a grade carregar. */
export type CanvasDecision = 'pronta' | 'esperar' | 'falhou';

/** Relogio que so conta tempo com a aba visivel. */
export interface VisibleClock {
  readonly accumulatedMs: number;
  readonly runningSince: number | null;
}

/** Propriedades de diagnostico em grade_pronta e grade_falhou_*. Sem dado pessoal. */
export interface GridReadyDiag {
  canvas_w: number;
  canvas_h: number;
  main_h: number;
  inner_w: number;
  inner_h: number;
  dpr: number;
  visivel: string;
  inapp: boolean;
  familia: BrowserFamily;
  tentativas: number;
  ms_desde_mount: number;
  atrasada_ms?: number;
}
