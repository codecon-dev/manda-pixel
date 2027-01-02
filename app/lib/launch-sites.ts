export type LaunchSite = { name: string; url: string; tip: string };

/** Lugares para divulgar um micro SaaS, na ordem exibida em /onde-divulgar-saas. */
export const LAUNCH_SITES: readonly LaunchSite[] = [
  {
    name: "Product Hunt",
    url: "https://www.producthunt.com",
    tip: "Prepare a página com nome, frase curta, imagens claras e um vídeo curto. Escolha um dia de lançamento e fique disponível para responder comentários no mesmo dia.",
  },
  {
    name: "Hacker News (Show HN)",
    url: "https://news.ycombinator.com/showhn.html",
    tip: "Poste com o prefixo \"Show HN\" e um título descritivo, sem exagero. Leia as regras antes, porque o projeto precisa estar acessível para quem quiser testar.",
  },
  {
    name: "Indie Hackers",
    url: "https://www.indiehackers.com",
    tip: "Publique o que está construindo, com números reais e aprendizados. Participe de discussões antes de postar algo sobre o seu produto.",
  },
  {
    name: "Reddit r/SideProject",
    url: "https://www.reddit.com/r/SideProject",
    tip: "Apresente o projeto como algo em andamento e peça feedback específico, por exemplo sobre o preço ou a tela de cadastro. Leia as regras do subreddit antes de postar.",
  },
  {
    name: "Reddit r/brdev",
    url: "https://www.reddit.com/r/brdev",
    tip: "Foque na parte técnica e na história de construção, em português. Evite posts que pareçam só propaganda, porque a comunidade costuma reagir mal a isso.",
  },
  {
    name: "TabNews",
    url: "https://www.tabnews.com.br",
    tip: "Escreva um texto sobre o problema que o projeto resolve e como você chegou à solução. Conteúdo útil tende a ser melhor recebido do que um anúncio direto.",
  },
  {
    name: "BetaList",
    url: "https://betalist.com",
    tip: "Use a página para captar os primeiros usuários antes do lançamento completo. Descreva o público com clareza, porque é esse público que vai se cadastrar.",
  },
  {
    name: "Microlaunch",
    url: "https://microlaunch.net",
    tip: "Cadastre o projeto com descrição objetiva e capturas de tela atualizadas. Acompanhe os comentários e responda dúvidas nos primeiros dias.",
  },
  {
    name: "Uneed",
    url: "https://www.uneed.best",
    tip: "Cadastre o produto com uma descrição curta e o link direto para a página de cadastro ou teste. Mantenha as informações atualizadas quando o produto mudar.",
  },
  {
    name: "DevHunt",
    url: "https://devhunt.org",
    tip: "Feito para ferramentas de desenvolvedor. Explique a ferramenta em termos técnicos e diga qual problema ela resolve no dia a dia de quem programa.",
  },
  {
    name: "Peerlist",
    url: "https://peerlist.io",
    tip: "Publique atualizações sobre o projeto e conecte-se com pessoas da área. Use o perfil pessoal para contar a história por trás do produto.",
  },
  {
    name: "AlternativeTo",
    url: "https://alternativeto.net",
    tip: "Cadastre o projeto nas categorias certas e indique alternativas conhecidas, para ser encontrado por quem já procura uma solução parecida. Peça a usuários satisfeitos que deixem avaliações reais.",
  },
];
