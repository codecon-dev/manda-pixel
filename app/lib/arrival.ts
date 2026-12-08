import type { GridRect, SpotWindow } from '../../types/arrival.ts';
import { isInAppBrowser, parseAttribution } from './analytics.ts';
import { ARRIVAL_THUMB_WINDOW, GRID_SIDE } from './constants.ts';
import { INAPP_FORCE_PARAM } from './open-in-browser.ts';

/** Chave do sessionStorage: cartão de chegada já mostrado nesta sessão. */
export const ARRIVAL_SEEN_KEY = 'mp_chegada_vista';
/** Evento de janela com detail boolean: cartão de chegada aberto (barra in-app se esconde enquanto true). */
export const ARRIVAL_OPEN_EVENT = 'mp:chegada';
/** Atributo no <html> com o mesmo estado, para quem montar depois do evento. */
export const ARRIVAL_OPEN_ATTR = 'data-chegada-aberta';

const META_REF_PREFIX = 'meta-';

/** Público do cartão: navegador embutido, ref de campanha do Meta ou ?forcar_inapp=1. */
export function isArrivalAudience(ua: string, search: string): boolean {
  if (new URLSearchParams(search).get(INAPP_FORCE_PARAM) === '1') return true;
  if (isInAppBrowser(ua)) return true;
  return (parseAttribution(search).ref ?? '').startsWith(META_REF_PREFIX);
}

/** Cartão aparece uma vez por sessão, só para o público acima. */
export function shouldShowArrival(ua: string, search: string, seen: boolean): boolean {
  return !seen && isArrivalAudience(ua, search);
}

function clip(r: GridRect, ox: number, oy: number, size: number): GridRect | null {
  const x0 = Math.max(r.x, ox);
  const y0 = Math.max(r.y, oy);
  const x1 = Math.min(r.x + r.w, ox + size);
  const y1 = Math.min(r.y + r.h, oy + size);
  if (x1 <= x0 || y1 <= y0) return null;
  return { x: x0 - ox, y: y0 - oy, w: x1 - x0, h: y1 - y0 };
}

/** Janela size x size da grade centrada no lugar (presa à borda), com os blocos vizinhos recortados. */
export function spotWindow(spot: GridRect, blocks: readonly GridRect[], size = ARRIVAL_THUMB_WINDOW): SpotWindow {
  const limit = GRID_SIDE - size;
  const ox = Math.max(0, Math.min(limit, Math.round(spot.x + spot.w / 2 - size / 2)));
  const oy = Math.max(0, Math.min(limit, Math.round(spot.y + spot.h / 2 - size / 2)));
  const neighbors: GridRect[] = [];
  for (const b of blocks) {
    const c = clip(b, ox, oy, size);
    if (c) neighbors.push(c);
  }
  return { size, neighbors, spot: { x: spot.x - ox, y: spot.y - oy, w: spot.w, h: spot.h } };
}
