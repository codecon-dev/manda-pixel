'use client';

import React, { useEffect, useId, useRef } from 'react';
import type { SpotWindow } from '@/types/arrival';
import type { ArrivalSpot } from './useArrival';
import { MIN_BLOCK_PRICE_BRL } from '../lib/constants.ts';
import { CTA_LABEL, HOOK_LINE } from './cta-copy.ts';

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-purple';
const CLOSE_LABEL = 'Fechar e escolher na grade';

interface ArrivalCardProps {
  spots: ArrivalSpot[];
  onChoose: (index: number) => void;
  onClose: () => void;
  /** Registra o clique no botao principal e esconde o cartao (useArrival.ctaClicked). */
  onCta: () => void;
  /** Mesmo handler do botao do WelcomeCard (abre a compra com o bloco 5x5 mais proximo). */
  onChooseSpace: () => void;
  /** Versao da base da tela no celular (bottom sheet); sem ela, cartao do desktop. */
  compact?: boolean;
}

/** Miniatura: janela da grade em volta do lugar, vizinhos em cinza e o lugar na cor da marca. */
function SpotThumb({ thumb }: { thumb: SpotWindow }) {
  const { size, neighbors, spot } = thumb;
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="block aspect-square w-full max-w-[72px] mx-auto rounded-lg border border-stone-300 bg-stone-50"
    >
      {neighbors.map((n, i) => (
        <rect key={i} x={n.x} y={n.y} width={n.w} height={n.h} fill="#a8a29e" />
      ))}
      <rect x={spot.x} y={spot.y} width={spot.w} height={spot.h} fill="#6A3378" stroke="#FCD953" strokeWidth={0.6} />
    </svg>
  );
}

function SpotOption({ spot, index, onChoose }: { spot: ArrivalSpot; index: number; onChoose: (i: number) => void }) {
  return (
    <li className="flex flex-col gap-1.5">
      <SpotThumb thumb={spot.thumb} />
      <button
        type="button"
        onClick={() => onChoose(index)}
        aria-label={`Quero este lugar (posição ${spot.rect.x}, ${spot.rect.y})`}
        className={`min-h-11 w-full rounded-xl bg-brand-yellow px-1.5 text-xs font-bold leading-tight text-brand-purple text-balance hover:brightness-95 ${FOCUS_RING}`}
      >
        Quero este lugar
      </button>
    </li>
  );
}

/** Cartao de chegada do trafego in-app: 3 lugares livres colados nos anuncios, 1 toque ate o painel de compra. */
export default function ArrivalCard({ spots, onChoose, onClose, onCta, onChooseSpace, compact = false }: ArrivalCardProps) {
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = titleRef.current;
    // Existem duas copias (celular e desktop); so a visivel recebe o foco.
    if (el && el.offsetParent !== null) el.focus();
  }, []);

  const chooseSpace = () => {
    onCta();
    onChooseSpace();
  };

  return (
    <div
      role="dialog"
      aria-labelledby={titleId}
      className={`bg-white border-2 border-brand-purple/25 shadow-2xl rounded-2xl text-stone-950 ${compact ? 'p-3' : 'p-4'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <h2 id={titleId} ref={titleRef} tabIndex={-1} className={`font-extrabold text-balance focus:outline-none ${compact ? 'text-base' : 'text-lg'}`}>
          Seu logo na grade por R$ {MIN_BLOCK_PRICE_BRL}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={CLOSE_LABEL}
          className={`shrink-0 size-10 -mt-2 -mr-2 flex items-center justify-center rounded-lg text-sm font-bold text-stone-700 hover:bg-stone-100 hover:text-stone-900 ${FOCUS_RING}`}
        >
          ✕
        </button>
      </div>
      <p className="mt-0.5 text-sm leading-snug text-stone-700 text-pretty">{HOOK_LINE}</p>
      <ul className="mt-2.5 grid grid-cols-3 gap-2">
        {spots.map((spot, i) => (
          <SpotOption key={`${spot.rect.x},${spot.rect.y}`} spot={spot} index={i} onChoose={onChoose} />
        ))}
      </ul>
      <button
        type="button"
        onClick={chooseSpace}
        className={`mt-2 min-h-11 w-full rounded-xl bg-brand-purple hover:bg-brand-purpleDark text-white text-sm font-bold shadow-sm ${FOCUS_RING}`}
      >
        {CTA_LABEL}
      </button>
    </div>
  );
}
