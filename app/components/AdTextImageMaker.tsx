'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cropScale } from '../lib/crop-scale.ts';
import { chooseTextColor, fitText, initials, usesInitials } from '../lib/ad-text-image.ts';
import { resolveAdText } from '../lib/ad-text-default.ts';
import { AD_TEXT_BACKGROUNDS, AD_TEXT_MAX } from '../lib/constants.ts';
import CropFrame from './CropFrame';

const FONT_FAMILY = '"Space Grotesk", system-ui, sans-serif';
const NO_DRAG = () => undefined;
const FOCUS_RING =
  'peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-purple';

interface AdTextImageMakerProps {
  blockW: number;
  blockH: number;
  /** Título do anúncio: vira o texto enquanto a pessoa não editar o campo de texto. */
  defaultText: string;
  onCroppedChange: (dataUrl: string | null) => void;
  /** Chamado quando uma imagem é gerada (o pai conta só a primeira). */
  onGenerated: () => void;
  /** Campo de texto perdeu o foco com algo escrito. */
  onTextCommit: (text: string) => void;
}

/** Desenha o anúncio num canvas do mesmo tamanho que o recorte envia (bloco x cropScale). */
function drawTextImage(content: string, background: string, blockW: number, blockH: number): string | null {
  const scale = cropScale(blockW, blockH);
  const canvas = document.createElement('canvas');
  canvas.width = blockW * scale;
  canvas.height = blockH * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = chooseTextColor(background);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fit = fitText({
    text: content,
    width: canvas.width,
    height: canvas.height,
    measure: (s, fontPx) => {
      ctx.font = `700 ${fontPx}px ${FONT_FAMILY}`;
      return ctx.measureText(s).width;
    },
  });
  ctx.font = `700 ${fit.fontPx}px ${FONT_FAMILY}`;
  const top = canvas.height / 2 - ((fit.lines.length - 1) * fit.lineHeightPx) / 2;
  fit.lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, top + i * fit.lineHeightPx, canvas.width));
  return canvas.toDataURL('image/png');
}

export default function AdTextImageMaker({
  blockW,
  blockH,
  defaultText,
  onCroppedChange,
  onGenerated,
  onTextCommit,
}: AdTextImageMakerProps) {
  // null = ainda não editou: o texto acompanha o título
  const [edited, setEdited] = useState<string | null>(null);
  const text = resolveAdText(edited, defaultText);
  const [background, setBackground] = useState<string>(AD_TEXT_BACKGROUNDS[0].hex);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const callbacks = useRef({ onCroppedChange, onGenerated });
  callbacks.current = { onCroppedChange, onGenerated };
  const shortBlock = usesInitials(blockW, blockH);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const content = usesInitials(blockW, blockH) ? initials(text) : text.trim();
      if (!content) {
        setPreviewUrl(null);
        callbacks.current.onCroppedChange(null);
        return;
      }
      await document.fonts.load(`700 16px ${FONT_FAMILY}`).catch(() => undefined); // sem a fonte, usa a de sistema
      if (cancelled) return;
      const dataUrl = drawTextImage(content, background, blockW, blockH);
      if (!dataUrl) return;
      setPreviewUrl(dataUrl);
      callbacks.current.onCroppedChange(dataUrl);
      callbacks.current.onGenerated();
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [text, background, blockW, blockH]);

  return (
    <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
      <div className="space-y-1">
        <div className="flex justify-between items-center">
          <label htmlFor="ad-text-image" className="font-bold text-stone-900 text-xs">
            Texto do anúncio
          </label>
          <span className="text-[11px] text-stone-600 tabular-nums">{text.length}/{AD_TEXT_MAX}</span>
        </div>
        <input
          id="ad-text-image"
          type="text"
          maxLength={AD_TEXT_MAX}
          value={text}
          onChange={(e) => setEdited(e.target.value)}
          onBlur={() => text.trim() && onTextCommit(text.trim())}
          placeholder="Ex: Padaria do Zé"
          className="w-full min-h-11 px-3 py-2 rounded-xl border border-stone-300 bg-white text-stone-900 placeholder:text-stone-600 focus:outline-none focus:ring-2 focus:ring-purple-700 font-medium text-base sm:text-xs"
        />
        {shortBlock && (
          <p className="text-[11px] text-stone-600 text-pretty">
            Bloco pequeno: o anúncio leva só as iniciais{text.trim() ? ` (${initials(text)})` : ''}.
          </p>
        )}
      </div>

      <div role="radiogroup" aria-label="Cor de fundo" className="flex items-center justify-between">
        {AD_TEXT_BACKGROUNDS.map((c) => (
          <label key={c.hex} className="relative size-10 flex items-center justify-center cursor-pointer">
            <input
              type="radio"
              name="ad-text-background"
              value={c.hex}
              aria-label={c.name}
              checked={background === c.hex}
              onChange={() => setBackground(c.hex)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`size-8 rounded-full border border-stone-400 peer-checked:ring-2 peer-checked:ring-stone-900 peer-checked:ring-offset-2 ${FOCUS_RING}`}
              style={{ backgroundColor: c.hex }}
            />
          </label>
        ))}
      </div>

      <div className="flex flex-col items-center gap-2 p-2 bg-stone-900/5 rounded-xl overflow-hidden min-h-[90px] justify-center">
        {previewUrl ? (
          <CropFrame previewUrl={previewUrl} targetW={blockW} targetH={blockH} onDrag={NO_DRAG} adjustable={false} />
        ) : (
          <p className="text-[11px] text-stone-700 text-center text-pretty">
            Escreva o texto para ver como o anúncio vai aparecer na grade.
          </p>
        )}
      </div>
    </div>
  );
}
