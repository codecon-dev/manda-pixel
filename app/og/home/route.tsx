import { ImageResponse } from 'next/og';
import { getGridState } from '@/app/lib/db';
import type { GridBlock } from '@/app/lib/db';
import { EXPERIMENT_DAYS, EXPERIMENT_START, TOTAL_PIXELS } from '@/app/lib/constants';
import { experimentStatus, formatPixels } from '@/app/lib/experiment';
import { renderOgGridCrop } from '@/app/lib/og-grid-image';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SIZE = { width: 1200, height: 630 };
const BRAND_PURPLE = '#6A3378';
const BRAND_YELLOW = '#FCD953';
const TEXT_LIGHT = '#FFFFFF';
const PADDING = 35;
const COLUMN_GAP = 48;
const CROP_SIDE = 560;
const BAR_HEIGHT = 28;
const SCORE_FONT_WIDE = 56;
const SCORE_FONT_NARROW = 40;
const BAR_MIN_FILL = 8;
const TEXT_COLUMN_WITH_GRID = SIZE.width - 2 * PADDING - CROP_SIDE - COLUMN_GAP;
const TEXT_COLUMN_FULL = SIZE.width - 2 * PADDING;
// chave minúscula: o ImageResponse define 'cache-control' (1 ano, imutável) e só o mesmo nome sobrescreve
const CACHE_HEADERS = { 'cache-control': 'public, max-age=300' };

type GridSnapshot = { soldPixels: number; blocks: GridBlock[] };

/** Uma entrada: o recorte só muda quando muda o total vendido (que também versiona a URL). */
let cropCache: { soldPixels: number; dataUrl: string } | null = null;

function readGrid(): GridSnapshot | null {
  try {
    const state = getGridState();
    return { soldPixels: state.stats.soldPixels, blocks: state.blocks };
  } catch (err) {
    console.error('[og/home] placar indisponível, imagem sai sem número', err);
    return null;
  }
}

async function gridDataUrl(grid: GridSnapshot): Promise<string | null> {
  if (cropCache?.soldPixels === grid.soldPixels) return cropCache.dataUrl;
  try {
    const png = await renderOgGridCrop(grid.blocks, CROP_SIDE);
    cropCache = { soldPixels: grid.soldPixels, dataUrl: `data:image/png;base64,${png.toString('base64')}` };
    return cropCache.dataUrl;
  } catch (err) {
    console.error('[og/home] recorte da grade falhou, imagem sai só com texto', { soldPixels: grid.soldPixels, err });
    return null;
  }
}

function footerText(now: Date): string {
  const status = experimentStatus(now);
  if (!status.started) {
    const [year, month, day] = EXPERIMENT_START.split('-');
    return `O experimento começa em ${day}/${month}/${year}`;
  }
  if (status.ended) return 'Experimento encerrado';
  return `Dia ${status.day} de ${EXPERIMENT_DAYS}`;
}

function Scoreboard({ soldPixels, width }: { soldPixels: number; width: number }) {
  const fontSize = width < TEXT_COLUMN_FULL ? SCORE_FONT_NARROW : SCORE_FONT_WIDE;
  const ratio = Math.min(1, Math.max(0, soldPixels / TOTAL_PIXELS));
  const fill = Math.max(BAR_MIN_FILL, Math.round(width * ratio));
  const label = soldPixels === 1 ? 'pixel vendido' : 'pixels vendidos';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', fontSize, fontWeight: 800, color: TEXT_LIGHT }}>
        {`${formatPixels(soldPixels)} ${label}`}
      </div>
      <div style={{ display: 'flex', width, height: BAR_HEIGHT, background: 'rgba(255,255,255,0.2)' }}>
        <div style={{ display: 'flex', width: fill, height: BAR_HEIGHT, background: BRAND_YELLOW }} />
      </div>
    </div>
  );
}

function TextColumn({ soldPixels, width }: { soldPixels: number | null; width: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width, height: '100%' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', fontSize: 80, fontWeight: 800, color: BRAND_YELLOW }}>Manda Pixel</div>
        <div style={{ display: 'flex', fontSize: 36 }}>R$ 1 por pixel, pra sempre</div>
      </div>
      {soldPixels !== null && <Scoreboard soldPixels={soldPixels} width={width} />}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 28 }}>
        <div style={{ display: 'flex' }}>{footerText(new Date())}</div>
        <div style={{ display: 'flex', color: BRAND_YELLOW }}>mandapixel.com.br</div>
      </div>
    </div>
  );
}

export async function GET(): Promise<Response> {
  const grid = readGrid();
  const crop = grid ? await gridDataUrl(grid) : null;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: COLUMN_GAP,
          padding: PADDING, background: BRAND_PURPLE, color: TEXT_LIGHT,
        }}
      >
        {crop && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={crop} width={CROP_SIDE} height={CROP_SIDE} alt="" style={{ display: 'flex' }} />
        )}
        <TextColumn
          soldPixels={grid?.soldPixels ?? null}
          width={crop ? TEXT_COLUMN_WITH_GRID : TEXT_COLUMN_FULL}
        />
      </div>
    ),
    { ...SIZE, headers: CACHE_HEADERS }
  );
}
