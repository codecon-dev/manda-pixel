'use client';

// PostHog Analytics Client Helper

import { MAX_ORDER_PIXELS } from './order-limits.ts';
import type { ImagePrepMotivo } from '../../types/image-prep.ts';
import type { ImageModeProp } from '../../types/ad-text-image.ts';
import type { PainelEtapaProps } from '../../types/panel-stage.ts';
import type { ShareKitChannel, ShareOrigin } from '../../types/share.ts';
import type { GridReadyDiag } from '../../types/grid-ready.ts';
import { panelExitEventName } from './panel-stage.ts';
import { erroJsCategoria, erroJsEventName } from './erro-categoria.ts';
import {
  GRID_RETRY_CLICK_EVENT,
  gridReadyEventNames,
  gridRecoveredEventNames,
  type GridReadyResult,
} from './grid-ready.ts';

declare global {
  interface Window {
    posthog?: {
      capture: (eventName: string, properties?: Record<string, unknown>) => void;
      register?: (properties: Record<string, unknown>) => void;
    };
  }
}

export interface BlocoSelecionadoProps {
  pixels: number;
  x: number;
  y: number;
  /** grade: escolheu na grade e tocou Continuar. atalho: 1 toque em Escolher espaco / Comprar pixels.
   * url: link com ?bloco=. chegada: opcao do cartao de chegada. */
  origem: 'grade' | 'atalho' | 'url' | 'chegada';
}

export interface CheckoutIniciadoProps {
  orderId: string;
  pixels: number;
  value: number;
  imageMode?: ImageModeProp;
}

/** Status do pedido lido no retorno do checkout. */
export type CheckoutRetornoResultado = 'sucesso' | 'pendente' | 'expirado' | 'estornado';

export interface CheckoutRetornoProps {
  orderId: string;
  resultado: CheckoutRetornoResultado;
}

export interface AnuncioPublicadoProps {
  orderId: string;
  pixels: number;
}

export function captureSafe(eventName: string, properties: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.posthog && typeof window.posthog.capture === 'function') {
      window.posthog.capture(eventName, properties);
    }
  } catch {
    // Analytics nunca deve quebrar o fluxo da aplicação
  }
}

export function trackBlocoSelecionado(props: BlocoSelecionadoProps): void {
  captureSafe('bloco_selecionado', {
    pixels: props.pixels,
    x: props.x,
    y: props.y,
    origem: props.origem,
  });
}

export function trackCheckoutIniciado(props: CheckoutIniciadoProps): void {
  captureSafe('checkout_iniciado', {
    orderId: props.orderId,
    pixels: props.pixels,
    value: props.value,
    ...(props.imageMode ? { image_mode: props.imageMode } : {}),
  });
}

/** Falha ao criar o pedido: so status HTTP (ou 'rede') e pixels, nada do anuncio. */
export interface CheckoutErroProps {
  status: number | 'rede';
  pixels: number;
}

export type MotivoErro =
  | 'rede'
  | 'limite_taxa'
  | 'area_ocupada'
  | 'teto_pedido'
  | 'recusado'
  | 'servidor'
  | 'gateway'
  | 'outro';

const HTTP_BAD_REQUEST = 400;
const HTTP_CONFLICT = 409;
const HTTP_TOO_MANY_REQUESTS = 429;
const HTTP_INTERNAL_ERROR = 500;
const HTTP_GATEWAY_STATUSES: readonly number[] = [502, 503, 504];

/** Motivo legivel do erro de checkout, para virar sufixo do nome do evento. */
export function motivoDoErro(status: number | 'rede', pixels: number): MotivoErro {
  if (status === 'rede') return 'rede';
  if (status === HTTP_TOO_MANY_REQUESTS) return 'limite_taxa';
  if (status === HTTP_CONFLICT) return 'area_ocupada';
  if (status === HTTP_BAD_REQUEST) return pixels > MAX_ORDER_PIXELS ? 'teto_pedido' : 'recusado';
  if (status === HTTP_INTERNAL_ERROR) return 'servidor';
  if (HTTP_GATEWAY_STATUSES.includes(status)) return 'gateway';
  return 'outro';
}

export function captureCheckoutError(props: CheckoutErroProps): void {
  const motivo = motivoDoErro(props.status, props.pixels);
  captureSafe('checkout_erro', {
    status: props.status,
    pixels: props.pixels,
    motivo,
  });
  captureSafe(`checkout_erro_${motivo}`, {
    status: props.status,
    pixels: props.pixels,
  });
}

/** Primeiro problema que barrou o envio no navegador; vira sufixo do nome do evento. */
export type MotivoBloqueioLocal = 'sem_imagem' | 'titulo' | 'link' | 'termos' | 'proibido';

/** Validacao no navegador barrou o envio: so pixels e o motivo, nada do anuncio. */
export function captureLocalBlock(props: { pixels: number; motivo: MotivoBloqueioLocal }): void {
  const motivoLegado = props.motivo === 'sem_imagem' ? 'sem_imagem' : 'moderacao';
  captureSafe('checkout_bloqueado_local', { pixels: props.pixels, motivo: motivoLegado });
  captureSafe(`checkout_bloqueado_${props.motivo}`, { pixels: props.pixels });
}

/** Painel de compra fechado sem checkout_iniciado. */
export function capturePanelClosed(props: { pixels: number; comImagem: boolean }): void {
  const eventName = props.comImagem ? 'painel_fechado_com_imagem' : 'painel_fechado_sem_imagem';
  captureSafe(eventName, { pixels: props.pixels });
}

/** Fim de uma abertura do painel: maior etapa alcancada, tempo aberto e motivo. */
export function capturePanelStage(props: PainelEtapaProps): void {
  const eventProps = {
    etapa: props.etapa,
    pixels: props.pixels,
    segundos_aberto: props.segundosAberto,
    motivo: props.motivo,
    ...(props.imageMode ? { image_mode: props.imageMode } : {}),
  };
  captureSafe('painel_etapa', eventProps);
  captureSafe(panelExitEventName(props.etapa), { ...eventProps });
}

/** Nome do evento carrega o motivo: a tool de métricas só mostra nome e contagem. */
const IMAGEM_ERRO_EVENTO: Record<ImagePrepMotivo, string> = {
  formato: 'imagem_erro_formato',
  leitura: 'imagem_erro_leitura',
  tamanho: 'imagem_erro_tamanho',
};

/** Imagem enviada e comprimida no navegador. Só pixels do bloco, nada do arquivo. */
export function trackImagemPreparada(props: { pixels: number }): void {
  captureSafe('imagem_comprimida', { pixels: props.pixels });
}

/** Escolheu "Criar com texto" no painel de compra. */
export function trackImagemModoTexto(pixels: number): void {
  captureSafe('imagem_modo_texto', { pixels });
}

/** Primeira imagem criada com texto numa abertura do painel (quem chama manda uma vez só). */
export function trackImagemTextoGerada(pixels: number): void {
  captureSafe('imagem_texto_gerada', { pixels });
}

export function trackImagemErro(props: { pixels: number; motivo: ImagePrepMotivo }): void {
  captureSafe(IMAGEM_ERRO_EVENTO[props.motivo], { pixels: props.pixels });
}

/** Etapas do painel de compra: o nome do evento diz a etapa, so pixels nas props. */
export function trackPainelImagemArquivo(pixels: number): void {
  captureSafe('painel_imagem_arquivo', { pixels });
}

export function trackPainelLinkOk(pixels: number): void {
  captureSafe('painel_link_ok', { pixels });
}

export function trackCheckoutRetorno(props: CheckoutRetornoProps): void {
  captureSafe('checkout_retorno', {
    orderId: props.orderId,
    resultado: props.resultado,
  });
}

export function trackSharePosicao(props: { x: number; y: number }): void {
  captureSafe('share_click', { tipo: 'posicao', x: props.x, y: props.y });
}

/** Kit de divulgacao: o canal vai no nome do evento (compartilhar_x, _linkedin, _whatsapp, _copiar). */
export function trackCompartilhar(canal: ShareKitChannel, origem: ShareOrigin = 'obrigado'): void {
  captureSafe(`compartilhar_${canal}`, { origem });
}

/** Pagina /previa: so acao, posicao e lado do quadrado (nada da imagem). */
export function trackPreviewLogo(
  acao: 'upload' | 'download' | 'share' | 'comprar',
  props: { x: number; y: number; tamanho: number },
): void {
  captureSafe('preview_logo', { acao, x: props.x, y: props.y, tamanho: props.tamanho });
}

const IN_APP_UA = /FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly/i;

/** Navegador embutido de app (Instagram, Facebook, Line, TikTok). */
export function isInAppBrowser(ua: string): boolean {
  return IN_APP_UA.test(ua);
}

/** Barra "abrir no navegador" (so in-app): um evento por acao, o nome carrega a acao. */
export function trackInAppBarVista(): void {
  captureSafe('inapp_barra_vista', {});
}

export function trackInAppBarAbrir(): void {
  captureSafe('inapp_barra_abrir', {});
}

export function trackInAppBarCopiar(): void {
  captureSafe('inapp_barra_copiar', {});
}

export function trackInAppBarFechada(): void {
  captureSafe('inapp_barra_fechada', {});
}

/** Cartao de chegada (trafego in-app/Meta): visto, escolheu a opcao indice (0..2), fechou sem escolher. */
export function trackChegadaVista(): void {
  captureSafe('chegada_vista', {});
}

export function trackChegadaEscolheu(indice: number): void {
  captureSafe('chegada_escolheu', { indice });
}

export function trackChegadaFechou(): void {
  captureSafe('chegada_fechou', {});
}

export const ARRIVAL_CTA_EVENT = 'chegada_cta';

/** Cartao de chegada: clique no botao principal "Escolher espaço". */
export function trackChegadaCta(): void {
  captureSafe(ARRIVAL_CTA_EVENT, {});
}

export const WELCOME_CTA_EVENT = 'boas_vindas_cta';
export const WELCOME_DISMISS_EVENT = 'boas_vindas_fechou';
const welcomeEventsSent = new Set<string>();

function captureOncePerLoad(eventName: string, properties: Record<string, unknown>): void {
  if (welcomeEventsSent.has(eventName)) return;
  welcomeEventsSent.add(eventName);
  captureSafe(eventName, properties);
}

/** Card de boas-vindas: clique em "Escolher espaço" (no máximo 1 por carga). */
export function trackBoasVindasCta(compact: boolean): void {
  captureOncePerLoad(WELCOME_CTA_EVENT, { compacto: compact });
}

/** Card de boas-vindas: clique no ✕ (no máximo 1 por carga). */
export function trackBoasVindasFechou(compact: boolean): void {
  captureOncePerLoad(WELCOME_DISMISS_EVENT, { compacto: compact });
}

/** Link ?bloco= apontou para area ja ocupada: painel nao abre. */
export function trackBlocoUrlOcupado(props: { x: number; y: number; w: number; h: number }): void {
  captureSafe('bloco_url_ocupado', props);
}

/** Super propriedade in_app: vai em todo evento seguinte, inclusive pageview. */
export function registerInApp(ua: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (window.posthog && typeof window.posthog.register === 'function') {
      window.posthog.register({ in_app: isInAppBrowser(ua) });
    }
  } catch {
    // Analytics nunca deve quebrar o fluxo da aplicação
  }
}

/** Grade carregou (ms desde o inicio da pagina) ou falhou (etapa), com diagnostico de layout. Sem dado pessoal. */
export function trackGridReady(result: GridReadyResult, inApp: boolean, diag: GridReadyDiag): void {
  const base = result.ok ? { ms: result.ms, in_app: inApp } : { etapa: result.etapa, in_app: inApp };
  const props = { ...base, ...diag };
  const vp0 = diag.inner_w === 0 || diag.inner_h === 0;
  for (const name of gridReadyEventNames(result, inApp, vp0)) captureSafe(name, props);
}

/** Grade carregou depois de erro ou demora (retry, botao ou polling). */
export function trackGridRecovered(inApp: boolean): void {
  for (const name of gridRecoveredEventNames(inApp)) captureSafe(name, { in_app: inApp });
}

/** Clique em "Tentar de novo" no aviso de falha da grade. */
export function trackGridRetryClick(): void {
  captureSafe(GRID_RETRY_CLICK_EVENT, {});
}

export const ATTRIBUTION_KEYS = ['ref', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content'] as const;
export const ATTRIBUTION_VALUE_MAX = 100;
const ATTRIBUTION_VALUE_RE = /^[A-Za-z0-9._-]+$/;

/** Le ref e utm_* da query. So valores presentes, cortados em ATTRIBUTION_VALUE_MAX e no formato seguro. */
export function parseAttribution(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const result: Record<string, string> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = (params.get(key) ?? '').slice(0, ATTRIBUTION_VALUE_MAX);
    if (value && ATTRIBUTION_VALUE_RE.test(value)) result[key] = value;
  }
  return result;
}

/** Super propriedades de origem (persistentes): sem ref/utm na URL, mantem a ultima registrada. */
export function registerAttribution(search: string): void {
  if (typeof window === 'undefined') return;
  const attribution = parseAttribution(search);
  if (Object.keys(attribution).length === 0) return;
  try {
    if (window.posthog && typeof window.posthog.register === 'function') {
      window.posthog.register(attribution);
    }
  } catch {
    // Analytics nunca deve quebrar o fluxo da aplicação
  }
}

/** Toque/clique na grade: livre=true selecionou area, livre=false caiu em espaco ocupado. */
export function trackAreaTocada(props: { livre: boolean }): void {
  captureSafe('area_tocada', { livre: props.livre });
}

export const ERRO_JS_MSG_MAX = 200;
export const ERRO_JS_MAX_POR_CARGA = 5;

export type ErroJsTipo = 'error' | 'rejection';

export interface ErroJsProps {
  msg: string;
  src: string;
  linha: number;
  tipo: ErroJsTipo;
}

const EMAIL_RE = /[^\s@'"<>]+@[^\s@'"<>]+\.[^\s@'"<>]+/g;
const URL_QUERY_RE = /[?#][^\s'"<>)]*/g;

/** So o pathname do arquivo, sem origem, query ou hash. */
export function errorSourcePath(src: string): string {
  if (!src) return '';
  try {
    return new URL(src, 'http://local').pathname;
  } catch {
    return '';
  }
}

/** Monta as props do erro_js sem e-mail e sem query de URL na mensagem. */
export function buildErroJsProps(msg: string, src: string, linha: number, tipo: ErroJsTipo): ErroJsProps {
  const clean = String(msg)
    .replace(EMAIL_RE, '[email]')
    .replace(URL_QUERY_RE, '')
    .slice(0, ERRO_JS_MSG_MAX);
  return { msg: clean, src: errorSourcePath(src), linha: Number.isFinite(linha) ? linha : 0, tipo };
}

function rejectionMessage(reason: unknown): string {
  if (reason instanceof Error) return reason.message;
  return typeof reason === 'string' ? reason : 'rejection';
}

/** Escuta erros globais (ate ERRO_JS_MAX_POR_CARGA). Devolve a funcao que remove os listeners. */
export function installErrorTracking(): () => void {
  if (typeof window === 'undefined') return () => {};
  let sent = 0;
  const send = (props: ErroJsProps) => {
    if (sent >= ERRO_JS_MAX_POR_CARGA) return;
    sent += 1;
    captureSafe('erro_js', { ...props });
    captureSafe(erroJsEventName(erroJsCategoria(props)), { ...props });
  };
  const onError = (e: ErrorEvent) => send(buildErroJsProps(e.message, e.filename, e.lineno, 'error'));
  const onRejection = (e: PromiseRejectionEvent) =>
    send(buildErroJsProps(rejectionMessage(e.reason), '', 0, 'rejection'));
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
  };
}

export function trackAnuncioPublicado(props: AnuncioPublicadoProps): void {
  captureSafe('anuncio_publicado', {
    orderId: props.orderId,
    pixels: props.pixels,
  });
}
