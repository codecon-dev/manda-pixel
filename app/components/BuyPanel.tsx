'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import BuyPanelCrop from './BuyPanelCrop';
import { imageModeProp } from '../lib/ad-text-default.ts';
import type { AdImageMode } from '../../types/ad-text-image.ts';
import { validateAdInput, normalizeLink, ModerationResult } from '../lib/moderation';
import { motivoDoBloqueio } from '../lib/block-reason';
import { trackCheckoutIniciado, captureCheckoutError } from '../lib/analytics';
import { listMissingItems, type MissingItem } from '../lib/buy-missing';
import { exceedsOrderLimit, ORDER_LIMIT_MSG } from '../lib/order-limits';
import { BLOCK_SIZE } from '../lib/constants';
import { useBuyPanelTracking } from './useBuyPanelTracking';

/** Botao de -/+ do tamanho: alvo de toque de 40x40px e simbolo na cor do texto principal. */
const STEP_BUTTON =
  'size-10 shrink-0 flex items-center justify-center rounded-lg bg-white border border-stone-400 text-base font-bold text-stone-900 hover:bg-stone-100 transition disabled:bg-stone-100 disabled:border-stone-300 disabled:text-stone-600 disabled:hover:bg-stone-100 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-purple';

/** Alvo do item "imagem" quando o recorte ja esta aberto (o campo de texto some). */
const IMAGE_SECTION_ID = 'ad-image-section';

export interface BuyPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selection: { x: number; y: number; w: number; h: number };
  onResizeStep: (axis: 'w' | 'h', delta: number) => void;
  onPreviewChange: (dataUrl: string | null) => void;
  onSubmit?: (data: {
    selection: { x: number; y: number; w: number; h: number };
    title: string;
    linkUrl: string;
    imageDataUrl: string;
  }) => void;
}

export default function BuyPanel({
  isOpen,
  onClose,
  selection,
  onResizeStep,
  onPreviewChange,
  onSubmit,
}: BuyPanelProps) {
  const [title, setTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [imageMode, setImageMode] = useState<AdImageMode>('texto');
  const [touched, setTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pixels = selection.w * selection.h;
  const price = pixels;
  const widerHitsLimit = exceedsOrderLimit(selection.w + BLOCK_SIZE, selection.h);
  const tallerHitsLimit = exceedsOrderLimit(selection.w, selection.h + BLOCK_SIZE);

  const moderation: ModerationResult = useMemo(() => {
    return validateAdInput({
      title,
      linkUrl,
      hasImage: Boolean(croppedImage),
      acceptedTerms,
    });
  }, [title, linkUrl, croppedImage, acceptedTerms]);
  const missing = listMissingItems(moderation.fieldErrors, Boolean(croppedImage));
  const formRef = useRef<HTMLFormElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);

  /** Item da lista "Falta:": rola ate o campo e poe o foco nele (termos fica no rodape). */
  const focusMissing = (item: MissingItem) => {
    const form = formRef.current;
    const target =
      item.key === 'termos'
        ? termsRef.current
        : (form?.querySelector<HTMLElement>(`#${item.fieldId}`) ??
          (item.key === 'imagem' ? form?.querySelector<HTMLElement>(`#${IMAGE_SECTION_ID}`) : null));
    if (!target) return;
    target.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
  };
  const tracking = useBuyPanelTracking(isOpen, pixels, {
    hasImage: Boolean(croppedImage),
    titleOk: !moderation.fieldErrors.title,
    termsOk: acceptedTerms,
    imageMode: imageModeProp(imageMode),
  });
  const linkOk = linkUrl.trim() !== '' && !moderation.fieldErrors.linkUrl;
  const { trackLinkOk } = tracking;

  useEffect(() => {
    if (isOpen && linkOk) trackLinkOk();
  }, [isOpen, linkOk, trackLinkOk]);

  const handleCroppedChange = (dataUrl: string | null) => {
    setCroppedImage(dataUrl);
    onPreviewChange(dataUrl);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    setErrorMessage(null);
    if (isSubmitting) return;
    const blockReason = motivoDoBloqueio(moderation);
    if (blockReason || !croppedImage) {
      tracking.trackLocalBlock(blockReason ?? 'sem_imagem');
      return;
    }
    const normalizedLink = normalizeLink(linkUrl);

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          x: selection.x,
          y: selection.y,
          w: selection.w,
          h: selection.h,
          title: title.trim(),
          link: normalizedLink,
          imageDataUrl: croppedImage,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        captureCheckoutError({ status: res.status, pixels });
        if (res.status === 409) {
          setErrorMessage(data.error || 'A área selecionada já está ocupada ou reservada.');
        } else if (res.status === 502) {
          setErrorMessage(data.error || 'Sistema de pagamento indisponível no momento. Tente de novo em instantes.');
        } else {
          setErrorMessage(data.error || 'Erro ao processar reserva. Verifique as informações e tente novamente.');
        }
        setIsSubmitting(false);
        return;
      }

      // Sucesso na criação da reserva: dispara checkout_iniciado
      tracking.markCheckoutStarted();
      trackCheckoutIniciado({
        orderId: data.orderId,
        pixels: data.pixels,
        value: data.value,
        imageMode: imageModeProp(imageMode),
      });

      if (onSubmit) {
        onSubmit({
          selection,
          title: title.trim(),
          linkUrl: normalizedLink,
          imageDataUrl: croppedImage,
        });
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch {
      captureCheckoutError({ status: 'rede', pixels });
      setErrorMessage('Erro de rede ao conectar com o servidor. Tente novamente.');
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex sm:justify-end justify-center items-end sm:items-stretch">
      <div className="w-full sm:w-[420px] h-[92dvh] max-h-[92dvh] sm:h-auto sm:max-h-screen-safe bg-white shadow-2xl flex flex-col rounded-t-3xl sm:rounded-none sm:border-l border-stone-200 overflow-hidden animate-in slide-in-from-bottom sm:slide-in-from-right duration-200">
        {/* Cabecalho */}
        <div className="shrink-0 px-4 py-3 sm:p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div>
            <h2 className="text-base font-extrabold text-stone-900">Comprar Pixels</h2>
            <p className="text-xs text-stone-600 font-medium">Configure seu anúncio na grade</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-900 flex items-center justify-center font-bold text-sm transition"
            aria-label="Fechar painel"
          >
            ✕
          </button>
        </div>

        {/* Formulario com Scroll */}
        <form id="buy-form" ref={formRef} onSubmit={handleSubmit} className="flex-1 min-h-[45%] sm:min-h-0 overflow-y-auto overscroll-contain p-4 pt-3 sm:p-5 pb-8 sm:pb-4 scroll-pb-8 sm:scroll-pb-4 space-y-3 sm:space-y-4 text-xs">
          {/* Card de Coordenadas e Ajuste de Tamanho */}
          <div className="p-3 sm:p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2 sm:space-y-3">
            <div className="flex justify-between items-center text-stone-700">
              <span>Posição no mapa:</span>
              <span className="flex items-center gap-2">
                <span className="font-mono font-bold text-stone-900">
                  X: {selection.x}, Y: {selection.y}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    tracking.markSwapPlace();
                    onClose();
                  }}
                  className="px-2 py-1 rounded-lg text-brand-purple font-semibold underline underline-offset-2 hover:text-brand-purpleDark hover:bg-stone-100 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-purple"
                >
                  Trocar lugar
                </button>
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-stone-700">Largura ({selection.w}px):</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={selection.w <= 5}
                  onClick={() => onResizeStep('w', -5)}
                  aria-label="Diminuir largura"
                  className={STEP_BUTTON}
                >
                  -
                </button>
                <span className="w-10 text-center font-mono font-bold text-stone-900">{selection.w}px</span>
                <button
                  type="button"
                  disabled={selection.x + selection.w >= 1000 || widerHitsLimit}
                  title={widerHitsLimit ? ORDER_LIMIT_MSG : undefined}
                  onClick={() => onResizeStep('w', 5)}
                  aria-label="Aumentar largura"
                  className={STEP_BUTTON}
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-stone-700">Altura ({selection.h}px):</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={selection.h <= 5}
                  onClick={() => onResizeStep('h', -5)}
                  aria-label="Diminuir altura"
                  className={STEP_BUTTON}
                >
                  -
                </button>
                <span className="w-10 text-center font-mono font-bold text-stone-900">{selection.h}px</span>
                <button
                  type="button"
                  disabled={selection.y + selection.h >= 1000 || tallerHitsLimit}
                  title={tallerHitsLimit ? ORDER_LIMIT_MSG : undefined}
                  onClick={() => onResizeStep('h', 5)}
                  aria-label="Aumentar altura"
                  className={STEP_BUTTON}
                >
                  +
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-200 flex justify-between items-baseline">
              <span className="text-stone-600 font-medium">{pixels.toLocaleString('pt-BR')} pixels</span>
              <span className="text-brand-purple font-extrabold text-sm">
                R$ {price.toLocaleString('pt-BR')},00
              </span>
            </div>
          </div>

          {/* Texto ou upload, e recorte */}
          <div id={IMAGE_SECTION_ID} tabIndex={-1} className="focus:outline-none">
            <BuyPanelCrop
              targetW={selection.w}
              targetH={selection.h}
              onCroppedChange={handleCroppedChange}
              onModeChange={setImageMode}
              onTextUsed={(text) => setTitle((prev) => (prev.trim() ? prev : text))}
              title={title}
              error={touched ? moderation.fieldErrors.image : undefined}
            />
          </div>

          {/* Titulo / Tooltip */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label htmlFor="ad-title" className="font-bold text-stone-900">
                Título do anúncio (texto do tooltip)
              </label>
              <span className="text-[11px] text-stone-400 font-mono">{title.length}/80</span>
            </div>
            <input
              id="ad-title"
              type="text"
              maxLength={80}
              placeholder="Ex: Minha Empresa Inc."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 focus:outline-none focus:ring-2 focus:ring-purple-700 font-medium text-xs"
            />
            {touched && moderation.fieldErrors.title && (
              <p className="text-[11px] text-rose-600 font-medium">{moderation.fieldErrors.title}</p>
            )}
          </div>

          {/* Link de Destino */}
          <div className="space-y-1">
            <label htmlFor="ad-link" className="font-bold text-stone-900">
              Link de destino (URL)
            </label>
            <input
              id="ad-link"
              type="text"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              placeholder="meusite.com.br ou https://..."
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onBlur={() => setLinkUrl((prev) => (/^\s*[@/]/.test(prev) ? prev : normalizeLink(prev)))}
              className="w-full px-3 py-2 rounded-xl border border-stone-300 text-stone-900 focus:outline-none focus:ring-2 focus:ring-purple-700 font-medium text-xs"
            />
            {touched && moderation.fieldErrors.linkUrl && (
              <p className="text-[11px] text-rose-600 font-medium">{moderation.fieldErrors.linkUrl}</p>
            )}
          </div>

          {/* Status de Moderacao Instantanea */}
          {touched && moderation.moderationReason && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-[11px] font-medium">
              Bloqueado: {moderation.moderationReason}
            </div>
          )}
        </form>

        {/* Rodape irmao do form rolavel (fora dele, sem fixed/absolute): erro do servidor, o que falta e botao de pagar */}
        <div className="relative z-10 shrink-0 border-t-2 sm:border-t border-stone-300 bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.12)] sm:shadow-[0_-6px_12px_-8px_rgb(0_0_0/0.3)] p-3 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-[max(1rem,env(safe-area-inset-bottom))] space-y-1.5 sm:space-y-2">
          {errorMessage && (
            <div className="p-2 sm:p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-[11px] font-medium leading-snug line-clamp-2 sm:line-clamp-none">
              {errorMessage}
            </div>
          )}

          {missing.length > 0 && (
            <p className="flex items-center gap-x-1 whitespace-nowrap overflow-x-auto text-xs text-stone-700" aria-live="polite">
              <span className="shrink-0">Falta:</span>
              {missing.map((item, i) => (
                <span key={item.key} className="flex shrink-0 items-center gap-x-1">
                  <button
                    type="button"
                    onClick={() => focusMissing(item)}
                    className="min-h-8 px-0.5 rounded font-semibold text-brand-purple underline underline-offset-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-purple"
                  >
                    {item.label}
                  </button>
                  {i < missing.length - 1 && <span aria-hidden="true">·</span>}
                </span>
              ))}
            </p>
          )}

          <div className="space-y-1.5 sm:space-y-2">
            <label className="flex items-center gap-2 min-h-8 cursor-pointer select-none whitespace-nowrap text-xs text-stone-700">
              <input
                id="ad-terms"
                ref={termsRef}
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                aria-invalid={touched && Boolean(moderation.fieldErrors.terms)}
                className="size-4 rounded text-brand-purple focus:ring-purple-700"
              />
              <span>
                Aceito os{' '}
                <a href="/termos" target="_blank" rel="noopener" className="font-semibold text-brand-purple underline underline-offset-2">
                  termos
                </a>
              </span>
            </label>
            <button
              type="submit"
              form="buy-form"
              disabled={isSubmitting}
              className="w-full py-3 rounded-2xl bg-brand-purple hover:bg-brand-purpleDark text-white font-bold text-xs shadow-md transition disabled:bg-stone-300 disabled:text-stone-700 disabled:hover:bg-stone-300 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? 'Reservando pixels...'
                : `Continuar para pagamento (R$ ${price.toLocaleString('pt-BR')},00)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
