/** Categoria do erro_js: vira sufixo do nome do evento (a tool de metricas so mostra nome e contagem). */
export type ErroJsCategoria = 'rejeicao' | 'chunk' | 'resize' | 'terceiro' | 'outro';

/** Pathname dos scripts do proprio site (bundle do Next). */
const OWN_SCRIPT_PREFIX = '/_next/';
const CHUNK_MARKERS: readonly string[] = ['chunk', 'Loading'];
const RESIZE_MARKER = 'ResizeObserver';

export interface ErroJsCategoriaInput {
  msg: string;
  src: string;
  tipo: 'error' | 'rejection';
}

/** Classifica o erro na ordem: rejeicao, chunk, resize, terceiro (src fora de /_next/), outro. */
export function erroJsCategoria(input: ErroJsCategoriaInput): ErroJsCategoria {
  if (input.tipo === 'rejection') return 'rejeicao';
  if (CHUNK_MARKERS.some((marker) => input.msg.includes(marker))) return 'chunk';
  if (input.msg.includes(RESIZE_MARKER)) return 'resize';
  if (!input.src.startsWith(OWN_SCRIPT_PREFIX)) return 'terceiro';
  return 'outro';
}

/** Nome do segundo evento de erro: erro_js_<categoria>. */
export function erroJsEventName(categoria: ErroJsCategoria): string {
  return `erro_js_${categoria}`;
}
