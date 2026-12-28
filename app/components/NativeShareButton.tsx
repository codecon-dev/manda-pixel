'use client';

import { useSyncExternalStore } from 'react';
import { nativeShareData } from '@/app/lib/share';
import { trackAnuncioCompartilhar } from '@/app/lib/analytics-anuncio';

type NativeShareButtonProps = {
  adId: string;
  altText: string | null;
  className?: string;
};

const subscribeNothing = () => () => {};
const canShareNatively = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function';
const cannotShareOnServer = () => false;

/** Botão "Compartilhar" do sistema (navigator.share). Só aparece no cliente quando o navegador oferece. */
export default function NativeShareButton({ adId, altText, className = '' }: NativeShareButtonProps) {
  const supported = useSyncExternalStore(subscribeNothing, canShareNatively, cannotShareOnServer);
  if (!supported) return null;

  async function handleShare() {
    trackAnuncioCompartilhar('nativo');
    try {
      await navigator.share(nativeShareData(adId, altText));
    } catch (err) {
      // fechar a janela de compartilhamento lança AbortError: não é falha
      if (!(err instanceof DOMException && err.name === 'AbortError')) throw err;
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label="Compartilhar este anúncio"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#FCD953] px-5 py-2.5 text-center text-sm font-bold text-[#3d1d46] hover:bg-yellow-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${className}`}
    >
      <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <circle cx="18" cy="5" r="2.5" />
        <circle cx="6" cy="12" r="2.5" />
        <circle cx="18" cy="19" r="2.5" />
        <line x1="8.2" y1="10.8" x2="15.8" y2="6.2" />
        <line x1="8.2" y1="13.2" x2="15.8" y2="17.8" />
      </svg>
      Compartilhar
    </button>
  );
}
