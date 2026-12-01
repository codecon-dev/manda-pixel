import { isInAppBrowser } from './analytics.ts';

/** Chave do sessionStorage: barra fechada nesta sessao. */
export const INAPP_DISMISS_KEY = 'mp_inapp_barra_fechada';
/** Query que forca a barra fora do app (teste e revisao visual). */
export const INAPP_FORCE_PARAM = 'forcar_inapp';
/** Quanto tempo o botao mostra "Copiado!". */
export const INAPP_COPIED_FEEDBACK_MS = 4000;

const ANDROID_UA = /Android/i;
const CHROME_PACKAGE = 'com.android.chrome';

export function isAndroid(ua: string): boolean {
  return ANDROID_UA.test(ua);
}

/** intent:// que abre a mesma URL (path, query e hash) no Chrome; sem Chrome, cai no fallback. */
export function buildAndroidIntentUrl(href: string): string {
  const url = new URL(href);
  const scheme = url.protocol.replace(':', '');
  const target = `${url.host}${url.pathname}${url.search}${url.hash}`;
  const fallback = encodeURIComponent(href);
  return `intent://${target}#Intent;scheme=${scheme};package=${CHROME_PACKAGE};S.browser_fallback_url=${fallback};end`;
}

/** Barra aparece no navegador embutido (ou com ?forcar_inapp=1), desde que nao tenha sido fechada. */
export function shouldShowInAppBar(ua: string, search: string, dismissed: boolean): boolean {
  if (dismissed) return false;
  const forced = new URLSearchParams(search).get(INAPP_FORCE_PARAM) === '1';
  return forced || isInAppBrowser(ua);
}
