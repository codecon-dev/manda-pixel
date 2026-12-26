'use client';

import React, { useState } from 'react';
import { prepararImagem, ImagePrepError } from '../lib/image-prep.ts';
import { trackImagemErro, trackImagemPreparada, trackPainelImagemArquivo } from '../lib/analytics';
import type { ImagePrepMotivo } from '../../types/image-prep.ts';

const ERROR_MESSAGES: Record<ImagePrepMotivo, string> = {
  formato: 'Essa imagem não abriu. Tente um PNG ou JPG.',
  leitura: 'Não deu para ler esse arquivo. Escolha de novo ou tente outro.',
  tamanho: 'Não deu para deixar essa imagem com até 500 KB. Tente uma foto menor.',
};

interface AdImagePickerProps {
  targetW: number;
  targetH: number;
  onImage: (img: HTMLImageElement) => void;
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

export default function AdImagePicker({ targetW, targetH, onImage }: AdImagePickerProps) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pixels = targetW * targetH;

  const applyFile = async (produce: () => Promise<{ file: File; comprimida: boolean }>) => {
    setError(null);
    setBusy(true);
    try {
      const { file, comprimida } = await produce();
      const img = await loadImage(file);
      if (comprimida) trackImagemPreparada({ pixels });
      trackPainelImagemArquivo(pixels);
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
      return { file: prepared.file, comprimida: prepared.comprimida };
    });
  };

  return (
    <div className="space-y-2 mb-2 sm:mb-0">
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
