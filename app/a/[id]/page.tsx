import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublicAdById } from '@/app/lib/db';
import { AD_DESCRIPTION_MAX, AD_PAGE_IMAGE_MAX, SITE_URL } from '@/app/lib/constants';
import { adImageSize } from '@/app/lib/ad-image';
import { integerScale } from '@/app/lib/png-upscale';
import { safeHttpUrl } from '@/app/lib/safe-url';
import { adClickPath } from '@/app/lib/ad-rules';
import { advertiserName } from '@/app/lib/advertisers';
import type { PublicAd } from '@/types/ads';
import ShareKit from '@/app/components/ShareKit';
import NativeShareButton from '@/app/components/NativeShareButton';
import BadgeEmbed from '@/app/components/BadgeEmbed';

export const dynamic = 'force-dynamic';

type AdPageProps = { params: { id: string } };

const X_HANDLE_PATTERN = /^[A-Za-z0-9_]{1,15}$/;

function cut(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`;
}

const integer = new Intl.NumberFormat('pt-BR');

function clicksLabel(clicks: number): string {
  if (clicks === 0) return 'Nenhum clique ainda';
  if (clicks === 1) return '1 clique vindo do Manda Pixel';
  return `${integer.format(clicks)} cliques vindos do Manda Pixel`;
}

function formatPaidAt(paidAt: string | null): string | null {
  if (!paidAt) return null;
  const date = new Date(paidAt);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('pt-BR', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo',
  });
}

export function generateMetadata({ params }: AdPageProps): Metadata {
  const ad = getPublicAdById(params.id);
  if (!ad) return { title: 'Anúncio não encontrado no Manda Pixel', robots: { index: false } };
  const title = ad.altText?.trim()
    ? `${advertiserName(ad.altText, ad.number)} - anúncio #${ad.number} no Manda Pixel`
    : `Anúncio #${ad.number} no Manda Pixel`;
  const description = ad.altText
    ? cut(ad.altText, AD_DESCRIPTION_MAX)
    : `${ad.pixels.toLocaleString('pt-BR')} pixels comprados a R$ 1 cada na grade do Manda Pixel.`;
  const url = `${SITE_URL}/a/${ad.orderId}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'article', siteName: 'Manda Pixel' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

function AdDetails({ ad }: { ad: PublicAd }) {
  const paidAt = formatPaidAt(ad.paidAt);
  return (
    <dl className="grid grid-cols-3 gap-3 border-t border-white/20 pt-5 text-sm">
      <div>
        <dt className="text-white/70">Posição</dt>
        <dd className="font-bold tabular-nums">{ad.x},{ad.y}</dd>
      </div>
      <div>
        <dt className="text-white/70">Tamanho</dt>
        <dd className="font-bold tabular-nums">{ad.w}×{ad.h} px</dd>
      </div>
      {paidAt && (
        <div>
          <dt className="text-white/70">Pago em</dt>
          <dd className="font-bold">{paidAt}</dd>
        </div>
      )}
    </dl>
  );
}

function AdLinks({ ad }: { ad: PublicAd }) {
  const link = safeHttpUrl(ad.linkUrl);
  const handle = ad.xHandle?.replace(/^@/, '') ?? '';
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {link && (
        <a
          href={adClickPath(ad.orderId)}
          target="_blank"
          rel="sponsored noopener"
          className="font-bold text-[#FCD953] underline underline-offset-4 break-all"
        >
          {link.hostname.replace(/^www\./, '')}
        </a>
      )}
      {X_HANDLE_PATTERN.test(handle) && (
        <a href={`https://x.com/${handle}`} target="_blank" rel="noopener" className="text-white/90 hover:underline">
          @{handle}
        </a>
      )}
    </div>
  );
}

export default function AdPage({ params }: AdPageProps) {
  const ad = getPublicAdById(params.id);
  if (!ad) notFound();
  const focusX = Math.floor(ad.x + ad.w / 2);
  const focusY = Math.floor(ad.y + ad.h / 2);
  const natural = adImageSize(ad.orderId, { width: ad.w, height: ad.h });
  const scale = integerScale(natural.width, natural.height, AD_PAGE_IMAGE_MAX);

  return (
    <main className="min-h-dvh bg-brand-purple px-4 py-8 text-white sm:py-14">
      <article className="mx-auto flex w-full max-w-xl flex-col gap-6">
        <Link href="/" className="text-sm font-bold text-[#FCD953] hover:underline">
          Manda Pixel
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-black text-balance break-words sm:text-5xl">{advertiserName(ad.altText, ad.number)}</h1>
          <p className="text-lg font-bold text-white/80 tabular-nums">Anúncio #{ad.number}</p>
        </div>

        {ad.imagePath && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={ad.imagePath}
            alt={ad.altText ?? `Anúncio #${ad.number}`}
            width={natural.width * scale}
            height={natural.height * scale}
            className="h-auto max-w-full rounded-sm bg-white shadow-lg ring-4 ring-[#FCD953]"
            style={{ imageRendering: 'pixelated' }}
          />
        )}

        {ad.altText && <p className="text-xl font-semibold text-pretty">{ad.altText}</p>}
        <div className="flex flex-col gap-1">
          <AdLinks ad={ad} />
          <p className="text-sm text-white/80 tabular-nums">{clicksLabel(ad.clicks)}</p>
        </div>
        {/* getPublicAdById so devolve anuncio no ar (LIVE_AD_SQL, mesmo criterio de isLiveRow) */}
        <NativeShareButton adId={ad.orderId} altText={ad.altText} className="self-start" />
        <ShareKit adId={ad.orderId} pixels={ad.pixels} published variant="visitante" />
        <section aria-labelledby="badge-title" className="flex flex-col gap-3 border-t border-white/20 pt-5">
          <h2 id="badge-title" className="text-xl font-bold text-balance">Tem site? Coloque o selo</h2>
          <p className="text-sm text-white/90 text-pretty">
            Cole o código no seu site e quem clicar chega direto neste anúncio.
          </p>
          <BadgeEmbed adId={ad.orderId} />
        </section>
        <AdDetails ad={ad} />

        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/?x=${focusX}&y=${focusY}`}
            className="rounded-xl bg-[#FCD953] px-5 py-3 text-center font-bold text-[#3d1d46] hover:bg-yellow-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ver na grade
          </Link>
          <Link
            href="/"
            className="rounded-xl border-2 border-white/80 px-5 py-3 text-center font-bold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Compre o seu pedaço
          </Link>
        </div>
        <p className="text-sm text-white/90 text-pretty">
          1 milhão de pixels a R$ 1 cada, em blocos a partir de 5×5. Quem compra fica na grade.
        </p>
        <Link href="/anunciantes" className="self-start text-sm font-bold text-[#FCD953] hover:underline">
          Ver todos os anunciantes
        </Link>
      </article>
    </main>
  );
}
