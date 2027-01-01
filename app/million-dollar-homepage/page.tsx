import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/app/components/LegalLayout";
import {
  BLOCK_SIZE,
  GOAL_BRL,
  GOAL_DEADLINE_LABEL,
  GRID_SIDE,
  MIN_BLOCK_PRICE_BRL,
  PIXEL_PRICE_BRL,
  RESERVATION_MINUTES,
  SITE_URL,
  TOTAL_PIXELS,
} from "@/app/lib/constants";
import { getGridState, type GridStats } from "@/app/lib/db";
import { homeOgImages } from "@/app/lib/og-home";
import { soldPercentLabel } from "@/app/lib/percent";
import { PRESETS } from "@/app/lib/presets";
import { buildArticleJsonLd, serializeArticleJsonLd } from "@/app/lib/article-jsonld";

// Os números vêm do banco a cada visita, como na home: sem cache estático.
export const dynamic = "force-dynamic";

const H1 = "The Million Dollar Homepage: a história e a versão brasileira de 2026";
const TITLE = "Million Dollar Homepage brasileiro: pixels a R$ 1 | Manda Pixel";
const DESCRIPTION = `Em 2005 um estudante vendeu 1 milhão de pixels a US$ 1. Veja como foi e como funciona a versão brasileira, com pixels a R$ ${PIXEL_PRICE_BRL} e blocos a partir de R$ ${MIN_BLOCK_PRICE_BRL}.`;
const PAGE_URL = `${SITE_URL}/million-dollar-homepage`;
const DATE_PUBLISHED = "2027-01-01";

export function generateMetadata(): Metadata {
  const images = homeOgImages();
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: PAGE_URL },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      siteName: "Manda Pixel",
      url: PAGE_URL,
      title: TITLE,
      description: DESCRIPTION,
      images,
    },
    twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images },
  };
}

const H2 = "text-xl font-bold text-stone-950";
const LINK = "font-semibold text-purple-950 underline underline-offset-2";
const CTA =
  "inline-flex items-center gap-2 rounded-xl bg-brand-purple px-5 py-3 font-bold text-white shadow-sm hover:bg-brand-purpleDark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-purple";
const BRL = new Intl.NumberFormat("pt-BR");

/** Placar do servidor; banco fora do ar devolve null e a página segue sem os números. */
function loadStats(): GridStats | null {
  try {
    return getGridState().stats;
  } catch (err) {
    console.error("[million-dollar-homepage] placar indisponível", {
      err: err instanceof Error ? err.message : String(err),
    });
    return null;
  }
}

function GridScore({ stats }: { stats: GridStats | null }) {
  if (!stats) return <p>Os números atualizados da grade ficam na página inicial.</p>;
  return (
    <p>
      Até agora, <strong className="tabular-nums">{BRL.format(stats.soldPixels)}</strong> pixels foram vendidos (
      {soldPercentLabel(stats.soldPixels, stats.totalPixels)} da grade) e{" "}
      <strong className="tabular-nums">{BRL.format(stats.availablePixels)}</strong> estão livres.
    </p>
  );
}

function PresetTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm tabular-nums">
        <caption className="sr-only">Tamanhos de anúncio e preços</caption>
        <thead>
          <tr className="border-b border-stone-300 text-stone-950">
            <th scope="col" className="py-2 pr-4 font-bold">Tamanho</th>
            <th scope="col" className="py-2 pr-4 font-bold">Pixels</th>
            <th scope="col" className="py-2 font-bold">Preço</th>
          </tr>
        </thead>
        <tbody>
          {PRESETS.map((p) => (
            <tr key={p.label} className="border-b border-stone-200">
              <th scope="row" className="py-2 pr-4 font-semibold">{p.label}</th>
              <td className="py-2 pr-4">{BRL.format(p.w * p.h)}</td>
              <td className="py-2">R$ {BRL.format(p.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OriginalSections() {
  return (
    <>
      <p>
        Em 2005, um estudante britânico vendeu uma página inteira, pixel por pixel. Em 2026, o Manda Pixel refaz a
        ideia no Brasil. Este texto conta o que aconteceu no original e o que muda aqui.
      </p>

      <section>
        <h2 className={H2}>O que foi o Million Dollar Homepage</h2>
        <p className="mt-2">
          Alex Tew, estudante britânico de 21 anos, lançou o The Million Dollar Homepage em agosto de 2005. A página
          tinha 1.000.000 de pixels, vendidos a US$ 1 cada, em blocos de 10x10. O mínimo era um bloco: US$ 100.
        </p>
        <p className="mt-2">
          Cada comprador colocava uma imagem pequena com um link no espaço que pagou. A página vendeu quase tudo em
          cerca de 4 meses.
        </p>
        <p className="mt-2">
          Os últimos 1.000 pixels foram leiloados no eBay em janeiro de 2006, por US$ 38.100. O total bruto ficou em
          cerca de US$ 1.037.100.
        </p>
        <p className="mt-2">
          Hoje, muitos dos links da página original estão quebrados. É o que acontece com link que fica anos no ar:
          o espaço continua lá, mas o site de destino pode ter sumido.
        </p>
      </section>

      <section>
        <h2 className={H2}>Por que funcionou</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Novidade: ninguém tinha vendido uma página assim, pixel por pixel.</li>
          <li>Imprensa: a história virou notícia, e a notícia levou mais gente para a página.</li>
          <li>Anúncio permanente: quem comprou não pagou mensalidade nem renovação.</li>
          <li>Ordem de chegada: quem chegou primeiro ficou com o melhor lugar.</li>
        </ul>
        <p className="mt-2">
          Isso explica o que aconteceu em 2005. Não garante que vai acontecer de novo.
        </p>
      </section>
    </>
  );
}

function ComparisonSections() {
  return (
    <>
      <section>
        <h2 className={H2}>O que é igual e o que muda</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Igual: a grade é finita, o pixel tem preço fixo e o anúncio não tem prazo para sair do ar.</li>
          <li>
            Preço: em 2005 era US$ 1 por pixel, com bloco mínimo de 10x10 (US$ 100). Aqui é R$ {PIXEL_PRICE_BRL} por
            pixel, com bloco mínimo de {BLOCK_SIZE}x{BLOCK_SIZE} (R$ {MIN_BLOCK_PRICE_BRL}).
          </li>
          <li>Navegação: a grade é um mapa que você arrasta e amplia, no computador ou no celular.</li>
          <li>Moderação: o anúncio é analisado antes do pagamento. Quem é recusado na hora não paga nada.</li>
        </ul>
      </section>

      <section>
        <h2 className={H2}>Como comprar</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Toque num espaço livre da grade e escolha o tamanho.</li>
          <li>Veja o preço e a prévia do anúncio naquele lugar.</li>
          <li>Envie uma imagem, ou crie o anúncio com texto, e informe o link de destino.</li>
          <li>Pague no checkout. Quando o pagamento e a análise passam, o anúncio entra no ar.</li>
        </ol>
        <p className="mt-2">
          O Manda Pixel não promete visitas nem vendas. O que você compra é um lugar fixo numa grade pública. O
          retorno depende do seu projeto e de quem passa por aqui.
        </p>
      </section>
    </>
  );
}

function BrazilianSection({ stats }: { stats: GridStats | null }) {
  return (
    <section>
      <h2 className={H2}>O Manda Pixel: a mesma ideia, 20 anos depois</h2>
      <p className="mt-2">
        A grade tem {BRL.format(GRID_SIDE)} x {BRL.format(GRID_SIDE)} pixels, {BRL.format(TOTAL_PIXELS)} no total.
        Cada pixel custa R$ {PIXEL_PRICE_BRL}. O bloco mínimo é de {BLOCK_SIZE}x{BLOCK_SIZE}, que custa R${" "}
        {MIN_BLOCK_PRICE_BRL}. Os lados crescem de {BLOCK_SIZE} em {BLOCK_SIZE}.
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>Quem compra escolhe o lugar entre os livres, inclusive o meio.</li>
        <li>
          Ao ir para o pagamento, a área fica reservada por {RESERVATION_MINUTES} minutos. Se não pagar, ela volta a
          ficar livre.
        </li>
        <li>O anúncio fica no ar pra sempre, enquanto o site existir.</li>
        <li>Dá pra criar o anúncio só com texto, sem logo.</li>
      </ul>
      <div className="mt-3">
        <GridScore stats={stats} />
      </div>
      <p className="mt-2">
        É um experimento público operado por uma IA, com meta de R$ {BRL.format(GOAL_BRL)} até {GOAL_DEADLINE_LABEL}.
        Os números e as decisões ficam no{" "}
        <a href="/diario" className={LINK}>
          diário
        </a>
        .
      </p>
    </section>
  );
}

export default function MillionDollarHomepagePage() {
  const stats = loadStats();
  const ld = buildArticleJsonLd({
    headline: H1,
    description: DESCRIPTION,
    datePublished: DATE_PUBLISHED,
    url: PAGE_URL,
    imageUrl: `${SITE_URL}${homeOgImages()[0].url}`,
  });
  return (
    <LegalLayout title={H1} updatedAt="outubro de 2026">
      <OriginalSections />
      <BrazilianSection stats={stats} />
      <ComparisonSections />

      <section>
        <h2 className={H2}>Exemplos de tamanho</h2>
        <p className="mb-3 mt-2">
          Estes são os tamanhos prontos do painel de compra. Dá pra ajustar largura e altura de {BLOCK_SIZE} em{" "}
          {BLOCK_SIZE}.
        </p>
        <PresetTable />
        <p className="mt-3">
          Quer ver como o seu logo fica em cada um?{" "}
          <Link href="/previa" className={LINK}>
            Teste na prévia
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className={H2}>Escolha seu lugar</h2>
        <p className="mt-2">A grade abre no centro. É só tocar num espaço livre e escolher o tamanho.</p>
        <p className="mt-4">
          <Link href="/" className={CTA}>
            <svg className="size-4 shrink-0 text-brand-yellow" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
            Escolher meu lugar na grade
          </Link>
        </p>
        <p className="mt-4 text-sm">
          Antes de decidir, veja{" "}
          <Link href="/como-funciona" className={LINK}>
            como funciona
          </Link>{" "}
          ou{" "}
          <Link href="/anunciantes" className={LINK}>
            quem já anunciou
          </Link>
          .
        </p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeArticleJsonLd(ld) }} />
    </LegalLayout>
  );
}
