'use client';

import React from 'react';

type Props = {
  retrying: boolean;
  onRetry: () => void;
};

/** Aviso sem bloqueio quando /api/grid passa do prazo visivel e a grade ainda esta carregando. */
export default function GridSlowNotice({ retrying, onRetry }: Props) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-1/3 z-30 flex justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-auto flex w-full max-w-sm flex-col items-center gap-3 rounded-xl border border-stone-300 bg-white px-5 py-4 text-center shadow-lg"
      >
        <p className="text-pretty text-base font-medium text-stone-900">
          A grade está demorando pra carregar. Tentando de novo…
        </p>
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          aria-busy={retrying}
          className="min-h-11 min-w-44 rounded-lg bg-brand-purple px-5 py-2 font-bold text-white hover:bg-brand-purpleDark disabled:opacity-70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-purple"
        >
          {retrying ? 'Tentando…' : 'Tentar de novo'}
        </button>
      </div>
    </div>
  );
}
