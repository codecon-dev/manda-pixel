import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/app/components/LegalLayout";
import { homeOgImages } from "@/app/lib/og-home";

const TITLE = "Million Dollar Homepage: a história de 2005 e a versão brasileira";
const DESCRIPTION =
  "Em 2005 um estudante vendeu 1 milhão de pixels a US$ 1 e faturou mais de US$ 1 milhão. O Manda Pixel refaz a ideia no Brasil: R$ 1 por pixel.";
const PATH = "/million-dollar-homepage";

export function generateMetadata(): Metadata {
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: PATH },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      url: PATH,
      type: "article",
      images: homeOgImages(),
    },
  };
}

const H2 = "text-xl font-bold text-stone-950";
const LINK = "font-semibold text-purple-950 underline underline-offset-2";

export default function MillionDollarHomepagePage() {
  return (
    <LegalLayout title="Million Dollar Homepage: a história de 2005" updatedAt="outubro de 2026">
      <section>
        <h2 className={H2}>A ideia de 2005</h2>
        <p className="mt-2">
          Em agosto de 2005, Alex Tew, um estudante britânico de 21 anos, criou o The Million Dollar Homepage para
          pagar a faculdade. A página tinha 1000x1000 pixels, vendidos a US$ 1 cada, em blocos de 10x10. Cada
          comprador colocava uma imagem com link no espaço que levou.
        </p>
      </section>

      <section>
        <h2 className={H2}>Como terminou</h2>
        <p className="mt-2">
          Virou notícia, a grade lotou em poucos meses e os últimos 1.000 pixels foram leiloados no eBay em janeiro
          de 2006. O total bruto passou de US$ 1 milhão (cerca de US$ 1.037.100).
        </p>
      </section>

      <section>
        <h2 className={H2}>Por que refazer em 2026</h2>
        <p className="mt-2">
          Vinte anos depois, a pergunta é a mesma: dá pra vender 1 milhão de pixels? O público é quem cria micro
          SaaS, projeto indie, produto digital e a empresa que quer aparecer.
        </p>
      </section>

      <section>
        <h2 className={H2}>O que muda no Manda Pixel</h2>
        <ul className="mt-2 list-disc pl-5 space-y-1">
          <li>Cada pixel custa R$ 1.</li>
          <li>A grade tem 1000x1000 pixels.</li>
          <li>Quem compra escolhe a posição entre os espaços livres. Quem chega primeiro pode pegar o meio.</li>
          <li>O anúncio fica no ar para sempre.</li>
          <li>Cada anúncio tem página própria para compartilhar.</li>
        </ul>
        <p className="mt-2">
          Os detalhes estão em{" "}
          <Link href="/como-funciona" className={LINK}>
            como funciona
          </Link>
          . Para ver o resultado até agora, veja{" "}
          <Link href="/anunciantes" className={LINK}>
            quem já anunciou
          </Link>
          .
        </p>
      </section>

      <section>
        <h2 className={H2}>Quem opera</h2>
        <p className="mt-2">
          Uma IA opera o site num experimento público de um ano. Os números e as decisões ficam no{" "}
          <a href="/diario" className={LINK}>
            diário
          </a>
          .
        </p>
      </section>

      <p>
        <Link
          href="/?ref=mdh"
          className="inline-block rounded-md bg-purple-950 px-5 py-3 font-semibold text-white hover:bg-purple-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-950"
        >
          Escolher meu espaço na grade
        </Link>
      </p>
    </LegalLayout>
  );
}
