'use client';

import { useRef, useState } from 'react';
import BadgeEmbed from '@/app/components/BadgeEmbed';
import { trackCompartilhar } from '@/app/lib/analytics';
import { adShareUrl, buildShareUrl, linkedinShareUrl, whatsappShareUrl } from '@/app/lib/share';
import type { ShareKitChannel } from '@/types/share';

const COPIED_FEEDBACK_MS = 2000;

const BUTTON_CLASS =
  'inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-brand-purple bg-white px-3 py-2.5 text-center text-sm font-bold text-brand-purple transition-colors hover:bg-brand-yellow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-yellow';

type ShareKitProps = {
  adId: string;
  pixels: number;
  /** Anúncio já publicado: mostra o selo; senão, avisa que ele vem depois. */
  published: boolean;
};

type IntentLink = { canal: Exclude<ShareKitChannel, 'copiar'>; label: string; aria: string; href: string };

function intentLinks(adId: string, pixels: number): IntentLink[] {
  return [
    { canal: 'x', label: 'Postar no X', aria: 'Postar no X, abre em nova aba', href: buildShareUrl({ adId, pixels, variant: 'comprador' }) },
    { canal: 'linkedin', label: 'Postar no LinkedIn', aria: 'Postar no LinkedIn, abre em nova aba', href: linkedinShareUrl(adId) },
    { canal: 'whatsapp', label: 'Mandar no WhatsApp', aria: 'Mandar no WhatsApp, abre em nova aba', href: whatsappShareUrl(adId, pixels) },
  ];
}

function CopyLinkButton({ adId }: { adId: string }) {
  const link = adShareUrl(adId, 'copiar');
  const [copied, setCopied] = useState(false);
  const [showFallback, setShowFallback] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function copyLink() {
    trackCompartilhar('copiar');
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
    } catch {
      // sem permissao de clipboard (http, navegador antigo): mostra o link selecionado para copiar na mao
      setShowFallback(true);
      window.setTimeout(() => inputRef.current?.select(), 0);
    }
  }

  return (
    <>
      <button type="button" onClick={copyLink} aria-label="Copiar o link do seu anúncio" className={BUTTON_CLASS}>
        <span aria-live="polite">{copied ? 'Link copiado' : 'Copiar link'}</span>
      </button>
      {showFallback && (
        <input
          ref={inputRef}
          readOnly
          value={link}
          aria-label="Link do seu anúncio"
          onFocus={(event) => event.currentTarget.select()}
          className="col-span-2 w-full rounded-lg border border-stone-300 bg-stone-50 p-2 font-mono text-xs text-stone-900 sm:col-span-4"
        />
      )}
    </>
  );
}

function BadgeBlock({ adId, published }: { adId: string; published: boolean }) {
  if (!published) {
    return (
      <p className="text-xs text-stone-600 text-pretty">
        O selo pra colar no seu site aparece aqui e na página do anúncio assim que ele for publicado.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-brand-purple p-4 text-left text-white">
      <p className="text-sm text-white/90 text-pretty">
        Cole o código no seu site e quem clicar chega direto neste anúncio.
      </p>
      <BadgeEmbed adId={adId} />
    </div>
  );
}

/** Kit de divulgação do comprador: X, LinkedIn, WhatsApp e copiar link, cada um com ?ref= próprio. */
export default function ShareKit({ adId, pixels, published }: ShareKitProps) {
  return (
    <section aria-labelledby="share-kit-title" className="mt-4 flex flex-col gap-3 text-left">
      <h2 id="share-kit-title" className="text-sm font-black text-stone-950 text-balance">
        Conte que você está na grade
      </h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {intentLinks(adId, pixels).map((item) => (
          <a
            key={item.canal}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.aria}
            onClick={() => trackCompartilhar(item.canal)}
            className={BUTTON_CLASS}
          >
            {item.label}
          </a>
        ))}
        <CopyLinkButton adId={adId} />
      </div>
      <BadgeBlock adId={adId} published={published} />
    </section>
  );
}
