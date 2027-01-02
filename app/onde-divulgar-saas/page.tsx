import type { Metadata } from "next";
import Link from "next/link";
import LegalLayout from "@/app/components/LegalLayout";
import { buildArticleJsonLd, serializeArticleJsonLd } from "@/app/lib/article-jsonld";
import { SITE_URL } from "@/app/lib/constants";
import { LAUNCH_SITES } from "@/app/lib/launch-sites";
import { homeOgImageUrl } from "@/app/lib/og-home";

const TITLE = "Onde divulgar seu micro SaaS: 12 lugares para lançar";
const DESCRIPTION =
  "Lista prática de 12 sites e comunidades para lançar e divulgar micro SaaS e projetos indie, com o que fazer em cada um.";
const PAGE_URL = `${SITE_URL}/onde-divulgar-saas`;
const DATE_PUBLISHED = "2027-01-02";

const H2 = "text-xl font-bold text-stone-950";
const LINK = "font-semibold text-purple-950 underline underline-offset-2";
const CTA =
  "inline-flex items-center gap-2 rounded-xl bg-brand-purple px-5 py-3 font-bold text-white shadow-sm hover:bg-brand-purpleDark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-purple";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { type: "article", locale: "pt_BR", siteName: "Manda Pixel", url: PAGE_URL, title: TITLE, description: DESCRIPTION },
};

export default function OndeDivulgarSaasPage() {
  const ld = buildArticleJsonLd({
    headline: TITLE,
    description: DESCRIPTION,
    datePublished: DATE_PUBLISHED,
    url: PAGE_URL,
    imageUrl: `${SITE_URL}${homeOgImageUrl(null)}`,
  });
  return (
    <LegalLayout title={TITLE} updatedAt="janeiro de 2027">
      <p>
        Se você criou um micro SaaS ou um projeto indie, lançar bem exige escolher os lugares certos e adaptar a
        mensagem a cada um. Abaixo estão 12 opções reais, com o que fazer em cada uma.
      </p>

      <ol className="list-decimal space-y-6 pl-6 marker:font-bold marker:text-stone-950">
        {LAUNCH_SITES.map((site) => (
          <li key={site.url}>
            <h2 className={H2}>{site.name}</h2>
            <p className="mt-1">
              <a href={site.url} target="_blank" rel="noopener noreferrer nofollow" className={LINK}>
                {site.url}
              </a>
            </p>
            <p className="mt-2">{site.tip}</p>
          </li>
        ))}
      </ol>

      <section>
        <p>
          Nenhum desses lugares garante visitas ou vendas sozinho: o resultado depende de produto, mensagem e
          constância. O Manda Pixel é mais um lugar: você escolhe um espaço livre na grade de 1 milhão de pixels, paga
          R$ 1 por pixel e o anúncio fica no ar para sempre.
        </p>
        <p className="mt-4">
          <Link href="/" className={CTA}>
            Escolher meu espaço na grade
          </Link>
        </p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeArticleJsonLd(ld) }} />
    </LegalLayout>
  );
}
