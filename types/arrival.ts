/** Retângulo na grade, em px de grade (0..1000). */
export interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** De onde veio uma seleção aberta direto no painel de compra. */
export type SelectOrigin = 'atalho' | 'url' | 'chegada';

/** Miniatura de um lugar: janela da grade com os vizinhos recortados, tudo relativo à janela. */
export interface SpotWindow {
  size: number;
  neighbors: GridRect[];
  spot: GridRect;
}
