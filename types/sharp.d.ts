// Tipos mínimos do sharp usados em app/lib/upload-validation.ts e app/lib/og-grid-image.ts.
// Mantém o tsc estável mesmo quando o pacote ainda não foi instalado no ambiente.
declare module 'sharp' {
  interface SharpOptions {
    limitInputPixels?: number | boolean;
    failOn?: 'none' | 'truncated' | 'error' | 'warning';
  }
  interface SharpCreateOptions {
    create: { width: number; height: number; channels: 3 | 4; background: string };
  }
  interface SharpMetadata {
    format?: string;
    width?: number;
    height?: number;
  }
  interface SharpResizeOptions {
    fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
    kernel?: 'nearest' | 'cubic' | 'mitchell' | 'lanczos2' | 'lanczos3';
  }
  interface SharpRegion {
    left: number;
    top: number;
    width: number;
    height: number;
  }
  export interface OverlayOptions {
    input: Buffer;
    left: number;
    top: number;
  }
  interface SharpInstance {
    metadata(): Promise<SharpMetadata>;
    png(): SharpInstance;
    resize(width: number, height: number, options?: SharpResizeOptions): SharpInstance;
    extract(region: SharpRegion): SharpInstance;
    composite(images: OverlayOptions[]): SharpInstance;
    toBuffer(): Promise<Buffer>;
  }
  function sharp(input: Buffer | string | SharpCreateOptions, options?: SharpOptions): SharpInstance;
  export default sharp;
}
