export type ArticleJsonLd = {
  "@context": "https://schema.org";
  "@type": "Article";
  headline: string;
  description: string;
  datePublished: string;
  inLanguage: "pt-BR";
  mainEntityOfPage: { "@type": "WebPage"; "@id": string };
  image: string;
  author: { "@type": "Organization"; name: string; url: string };
  publisher: { "@type": "Organization"; name: string; url: string };
};

export type ArticleJsonLdInput = {
  headline: string;
  description: string;
  datePublished: string;
  url: string;
  imageUrl: string;
};
