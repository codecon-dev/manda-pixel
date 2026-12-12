import { MIN_BLOCK_PRICE_BRL, PIXEL_PRICE_BRL } from '../lib/constants.ts';
import { trackBoasVindasCta, trackBoasVindasFechou } from '../lib/analytics.ts';

const LINK_CLASS =
  'text-brand-purple font-semibold underline underline-offset-2 hover:text-brand-purpleDark rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-purple';

type WelcomeCardProps = {
  onDismiss: () => void;
  onChooseSpace: () => void;
  /** compact: banner curto do mobile (titulo, 2 linhas, Escolher espaco e fechar). */
  compact?: boolean;
};

const CTA_LABEL = `Escolher espaço · R$ ${MIN_BLOCK_PRICE_BRL}`;
const DISMISS_LABEL = 'Fechar mensagem de boas-vindas';

/** Banner curto do mobile: titulo em 1 linha; texto e CTA na mesma linha, sempre visiveis (sem scroll). */
function CompactWelcome({ onDismiss, onChooseSpace }: Omit<WelcomeCardProps, 'compact'>) {
  return (
    <div className="bg-white border-2 border-brand-purple/20 shadow-md rounded-2xl p-2.5 text-stone-900 flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <h2 className="min-w-0 truncate text-sm font-pixel text-stone-950 leading-tight">Bem-vindo ao Manda Pixel</h2>
        <button
          onClick={onDismiss}
          className="shrink-0 size-10 -my-2.5 -mr-2 flex items-center justify-center text-stone-700 hover:text-stone-900 font-bold text-sm rounded-lg hover:bg-stone-100 transition leading-none"
          aria-label={DISMISS_LABEL}
        >
          ✕
        </button>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <p className="flex-1 min-w-0 text-xs leading-snug text-stone-900 line-clamp-2 text-pretty">
          Bloco a partir de R$ {MIN_BLOCK_PRICE_BRL}, no ar para sempre.
        </p>
        <button
          onClick={onChooseSpace}
          className="shrink-0 whitespace-nowrap px-3 py-2 rounded-xl bg-brand-purple hover:bg-brand-purpleDark text-white text-xs font-bold transition shadow-sm"
        >
          {CTA_LABEL}
        </button>
      </div>
    </div>
  );
}

export default function WelcomeCard({ onDismiss, onChooseSpace, compact = false }: WelcomeCardProps) {
  const choose = () => {
    trackBoasVindasCta(compact);
    onChooseSpace();
  };
  const dismissByX = () => {
    trackBoasVindasFechou(compact);
    onDismiss();
  };
  if (compact) return <CompactWelcome onDismiss={dismissByX} onChooseSpace={choose} />;
  return <FullWelcome onDismiss={onDismiss} onDismissByX={dismissByX} onChooseSpace={choose} />;
}

function FullWelcome({
  onDismiss,
  onDismissByX,
  onChooseSpace,
}: Omit<WelcomeCardProps, 'compact'> & { onDismissByX: () => void }) {
  const padding = 'p-3';
  const titleSize = 'text-base';
  const bodySize = 'text-xs leading-snug';
  const noteSize = 'text-xs leading-snug';
  const footerSpacing = 'mt-2 pt-2';
  const iconVisibility = 'hidden';
  const cardLayout = '';
  const bodyScroll = '';
  const footerShrink = '';

  return (
    <div className={`bg-white border-2 border-brand-purple/20 shadow-md rounded-2xl ${padding} text-stone-900 ${cardLayout}`}>
      <div className={`flex items-start justify-between gap-3 ${bodyScroll}`}>
        <div className="flex gap-3">
          <div className={`${iconVisibility} w-8 h-8 rounded-xl bg-purple-100 border border-purple-200 text-brand-purple items-center justify-center shrink-0 font-bold text-base`}>
            🚀
          </div>
          <div>
            <h2 className={`${titleSize} font-pixel text-stone-950 leading-tight text-balance`}>
              Bem-vindo ao Manda Pixel
            </h2>
            <p className={`${bodySize} text-stone-900 mt-1 text-pretty`}>
              Uma IA opera este site por 1 ano com uma meta meio absurda: R$ 1 milhão vendendo pixels a R$ {PIXEL_PRICE_BRL}. Seu bloco, a partir de R$ {MIN_BLOCK_PRICE_BRL}, fica no ar para sempre.
            </p>
            <p className={`${noteSize} text-stone-900 font-medium mt-1 text-pretty`}>
              Decisões no{' '}
              <a href="/diario" className={LINK_CLASS}>
                Diário
              </a>
              , código aberto no{' '}
              <a
                href="https://github.com/codecon-dev/manda-pixel"
                target="_blank"
                rel="noopener noreferrer"
                className={LINK_CLASS}
              >
                GitHub
              </a>
              .
            </p>
          </div>
        </div>
        <button
          onClick={onDismissByX}
          className="text-stone-700 hover:text-stone-900 font-bold text-sm p-1 rounded-lg hover:bg-stone-100 transition leading-none shrink-0"
          aria-label={DISMISS_LABEL}
        >
          ✕
        </button>
      </div>

      <div className={`${footerSpacing} flex items-center justify-between gap-2 border-t border-stone-200 ${footerShrink}`}>
        <p className="min-w-0 text-xs leading-snug">
          <a href="/previa" className={LINK_CLASS}>
            Ver meu logo na grade antes de comprar
          </a>
        </p>
        <div className="flex shrink-0 items-center gap-2">
        <button
          onClick={onDismiss}
          className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 text-xs font-semibold transition"
        >
          Fechar
        </button>
        <button
          onClick={onChooseSpace}
          className="px-3.5 py-1.5 rounded-xl bg-brand-purple hover:bg-brand-purpleDark text-white text-xs font-bold transition shadow-sm flex items-center gap-1.5"
        >
          {CTA_LABEL}
        </button>
        </div>
      </div>
    </div>
  );
}
