/** Motivo de falha ao preparar a imagem do anúncio no navegador. */
export type ImagePrepMotivo = 'formato' | 'leitura' | 'tamanho';

export interface PreparedImage {
  file: File;
  /** true quando o arquivo foi redesenhado e recomprimido. */
  comprimida: boolean;
}

export interface TargetSize {
  width: number;
  height: number;
}
