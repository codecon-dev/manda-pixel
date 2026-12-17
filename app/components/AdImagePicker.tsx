'use client';

import React, { useState } from 'react';
import { prepararImagem, gerarImagemTexto, ImagePrepError } from '../lib/image-prep.ts';
import { trackImagemErro, trackImagemPreparada, trackPainelImagemArquivo } from '../lib/analytics';
import { AD_TEXT_COLORS, AD_TEXT_MAX } from '../lib/constants.ts';
import type { ImagePrepMotivo } from '../../types/image-prep.ts';

const ERROR_MESSAGES: Record<ImagePrepMotivo, string> = {
  formato: 'Essa imagem não abriu. Tente um PNG ou JPG.',
  leitura: 'Não deu para ler esse arquivo. Escolha de novo ou tente outro.',
  tamanho: 'Não deu para deixar essa imagem com até 500 KB. Tente uma foto menor.',
};
const COLOR_NAMES: Record<(typeof AD_TEXT_COLORS)[number], string> = {
  '#6A3378': 'Roxo',
  '#4F2459': 'Roxo escuro',
  '#FCD953': 'Amarelo',
  '#FFFFFF': 'Branco',
};
const FOCUS_RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-purple';

interface AdImagePickerProps {
  targetW: number;
  targetH: number;
  onImage: (img: HTMLImageElement) => void;
  /** Texto usado para gerar a imagem (para preencher o texto alternativo). */
  onTextUsed: (text: string) => void;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new ImagePrepError('leitura'));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new ImagePrepError('formato'));
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function AdImagePicker({ targetW, targetH, onImage, onTextUsed }: AdImagePickerProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pixels = targetW * targetH;

  const applyFile = async (
    produce: () => Promise<{ file: File; origem: 'comprimida' | 'texto' | null }>,
    fromUserFile: boolean,
  ) => {
    setError(null);
    setBusy(true);
    try {
      const { file, origem } = await produce();
      const img = await loadImage(file);
      if (origem) trackImagemPreparada({ pixels, origem });
      if (fromUserFile) trackPainelImagemArquivo(pixels);
      onImage(img);
    } catch (err) {
      const motivo: ImagePrepMotivo = err instanceof ImagePrepError ? err.motivo : 'leitura';
      trackImagemErro({ pixels, motivo });
      setError(ERROR_MESSAGES[motivo]);
    } finally {
      setBusy(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    void applyFile(async () => {
      const prepared = await prepararImagem(file, targetW, targetH);
      return { file: prepared.file, origem: prepared.comprimida ? 'comprimida' : null };
    }, true);
  };

  const handleText = (text: string, color: string) => {
    void applyFile(async () => {
      const file = await gerarImagemTexto(text, color, targetW, targetH);
      onTextUsed(text);
      return { file, origem: 'texto' };
    }, false);
  };

  return (
    <div className="space-y-2 mb-2 sm:mb-0">
      <AdTextOption disabled={busy} onUse={handleText} />
      <OrDivider />
      <input
        id="ad-image-file"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        className="peer sr-only"
        onChange={handleFileSelect}
        disabled={busy}
      />
      <label
        htmlFor="ad-image-file"
        className="block border-2 border-dashed border-stone-300 hover:border-purple-600 bg-stone-50 hover:bg-purple-50/30 rounded-2xl p-4 sm:p-5 text-center cursor-pointer transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-purple"
      >
        <span className="block text-stone-700 text-xs font-semibold">
          {busy ? 'Preparando a imagem...' : 'Clique para selecionar PNG, JPG ou WebP'}
        </span>
        <span className="block text-stone-600 text-xs sm:text-[13px] leading-snug mt-1 text-pretty">
          Foto grande do celular? A gente reduz. Será recortada no formato do seu bloco ({targetW}x{targetH} px).
        </span>
      </label>
      {error && (
        <p role="alert" className="text-[11px] text-rose-600 font-medium">
          {error}
        </p>
      )}
    </div>
  );
}

function OrDivider() {
  return (
    <div className="flex items-center gap-2 text-xs font-semibold text-stone-700">
      <span className="h-px flex-1 bg-stone-200" aria-hidden="true" />
      ou envie seu logo/imagem
      <span className="h-px flex-1 bg-stone-200" aria-hidden="true" />
    </div>
  );
}

interface AdTextOptionProps {
  disabled: boolean;
  onUse: (text: string, color: string) => void;
}

function AdTextOption({ disabled, onUse }: AdTextOptionProps) {
  const [text, setText] = useState('');
  const [color, setColor] = useState<string>(AD_TEXT_COLORS[0]);
  const canUse = text.trim().length > 0 && !disabled;

  return (
    <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-2">
      <p className="hidden sm:block font-bold text-stone-900 text-xs text-pretty">Escreva o nome do projeto</p>
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <label htmlFor="ad-text-image" className="font-bold text-stone-900 text-xs">
            Texto do anúncio
          </label>
          <span className="text-[11px] text-stone-500 tabular-nums">{text.length}/{AD_TEXT_MAX}</span>
        </div>
        <input
          id="ad-text-image"
          type="text"
          maxLength={AD_TEXT_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ex: Padaria do Zé"
          className="w-full min-h-11 px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 placeholder:text-stone-600 focus:outline-none focus:ring-2 focus:ring-purple-700 font-medium text-base sm:text-xs"
        />
      </div>
      <div className="flex items-center gap-1" role="group" aria-label="Cor de fundo">
        {AD_TEXT_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={color === c}
            aria-label={COLOR_NAMES[c]}
            onClick={() => setColor(c)}
            className={`size-11 flex items-center justify-center rounded-full ${FOCUS_RING}`}
          >
            <span
              className={`size-8 rounded-full border ${color === c ? 'border-stone-900 ring-2 ring-stone-900 ring-offset-2' : 'border-stone-300'}`}
              style={{ backgroundColor: c }}
            />
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={!canUse}
        onClick={() => onUse(text.trim(), color)}
        className={`w-full min-h-11 rounded-xl bg-brand-purple hover:bg-brand-purpleDark text-white font-bold text-xs transition disabled:bg-white disabled:text-stone-700 disabled:border disabled:border-stone-400 disabled:hover:bg-white disabled:cursor-not-allowed ${FOCUS_RING}`}
      >
        Usar este texto
      </button>
    </div>
  );
}
