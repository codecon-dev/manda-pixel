export interface FitTextInput {
  text: string;
  width: number;
  height: number;
  /** Largura em px do texto `s` com a fonte de `fontPx` px. */
  measure: (s: string, fontPx: number) => number;
}

export interface FitTextResult {
  lines: string[];
  fontPx: number;
  /** Altura de cada linha, em px. */
  lineHeightPx: number;
}

/** Como o anúncio ganha imagem: arquivo enviado ou texto desenhado no navegador. */
export type AdImageMode = 'enviar' | 'texto';

/** Valor de image_mode nos eventos de medição. */
export type ImageModeProp = 'texto' | 'arquivo';
