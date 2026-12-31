'use client';

import React from 'react';

import type { AdImageMode } from '../../types/ad-text-image.ts';

export type { AdImageMode };

const OPTIONS: ReadonlyArray<{ mode: AdImageMode; label: string }> = [
  { mode: 'texto', label: 'Criar com texto' },
  { mode: 'enviar', label: 'Tenho um logo' },
];

interface AdImageModeToggleProps {
  mode: AdImageMode;
  onChange: (mode: AdImageMode) => void;
}

/** Alternância entre enviar um arquivo e criar a imagem com texto (radios nativos: setas trocam de opção). */
export default function AdImageModeToggle({ mode, onChange }: AdImageModeToggleProps) {
  return (
    <div role="radiogroup" aria-label="Como criar a imagem" className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-stone-100">
      {OPTIONS.map((opt) => (
        <label key={opt.mode} className="relative cursor-pointer">
          <input
            type="radio"
            name="ad-image-mode"
            value={opt.mode}
            checked={mode === opt.mode}
            onChange={() => onChange(opt.mode)}
            className="peer sr-only"
          />
          <span className="flex min-h-10 items-center justify-center rounded-lg px-2 text-xs font-semibold text-stone-800 peer-checked:bg-brand-purple peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-purple">
            {opt.label}
          </span>
        </label>
      ))}
    </div>
  );
}
